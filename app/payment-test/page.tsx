
"use client";

import { useState } from "react";

type PaymentResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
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
  handler: (
    response: PaymentResponse
  ) => void | Promise<void>;
  modal: {
    ondismiss: () => void;
  };
  theme: {
    color: string;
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

type RazorpayConstructor = new (
  options: RazorpayOptions
) => RazorpayInstance;

type RazorpayBrowserWindow = {
  Razorpay?: RazorpayConstructor;
};

function getRazorpayConstructor():
  RazorpayConstructor | undefined {
  return (
    window as unknown as RazorpayBrowserWindow
  ).Razorpay;
}

export default function PaymentTestPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [paymentId, setPaymentId] = useState("");

  // Load Razorpay Checkout.
  async function loadRazorpayScript(): Promise<boolean> {
    if (getRazorpayConstructor()) {
      return true;
    }

    return new Promise((resolve) => {
      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => {
        resolve(Boolean(getRazorpayConstructor()));
      };

      script.onerror = () => {
        resolve(false);
      };

      document.body.appendChild(script);
    });
  }

  async function handlePayment() {
    if (loading) return;

    try {
      setLoading(true);
      setMessage("");
      setPaymentId("");

      // Load Razorpay Checkout.
      const loaded = await loadRazorpayScript();
      const Razorpay = getRazorpayConstructor();

      if (!loaded || !Razorpay) {
        throw new Error(
          "Unable to load Razorpay Checkout. Please refresh and try again."
        );
      }

      // Create Razorpay order.
      const orderResponse = await fetch(
        "/api/payment/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok || !orderData.success) {
        throw new Error(
          orderData.message || "Order creation failed."
        );
      }

      // Configure Razorpay Checkout.
      const options: RazorpayOptions = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,

        name: "YMCA & CSI St. Peter's Church",
        description: "Marathon 2027 - Test Payment",

        order_id: orderData.orderId,

        prefill: {
          name: "",
          email: "",
          contact: "",
        },

        theme: {
          color: "#14532d",
        },

        handler: async function (
          paymentResponse: PaymentResponse
        ) {
          try {
            setLoading(true);
            setMessage(
              "Payment received. Verifying with Razorpay..."
            );

            // Verify payment on the server.
            const verifyResponse = await fetch(
              "/api/payment/verify",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(paymentResponse),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.message ||
                "Payment verification failed."
              );
            }

            setPaymentId(
              verifyData.paymentId ||
              paymentResponse.razorpay_payment_id
            );

            setMessage(
              "SUCCESS! Payment verified successfully."
            );
          } catch (error) {
            setMessage(
              error instanceof Error
                ? error.message
                : "Payment verification failed."
            );
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setMessage("Payment window was closed.");
          },
        },
      };

      const razorpay = new Razorpay(options);

      // Handle payment failure.
      razorpay.on(
        "payment.failed",
        function (failureResponse) {
          setMessage(
            "Payment failed: " +
            (
              failureResponse.error?.description ||
              "Please try again."
            )
          );
        }
      );

      setMessage("Opening Razorpay Checkout...");
      razorpay.open();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-5">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md text-center">

        <h1 className="text-2xl font-bold text-green-900">
          Marathon 2027
        </h1>

        <p className="text-gray-600 mt-2">
          YMCA & CSI St. Peter's Church, Sivakasi
        </p>

        <div className="border rounded-xl p-6 mt-6">
          <p className="text-gray-500">
            Test Registration Fee
          </p>

          <h2 className="text-4xl font-bold text-green-800 mt-2">
            ₹50.00
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Razorpay Test Mode
          </p>
        </div>

        <button
          type="button"
          onClick={handlePayment}
          disabled={loading}
          className="w-full mt-6 bg-green-800 hover:bg-green-900 text-white font-semibold py-3 rounded-lg disabled:opacity-50"
        >
          {loading
            ? "Please wait..."
            : "Pay ₹50 - Test Payment"}
        </button>

        {message && (
          <div
            role="status"
            className="mt-5 p-3 rounded-lg bg-gray-100 text-sm text-gray-800 break-words"
          >
            {message}
          </div>
        )}

        {paymentId && (
          <div className="mt-3 p-3 bg-green-50 rounded-lg text-sm">
            <p className="font-semibold text-green-800">
              Verified Payment ID
            </p>

            <p className="break-all">
              {paymentId}
            </p>
          </div>
        )}

        <p className="text-xs text-gray-500 mt-6">
          Test Mode only. No real payment intended.
        </p>

      </div>
    </main>
  );
}
