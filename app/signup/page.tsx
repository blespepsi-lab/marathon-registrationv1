
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

type RaceCategory = {
  category_id: number;
  category_name: string;
  distance_km: number;
  fee_paise: number;
};

type CreatedParticipant = {
  participantId: string;
  registrationId: string;
};

type StoredSignupDetails = {
  participantId: string;
  registrationId: string;
  name: string;
  email: string;
  mobile: string;
};

function getStoredSignupDetails(): StoredSignupDetails | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.sessionStorage.getItem(
      "marathon-pending-signup"
    );

    if (!stored) return null;

    const details = JSON.parse(stored) as StoredSignupDetails;

    if (
      details.participantId &&
      details.registrationId &&
      details.name &&
      details.email &&
      details.mobile
    ) {
      return details;
    }
  } catch {
    window.sessionStorage.removeItem("marathon-pending-signup");
  }

  return null;
}

function SignupForm() {
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("category");
  const storedSignup = getStoredSignupDetails();

  const [category, setCategory] =
    useState<RaceCategory | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [chestNumber, setChestNumber] = useState("");
  const paymentButtonFormRef = useRef<HTMLFormElement | null>(null);

  // Show application errors in a popup instead of inline error text.
  useEffect(() => {
    if (error) {
      window.alert(error);
    }
  }, [error]);

  const [createdParticipant, setCreatedParticipant] =
    useState<CreatedParticipant | null>(
      storedSignup
        ? {
            participantId: storedSignup.participantId,
            registrationId: storedSignup.registrationId,
          }
        : null
    );

  const [form, setForm] = useState({
    name: storedSignup?.name || "",
    username: "",
    email: storedSignup?.email || "",
    mobile: storedSignup?.mobile || "",
    age: "",
    gender: "",
    tshirtSize: "",
    password: "",
    confirmPassword: "",
  });

  // Load selected category.
  useEffect(() => {
    async function loadCategory() {
      try {
        const response = await fetch("/api/categories");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load categories.");
        }

        const selected = data.categories.find(
          (item: RaceCategory) =>
            String(item.category_id) === categoryId
        );

        if (
          !selected ||
          !["Men", "Women"].includes(selected.category_name)
        ) {
          setError("Invalid adult registration category.");
          return;
        }

        setCategory(selected);

        setForm((previous) => ({
          ...previous,
          gender:
            selected.category_name === "Men"
              ? "Male"
              : "Female",
        }));
      } catch {
        setError(
          "Unable to load category details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    if (categoryId) {
      loadCategory();
    } else {
      setError("Please select a registration category first.");
      setLoading(false);
    }
  }, [categoryId]);

  // Payment Buttons do not provide a reliable client callback. Poll the
  // server so the page updates automatically after the signed webhook runs.
  useEffect(() => {
    if (!createdParticipant) return;
    const participant = createdParticipant;

    let active = true;

    async function checkPaymentStatus() {
      try {
        const response = await fetch(
          `/api/payment/status?participantId=${encodeURIComponent(
            participant.participantId
          )}&registrationId=${encodeURIComponent(
            participant.registrationId
          )}`,
          { cache: "no-store" }
        );
        const data = await response.json();

        if (active && response.ok && data.paymentStatus === "PAID") {
          setPaymentConfirmed(true);
          setChestNumber(String(data.chestNumber || ""));
          window.sessionStorage.removeItem("marathon-pending-signup");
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
  }, [createdParticipant]);

  // Razorpay Payment Button requires its script to be a direct child of the
  // form. Add it to the form after the payment section is mounted so the
  // generated button remains inside the correct form element.
  useEffect(() => {
    if (!createdParticipant || paymentConfirmed) return;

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
  }, [createdParticipant, paymentConfirmed]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // STEP 1: Create participant account.
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!category) {
      setError("Please select a valid registration category.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Password and Confirm Password do not match.");
      return;
    }

    if (form.password.length < 4) {
      setError("Password must contain at least 4 characters.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!form.tshirtSize) {
      setError("Please select your T-shirt size.");
      return;
    }

    if (
      !Number.isInteger(Number(form.age)) ||
      Number(form.age) < 18 ||
      Number(form.age) > 100
    ) {
      setError("Age must be between 18 and 100.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          age: Number(form.age),
          gender: form.gender,
          tshirtSize: form.tshirtSize,
          password: form.password,
          categoryId: Number(category.category_id),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Account creation failed."
        );
      }

      if (!data.participantId || !data.registrationId) {
        throw new Error(
          "Account was created, but registration details were not returned. Please contact the organisers."
        );
      }

      setCreatedParticipant({
        participantId: String(data.participantId),
        registrationId: data.registrationId,
      });

      window.sessionStorage.setItem(
        "marathon-pending-signup",
        JSON.stringify({
          participantId: String(data.participantId),
          registrationId: data.registrationId,
          name: form.name.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
        } satisfies StoredSignupDetails)
      );

      setMessage(
        "Your account has been created successfully! Please complete your registration payment."
      );

      setForm((previous) => ({
        ...previous,
        password: "",
        confirmPassword: "",
      }));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        Loading registration details...
      </main>
    );
  }

  if (error && !category) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6">
        <p className="text-center text-gray-700">
          Registration details could not be loaded.
        </p>

        <a
          href="/register"
          className="font-bold text-blue-700"
        >
          Back to Registration
        </a>
      </main>
    );
  }

  if (!category) return null;

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-blue-950 px-6 py-7 text-white">
        <div className="mx-auto max-w-4xl">
          <a
            href="/register"
            className="text-sm text-blue-200"
          >
            ← Back to Registration
          </a>

          <h1 className="mt-4 text-3xl font-extrabold">
            Participant Signup
          </h1>

          <p className="mt-2 text-blue-200">
            YMCA & CSI St. Peter's Church, Sivakasi
          </p>

          <p className="text-blue-200">Marathon 2027</p>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-7 rounded-2xl border border-blue-200 bg-blue-50 p-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            Selected Race Category
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-blue-950">
                {category.category_name}
              </h2>

              <p className="mt-1 text-gray-600">
                {category.distance_km} KM Race
              </p>
            </div>

            <p className="text-2xl font-extrabold text-blue-800">
              ₹{(category.fee_paise / 100).toFixed(0)}
            </p>
          </div>
        </div>

        {createdParticipant ? (
          <div className="rounded-3xl border border-blue-200 bg-white p-7 text-center shadow-sm md:p-10">
            <div className="text-5xl text-green-600">✓</div>

            <h2 className="mt-4 text-2xl font-extrabold text-green-700">
              Account Created Successfully!
            </h2>

            <p className="mt-3 text-gray-600">
              Your account has been created successfully.
              Please complete your registration payment.
            </p>

            <div className="mt-7 rounded-2xl bg-blue-50 p-5">
              <p className="text-sm text-gray-500">
                Your Registration ID
              </p>

              <p className="mt-2 text-xl font-extrabold text-blue-950">
                {createdParticipant.registrationId}
              </p>
            </div>

            {paymentConfirmed ? (
              <div className="mt-7 rounded-xl border border-green-200 bg-green-50 p-6 text-left">
                <p className="text-xl font-extrabold text-green-800">
                  Payment confirmed successfully
                </p>
                <p className="mt-2 text-gray-700">
                  Your registration is confirmed automatically.
                </p>
                <p className="mt-4 text-sm text-gray-500">
                  Chest Number
                </p>
                <p className="text-4xl font-extrabold text-green-800">
                  {chestNumber}
                </p>
              </div>
            ) : (
              <>
                <div className="mt-7 rounded-xl bg-orange-50 p-5 text-left">
                  <p className="text-lg font-extrabold text-orange-900">
                    IMPORTANT PAYMENT INSTRUCTIONS
                  </p>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-orange-900">
                    <li>
                      Enter the same email address and mobile number in
                      Razorpay that you used during signup.
                    </li>
                    <li>
                      Pay exactly the registration fee shown below: ₹
                      {(category.fee_paise / 100).toFixed(0)}.
                    </li>
                    <li>
                      Different contact details or payment amounts cannot be
                      matched automatically.
                    </li>
                  </ul>
                </div>

                {message && (
                  <p className="mt-4 text-sm text-gray-600">{message}</p>
                )}

                <div className="mt-7 rounded-xl border border-green-200 bg-green-50 p-5 text-left">
                  <p className="font-bold text-green-900">
                    Pay securely with Razorpay
                  </p>
                  <p className="mt-2 text-sm text-green-800">
                    Payment confirmation is handled automatically by Razorpay
                    webhook verification.
                  </p>

                  <form
                    ref={paymentButtonFormRef}
                    className="mt-4 flex justify-center"
                  />
                </div>

                <p className="mt-4 text-sm font-medium text-orange-700">
                  Do not pay more than once. This page checks the payment
                  status automatically.
                </p>
              </>
            )}

            <p className="mt-6 text-center text-sm text-gray-500">
              Already registered?{" "}
              <a href="/login" className="font-bold text-blue-700">
                Login here
              </a>
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border bg-white p-7 shadow-sm md:p-10"
          >
            <h2 className="text-2xl font-extrabold text-gray-900">
              Personal Information
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Enter your details to create your participant account.
            </p>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-2 block font-semibold">
                  Full Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={150}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Username *
                </label>

                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  required
                  maxLength={30}
                  autoComplete="username"
                  placeholder="Choose a username"
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Mobile Number *
                </label>

                <input
                  name="mobile"
                  type="tel"
                  value={form.mobile}
                  onChange={handleChange}
                  required
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block font-semibold">
                  Email Address *
                </label>

                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  maxLength={200}
                  autoComplete="email"
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Age *
                </label>

                <input
                  name="age"
                  type="number"
                  value={form.age}
                  onChange={handleChange}
                  required
                  min="18"
                  max="100"
                  placeholder="Enter your age"
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Gender *
                </label>

                <input
                  name="gender"
                  value={form.gender}
                  readOnly
                  className="w-full rounded-xl border bg-gray-100 px-4 py-3 text-gray-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block font-semibold">
                  T-shirt Size *
                </label>

                <select
                  name="tshirtSize"
                  value={form.tshirtSize}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-blue-600"
                >
                  <option value="">Select T-shirt Size</option>
                  <option value="36">36</option>
                  <option value="38">38</option>
                  <option value="40">40</option>
                  <option value="42">42</option>
                  <option value="44">44</option>
                </select>
              </div>
            </div>

            <div className="mt-10 border-t pt-8">
              <h2 className="text-2xl font-extrabold text-gray-900">
                Create Your Password
              </h2>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block font-semibold">
                    Password *
                  </label>

                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={4}
                    autoComplete="new-password"
                    placeholder="Minimum 4 characters"
                    className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold">
                    Confirm Password *
                  </label>

                  <input
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                    minLength={4}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-xl bg-orange-50 p-5">
              <p className="font-bold text-gray-900">
                Registration Fee: ₹
                {(category.fee_paise / 100).toFixed(0)}
              </p>

              <p className="mt-1 text-sm text-gray-600">
                Your account will be created first.
                You can then complete the payment through Razorpay.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-8 w-full rounded-xl bg-orange-500 px-6 py-4 text-lg font-extrabold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Creating Account..."
                : "Create Account & Continue"}
            </button>

            <p className="mt-5 text-center text-sm text-gray-500">
              Already registered?{" "}
              <a href="/login" className="font-bold text-blue-700">
                Login here
              </a>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          Loading registration form...
        </main>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
