
import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const identifier = String(body.identifier || "")
      .trim()
      .toLowerCase();

    const password = String(body.password || "");

    if (!identifier || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter your username/email/mobile and password.",
        },
        { status: 400 }
      );
    }

    // Find the participant account and registration.
    const accounts = await sql`
      SELECT
        pa.account_id,
        pa.username,
        pa.password_hash,
        pa.is_active,

        p.participant_id,
        p.registration_id,
        p.name,
        p.age,
        p.gender,
        p.mobile,
        p.email,
        p.chest_number,
        p.registration_status,
        p.payment_status,

        rc.category_name,
        rc.distance_km,
        rc.fee_paise,

        latest_payment.razorpay_order_id,
        latest_payment.payment_status AS order_status

      FROM participant_accounts pa

      JOIN participants p
        ON p.account_id = pa.account_id

      JOIN race_categories rc
        ON rc.category_id = p.category_id

      LEFT JOIN LATERAL (
        SELECT
          py.razorpay_order_id,
          py.payment_status
        FROM payments py
        WHERE py.participant_id = p.participant_id
        ORDER BY py.created_at DESC
        LIMIT 1
      ) latest_payment ON TRUE

      WHERE
        LOWER(pa.username) = ${identifier}
        OR LOWER(COALESCE(pa.email, '')) = ${identifier}
        OR pa.mobile = ${identifier}

      ORDER BY p.created_at DESC
      LIMIT 1;
    `;

    if (accounts.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid username/email/mobile or password.",
        },
        { status: 401 }
      );
    }

    const account = accounts[0];

    if (!account.is_active) {
      return NextResponse.json(
        {
          success: false,
          message: "Your account is inactive. Contact the organisers.",
        },
        { status: 403 }
      );
    }

    // Verify password.
    const passwordMatches = await bcrypt.compare(
      password,
      account.password_hash
    );

    if (!passwordMatches) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid username/email/mobile or password.",
        },
        { status: 401 }
      );
    }

    // Return the latest registration and payment status.
    return NextResponse.json({
      success: true,
      message: "Login successful.",

      participant: {
        participantId: String(account.participant_id),
        name: account.name,
        username: account.username,

        registrationId: account.registration_id,

        categoryName: account.category_name,
        distanceKm: account.distance_km,

        feePaise: Number(account.fee_paise),

        chestNumber: account.chest_number,

        registrationStatus: account.registration_status,
        paymentStatus: account.payment_status,

        orderId: account.razorpay_order_id || null,
        orderStatus: account.order_status || null,
      },
    });

  } catch (error: unknown) {
    console.error("Participant login error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to login. Please try again.",
      },
      { status: 500 }
    );
  }
}
