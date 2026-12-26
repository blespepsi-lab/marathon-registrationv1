import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(request: NextRequest) {
  const participantId = Number(
    request.nextUrl.searchParams.get("participantId")
  );
  const registrationId = request.nextUrl.searchParams.get("registrationId");

  if (
    !Number.isSafeInteger(participantId) ||
    participantId <= 0 ||
    !registrationId
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid registration details." },
      { status: 400 }
    );
  }

  const records = await sql`
    SELECT payment_status, registration_status, chest_number
    FROM participants
    WHERE participant_id = ${participantId}
      AND registration_id = ${registrationId}
    LIMIT 1;
  `;

  if (records.length === 0) {
    return NextResponse.json(
      { success: false, message: "Registration not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    paymentStatus: records[0].payment_status,
    registrationStatus: records[0].registration_status,
    chestNumber: records[0].chest_number,
  });
}
