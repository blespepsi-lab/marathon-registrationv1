import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

type RazorpayEntity = {
  [key: string]: unknown;
  customer?: {
    email?: unknown;
    contact?: unknown;
  };
};

type RazorpayWebhookPayload = {
  event?: unknown;
  payload?: Record<
    string,
    {
      entity?: RazorpayEntity;
    }
  >;
};

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");

  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function normaliseEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function normaliseMobile(value: unknown) {
  return typeof value === "string" || typeof value === "number"
    ? String(value).replace(/\D/g, "").slice(-10)
    : "";
}

function getEntity(
  payload: RazorpayWebhookPayload,
  key: string
): RazorpayEntity | null {
  return payload?.payload?.[key]?.entity || null;
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json(
      { success: false, message: "Razorpay webhook secret is missing." },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  const receivedSignature = request.headers.get("x-razorpay-signature");

  if (!receivedSignature) {
    return NextResponse.json(
      { success: false, message: "Missing Razorpay webhook signature." },
      { status: 401 }
    );
  }

  const expectedSignature = createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (!safeEqual(receivedSignature, expectedSignature)) {
    return NextResponse.json(
      { success: false, message: "Invalid Razorpay webhook signature." },
      { status: 401 }
    );
  }

  try {
    const payload = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const event = String(payload?.event || "");

    if (
      ![
        "payment_link.paid",
        "order.paid",
        "payment.captured",
      ].includes(event)
    ) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const paymentLink = getEntity(payload, "payment_link");
    const payment = getEntity(payload, "payment");

    const amountPaise = Number(
      payment?.amount ||
        paymentLink?.amount_paid ||
        paymentLink?.amount
    );
    const email = normaliseEmail(
      payment?.email || paymentLink?.customer?.email
    );
    const mobile = normaliseMobile(
      payment?.contact || paymentLink?.customer?.contact
    );

    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      return NextResponse.json(
        { success: false, message: "Payment amount is missing." },
        { status: 400 }
      );
    }

    if (!email && !mobile) {
      return NextResponse.json(
        { success: false, message: "Payer email or mobile is missing." },
        { status: 422 }
      );
    }

    // Fetch only pending online registrations for this exact amount. The
    // payer identity is compared again in application code so an empty email
    // or mobile value can never match every participant.
    const candidates = await sql`
      SELECT
        p.participant_id,
        p.registration_id,
        p.email,
        p.mobile,
        p.payment_status,
        p.chest_number,
        p.category_id,
        rc.fee_paise
      FROM participants p
      JOIN race_categories rc
        ON rc.category_id = p.category_id
      WHERE p.registration_source = 'ONLINE'
        AND p.payment_status IN ('PENDING', 'FAILED')
        AND rc.fee_paise = ${amountPaise}
        AND (
          LOWER(COALESCE(p.email, '')) = ${email}
          OR RIGHT(REGEXP_REPLACE(p.mobile, '[^0-9]', '', 'g'), 10) = ${mobile}
        )
      LIMIT 10;
    `;

    if (candidates.length !== 1) {
      return NextResponse.json(
        {
          success: false,
          message:
            candidates.length === 0
              ? "No matching pending participant found."
              : "Payment matched multiple participants.",
        },
        { status: 422 }
      );
    }

    const participantId = Number(candidates[0].participant_id);
    const paymentId = String(payment?.id || paymentLink?.payment_id || "");

    // Allocate the chest number and confirm the participant atomically.
    const result = await sql`
      WITH locked AS MATERIALIZED (
        SELECT
          p.participant_id,
          p.category_id,
          p.chest_number,
          rc.chest_prefix
        FROM participants p
        JOIN race_categories rc
          ON rc.category_id = p.category_id
        WHERE p.participant_id = ${participantId}
        FOR UPDATE OF p
      ),
      counter_updated AS (
        UPDATE chest_number_counters c
        SET next_number = c.next_number + 1
        FROM locked l
        WHERE c.category_id = l.category_id
          AND l.chest_number IS NULL
        RETURNING c.category_id, c.next_number - 1 AS allocated_number
      ),
      participant_updated AS (
        UPDATE participants p
        SET
          chest_number = COALESCE(
            p.chest_number,
            l.chest_prefix || LPAD(
              cu.allocated_number::text,
              GREATEST(3, LENGTH(cu.allocated_number::text)),
              '0'
            )
          ),
          registration_status = 'CONFIRMED',
          payment_status = 'PAID'
        FROM locked l
        LEFT JOIN counter_updated cu
          ON cu.category_id = l.category_id
        WHERE p.participant_id = l.participant_id
          AND (
            p.chest_number IS NOT NULL
            OR cu.allocated_number IS NOT NULL
          )
        RETURNING p.participant_id, p.registration_id, p.chest_number
      )
      SELECT * FROM participant_updated;
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, message: "Chest number allocation failed." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      participantId: result[0].participant_id,
      registrationId: result[0].registration_id,
      chestNumber: result[0].chest_number,
      paymentId: paymentId || null,
    });
  } catch (error) {
    console.error("Razorpay webhook error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process Razorpay webhook." },
      { status: 500 }
    );
  }
}
