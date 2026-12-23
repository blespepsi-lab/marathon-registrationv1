
"use client";

import { useState } from "react";

type Participant = {
  participantId: string;
  name: string;
  username: string;
  registrationId: string;
  categoryName: string;
  distanceKm: number;
  feePaise: number;
  chestNumber: string | null;
  registrationStatus: string;
  paymentStatus: string;
  orderId: string | null;
  orderStatus: string | null;
};

type PaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (
    response: PaymentResponse
  ) => void | Promise<void>;
  modal: {
    ondismiss: () => void;
  };
};

type RazorpayInstance = {
  open: () => void;
  on: (
    event: string,
    callback: (response: {
      error?: {
        description?: string;
      };
    }) => void
  ) => void;
};

// Keep this as the ONLY global Razorpay declaration
// in the project.
declare global {
  interface Window {
    Razorpay?: new (
      options: RazorpayOptions
    ) => RazorpayInstance;
  }
}

const whatsappGroupLink =
  process.env.NEXT_PUBLIC_WHATSAPP_GROUP_LINK || "";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [participant, setParticipant] =
    useState<Participant | null>(null);

  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [paymentResponse, setPaymentResponse] =
    useState<PaymentResponse | null>(null);

  const [paymentSubmitted, setPaymentSubmitted] =
    useState(false);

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

  // Load Razorpay Checkout.
  async function loadRazorpayScript(): Promise<boolean> {
    if (window.Razorpay) {
      return true;
    }

    return new Promise((resolve) => {
      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => {
        resolve(Boolean(window.Razorpay));
      };

      script.onerror = () => {
        resolve(false);
      };

      document.body.appendChild(script);
    });
  }

  // LOGIN.
  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setMessage("");
    setParticipant(null);
    setPaymentResponse(null);
    setPaymentSubmitted(false);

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

  // PAYMENT VERIFICATION.
  async function verifyPayment(
    details: PaymentResponse
  ) {
    if (verifying) return;

    setVerifying(true);
    setError("");
    setMessage("Verifying your payment...");

    try {
      const response = await fetch(
        "/api/payment/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(details),
        }
      );

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Payment verification is pending."
        );
      }

      if (!data.chestNumber) {
        throw new Error(
          "Payment received, but chest number allocation is pending. Do not pay again. Please retry verification."
        );
      }

      setParticipant((previous) =>
        previous
          ? {
              ...previous,
              registrationId: data.registrationId,
              chestNumber: data.chestNumber,
              paymentStatus: "PAID",
              registrationStatus: "CONFIRMED",
            }
          : null
      );

      setPaymentResponse(null);
      setPaymentSubmitted(false);

      setMessage(
        "Payment successful! Your registration is confirmed."
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Payment verification failed."
      );
    } finally {
      setVerifying(false);
    }
  }

  // CONTINUE PAYMENT AFTER LOGIN.
  async function handleContinuePayment() {
    if (
      !participant ||
      paying ||
      paymentSubmitted ||
      checkoutOpen
    ) {
      return;
    }

    setError("");
    setMessage("");

    setPaying(true);

    try {
      // Load Razorpay script.
      const loaded = await loadRazorpayScript();

      // Capture the constructor after loading.
      // This avoids the optional-property TypeScript error.
      const Razorpay = window.Razorpay;

      if (!loaded || !Razorpay) {
        throw new Error(
          "Unable to load Razorpay Checkout. Please refresh and try again."
        );
      }

      // The API reuses the existing CREATED order,
      // if one is already saved for this participant.
      const orderResponse = await fetch(
        "/api/payment/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            participantId: participant.participantId,
          }),
        }
      );

      const orderData = await readResponse(orderResponse);

      if (!orderResponse.ok || !orderData.success) {
        throw new Error(
          orderData.message ||
          "Unable to create payment order."
        );
      }

      const options: RazorpayOptions = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,

        name: "YMCA & CSI St. Peter's Church",
        description: "Marathon 2027 Registration Fee",

        order_id: orderData.orderId,

        prefill: {
          name: participant.name,
          email: identifier.includes("@")
            ? identifier
            : "",
          contact: "",
        },

        theme: {
          color: "#14532d",
        },

        handler: async function (
          paymentDetails: PaymentResponse
        ) {
          setCheckoutOpen(false);
          setPaymentResponse(paymentDetails);
          setPaymentSubmitted(true);

          // Verify payment without creating another order.
          await verifyPayment(paymentDetails);
        },

        modal: {
          ondismiss: function () {
            setCheckoutOpen(false);

            setMessage(
              "Payment window closed. Your registration is still pending. You can continue payment again when you log in."
            );
          },
        },
      };

      setCheckoutOpen(true);

      // Use the captured constructor.
      const razorpay = new Razorpay(options);

      razorpay.on(
        "payment.failed",
        function (failure) {
          setCheckoutOpen(false);
          setPaymentResponse(null);
          setPaymentSubmitted(false);

          setError(
            failure.error?.description ||
            "Payment failed. You can try again."
          );

          setMessage("");
        }
      );

      razorpay.open();

    } catch (err) {
      setCheckoutOpen(false);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start payment."
      );
    } finally {
      setPaying(false);
    }
  }

  // RETRY VERIFICATION WITHOUT PAYING AGAIN.
  async function handleRetryVerification() {
    if (!paymentResponse || verifying) return;

    await verifyPayment(paymentResponse);
  }

  function handleLogout() {
    setParticipant(null);
    setIdentifier("");
    setPassword("");
    setError("");
    setMessage("");
    setPaymentResponse(null);
    setPaymentSubmitted(false);
    setCheckoutOpen(false);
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

                {paymentResponse && (
                  <button
                    type="button"
                    onClick={handleRetryVerification}
                    disabled={verifying}
                    className="mt-5 w-full rounded-xl border-2 border-blue-700 px-5 py-3 font-bold text-blue-800 disabled:opacity-50"
                  >
                    {verifying
                      ? "Verifying..."
                      : "Retry Payment Verification"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleContinuePayment}
                  disabled={
                    paying ||
                    checkoutOpen ||
                    paymentSubmitted
                  }
                  className="mt-5 w-full rounded-xl bg-orange-500 px-6 py-4 text-lg font-extrabold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paying || checkoutOpen
                    ? "Opening Payment..."
                    : paymentSubmitted
                      ? "Payment Verification Pending"
                      : `Continue Payment – ₹${feeRupees.toFixed(0)}`}
                </button>

                {paymentSubmitted && !participant.chestNumber && (
                  <p className="mt-4 text-center text-sm font-semibold text-red-700">
                    Do not make another payment until the previous payment is checked.
                  </p>
                )}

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
