
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LoginResult = {
  success?: boolean;
  message?: string;
  redirectTo?: string;
};

export default function MainAdminLoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState(
    "bles.pepsi@gmail.com"
  );

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "/api/main-admin-login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
          }),
        }
      );

      // Read response as text first to avoid JSON parsing errors.
      const responseText = await response.text();

      let result: LoginResult | null = null;

      try {
        result = responseText
          ? JSON.parse(responseText)
          : null;
      } catch {
        result = null;
      }

      // Handle empty or invalid API responses.
      if (!result) {
        if (!response.ok) {
          throw new Error(
            `Login API error (HTTP ${response.status}). Check the VS Code terminal for details.`
          );
        }

        throw new Error(
          "The login API returned an empty or invalid response. Please check the backend route."
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Invalid username or password."
        );
      }

      setPassword("");

      // Redirect to the Main Admin Dashboard.
      router.replace(
        result.redirectTo || "/admin/dashboard"
      );

      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to login. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10">

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

        {/* Header */}
        <div className="mb-7 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-3xl">
            🏃
          </div>

          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-blue-700">
            YMCA & CSI St. Peter's Church
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Main Admin Login
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Marathon 2027 Administration
          </p>

        </div>

        {/* Login Form */}
        <form
          onSubmit={handleLogin}
          className="space-y-5"
        >

          <div>

            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(event) =>
                setUsername(event.target.value)
              }
              required
              autoComplete="username"
              placeholder="Enter admin username"
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />

          </div>

          <div>

            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
              autoComplete="current-password"
              placeholder="Enter admin password"
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />

          </div>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-700 px-5 py-3 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Verifying..."
              : "Login"}
          </button>

        </form>

        <p className="mt-6 text-center text-xs text-gray-400">
          Authorised Main Administrator access only
        </p>

        <div className="mt-5 text-center">

          <a
            href="/"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            ← Back to Marathon Website
          </a>

        </div>

      </div>

    </main>
  );
}
