
"use client";

import { useEffect, useRef, useState } from "react";

type Participant = {
  participantId: string;
  name: string;
  username: string;
  registrationId: string;
  categoryName: string;
  distanceKm: number;
  feePaise: number;
  email: string;
  mobile: string;
  chestNumber: string | null;
  registrationStatus: string;
  paymentStatus: string;
  orderId: string | null;
  orderStatus: string | null;
};

const whatsappGroupLink =
  process.env.NEXT_PUBLIC_WHATSAPP_GROUP_LINK || "";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [participant, setParticipant] =
    useState<Participant | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const paymentButtonFormRef = useRef<HTMLFormElement | null>(null);

  // Safely read JSON responses.
  async function readResponse(response: Response) {
    const text = await response.text();

    try {
      return text ? JSON.parse(text) : {};
    } catch {
      throw new Error(
        "The server returned an invalid response. Please try again."
      );
    }
  }

  // LOGIN.
  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setMessage("");
    setParticipant(null);

    setLoading(true);

    try {
      const response = await fetch(
        "/api/participant/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password,
          }),
        }
      );

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Login failed."
        );
      }

      setParticipant(data.participant);
      setPassword("");

      if (data.participant.paymentStatus === "PAID") {
        setMessage(
          "Your marathon registration is already confirmed."
        );
      } else {
        setMessage(
          "Your account is available. Please complete the pending registration payment."
        );
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to login."
      );
    } finally {
      setLoading(false);
    }
  }

  // Payment Button payments are confirmed by the signed Razorpay webhook.
  // Poll the server so the logged-in dashboard updates after confirmation.
  useEffect(() => {
    if (!participant || participant.paymentStatus === "PAID") return;

    let active = true;
    const participantId = participant.participantId;
    const registrationId = participant.registrationId;

    async function checkPaymentStatus() {
      try {
        const response = await fetch(
          `/api/payment/status?participantId=${encodeURIComponent(
            participantId
          )}&registrationId=${encodeURIComponent(registrationId)}`,
          { cache: "no-store" }
        );
        const data = await readResponse(response);

        if (active && response.ok && data.paymentStatus === "PAID") {
          setParticipant((previous) =>
            previous
              ? {
                  ...previous,
                  paymentStatus: "PAID",
                  registrationStatus: "CONFIRMED",
                  chestNumber: data.chestNumber || null,
                }
              : null
          );
          setMessage("Payment successful! Your registration is confirmed.");
        }
      } catch {
        // A temporary polling failure should not interrupt the payment flow.
      }
    }

    checkPaymentStatus();
    const interval = window.setInterval(checkPaymentStatus, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [participant]);

  useEffect(() => {
    if (!participant || participant.paymentStatus === "PAID") return;

    const paymentForm = paymentButtonFormRef.current;
    if (!paymentForm) return;

    const existingScript = paymentForm.querySelector(
      'script[data-payment_button_id="pl_UGk10Ejk8SVNCf"]'
    );

    if (existingScript) return;

    const paymentScript = document.createElement("script");
    paymentScript.src = "https://checkout.razorpay.com/v1/payment-button.js";
    paymentScript.setAttribute(
      "data-payment_button_id",
      "pl_UGk10Ejk8SVNCf"
    );
    paymentScript.async = true;
    paymentForm.appendChild(paymentScript);

    return () => {
      paymentScript.remove();
    };
  }, [participant]);

  function handleLogout() {
    setParticipant(null);
    setIdentifier("");
    setPassword("");
    setError("");
    setMessage("");
  }

  const isPaid =
    participant?.paymentStatus === "PAID" &&
    Boolean(participant.chestNumber);

  const feeRupees = participant
    ? participant.feePaise / 100
    : 0;

  return (
    <main className="min-h-screen bg-gray-50">

      {/* HEADER */}
      <header className="bg-blue-950 px-6 py-8 text-white">
        <div className="mx-auto max-w-5xl">

          <a href="/" className="text-sm text-blue-200">
            ← Home
          </a>

          <h1 className="mt-4 text-3xl font-extrabold">
            Participant Login
          </h1>

          <p className="mt-2 text-blue-200">
            YMCA & CSI St. Peter's Church, Sivakasi
          </p>

          <p className="text-blue-200">
            Marathon 2027
          </p>

        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-12">

        {!participant ? (

          /* LOGIN FORM */
          <div className="mx-auto max-w-md rounded-3xl border bg-white p-8 shadow-sm">

            <div className="text-center">
              <div className="text-5xl">🏃</div>

              <h2 className="mt-4 text-2xl font-extrabold text-blue-950">
                Welcome Back!
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Login to continue your Marathon 2027 registration.
              </p>
            </div>

            <form
              onSubmit={handleLogin}
              className="mt-8"
            >

              {error && (
                <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="mb-5">
                <label className="mb-2 block font-semibold">
                  Username / Email / Mobile
                </label>

                <input
                  type="text"
                  value={identifier}
                  onChange={(e) =>
                    setIdentifier(e.target.value)
                  }
                  required
                  autoComplete="username"
                  placeholder="Enter registered username/email/mobile"
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div className="mb-6">
                <label className="mb-2 block font-semibold">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-800 px-6 py-4 font-extrabold text-white hover:bg-blue-900 disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Login"}
              </button>

            </form>

            <p className="mt-7 text-center text-sm text-gray-500">
              Not registered yet?{" "}
              <a
                href="/register"
                className="font-bold text-blue-700"
              >
                Register here
              </a>
            </p>

          </div>

        ) : (

          /* PARTICIPANT DASHBOARD */
          <div className="mx-auto max-w-xl rounded-3xl border bg-white p-7 shadow-sm md:p-9">

            <div className="text-center">

              <div className="text-5xl">
                {isPaid ? "✓" : "🏃"}
              </div>

              <h2 className="mt-4 text-2xl font-extrabold text-blue-950">
                Welcome, {participant.name}!
              </h2>

              {isPaid ? (
                <p className="mt-2 font-semibold text-green-700">
                  Your registration is confirmed!
                </p>
              ) : (
                <p className="mt-2 font-semibold text-orange-700">
                  Your registration payment is pending.
                </p>
              )}

            </div>

            {/* REGISTRATION DETAILS */}
            <div className="mt-8 space-y-4 rounded-2xl bg-blue-50 p-6">

              <div>
                <p className="text-sm text-gray-500">
                  Registration ID
                </p>
                <p className="font-bold text-blue-950">
                  {participant.registrationId}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Race Category
                </p>
                <p className="font-bold text-blue-950">
                  {participant.categoryName} - {participant.distanceKm} KM
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Registration Status
                </p>
                <p className="font-bold text-gray-900">
                  {participant.registrationStatus}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Payment Status
                </p>
                <p
                  className={`font-bold ${
                    isPaid
                      ? "text-green-700"
                      : "text-orange-700"
                  }`}
                >
                  {participant.paymentStatus}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 text-center">

                <p className="text-sm font-semibold uppercase text-gray-500">
                  Chest Number
                </p>

                <p className="mt-2 text-3xl font-extrabold text-blue-950">
                  {participant.chestNumber || "Not allocated yet"}
                </p>

              </div>

            </div>

            {/* PENDING PAYMENT */}
            {!isPaid && (

              <div className="mt-7 rounded-2xl border border-orange-200 bg-orange-50 p-6">

                <h3 className="text-xl font-extrabold text-gray-900">
                  Complete Your Registration!
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-700">
                  Your account has already been created.
                  Your marathon registration is not yet confirmed.
                  Continue with your pending payment to complete registration.
                </p>

                <p className="mt-5 text-2xl font-extrabold text-orange-700">
                  Registration Fee: ₹{feeRupees.toFixed(0)}
                </p>

                {error && (
                  <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {message && (
                  <p className="mt-4 text-sm text-gray-700">
                    {message}
                  </p>
                )}

                <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-left">
                  <p className="font-bold text-green-900">
                    Pay securely with Razorpay
                  </p>
                  <p className="mt-2 text-sm text-green-800">
                    Enter the same email and mobile number used during signup.
                    Pay exactly ₹{feeRupees.toFixed(0)}. Payment confirmation is
                    handled automatically by the Razorpay webhook.
                  </p>

                  <form
                    ref={paymentButtonFormRef}
                    className="mt-4 flex justify-center"
                  />
                </div>

                <p className="mt-4 text-center text-sm font-semibold text-orange-700">
                  Do not pay more than once. This page checks payment status automatically.
                </p>

              </div>

            )}

            {/* PAID REGISTRATION */}
            {isPaid && (

              <div className="mt-7 rounded-2xl border border-green-200 bg-green-50 p-6 text-center">

                <h3 className="text-2xl font-extrabold text-green-800">
                  Registration Successful!
                </h3>

                <p className="mt-4 text-sm font-bold uppercase text-red-700">
                  IMPORTANT INSTRUCTION
                </p>

                <p className="mt-2 font-bold text-gray-900">
                  BRING YOUR AADHAAR CARD ON THE DAY OF THE MARATHON.
                </p>

                {whatsappGroupLink && (
                  <a
                    href={whatsappGroupLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 block rounded-xl bg-green-600 px-5 py-4 font-bold text-white hover:bg-green-700"
                  >
                    Join Marathon WhatsApp Group
                  </a>
                )}

              </div>

            )}

            <button
              type="button"
              onClick={handleLogout}
              className="mt-7 w-full rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Logout
            </button>

          </div>

        )}

      </section>
    </main>
  );
}
