"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useState, useTransition, useRef } from "react";
import { LoginData, loginSchema } from "../schema";
import { handleLogin } from "@/lib/actions/auth-action";
import { useRouter } from "next/navigation";
import ReCAPTCHA from "react-google-recaptcha";

interface LoginFormProps {
  onSwitch: () => void;
  onLoginSuccess: (role: string) => void;
  onMFARequired: (tempToken: string) => void;   
}

export default function LoginForm({ onSwitch, onLoginSuccess, onMFARequired }: LoginFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
  });

  const [pending, setTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // ===== CAPTCHA STATE =====
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const submit = async (values: LoginData) => {
    setError(null);

    // require captcha before submitting
    if (!captchaToken) {
      setError("Please complete the CAPTCHA verification");
      return;
    }

    setTransition(async () => {
      try {
        // pass the captcha token along with login values
        const response = await handleLogin({ ...values, captchaToken });
        if (!response.success) {
          throw new Error(response.message);
        }
        // ===== MFA REQUIRED - show the code prompt instead of logging in =====
        if (response.mfaRequired) {
          onMFARequired(response.tempToken);
          return;
        }
        const userRole = response.data?.role;
        if (response.success) {
          onLoginSuccess(userRole);
        }
      } catch (err: Error | any) {
        setError(err.message || "Login Failed");
        // reset captcha on failure so user must re-verify
        recaptchaRef.current?.reset();
        setCaptchaToken(null);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="max-w-md mx-auto space-y-4 p-6 border rounded-lg bg-white shadow-sm">

      {/* Email */}
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="email">Email</label>
        <input
          id="email"
          autoComplete="email"
          type="email"
          placeholder="you@example.com"
          className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
          {...register("email")}
        />
        {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
      </div>

      {/* Password */}
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••"
          className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
          {...register("password")}
        />
        {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
      </div>

      {/* ===== reCAPTCHA ===== */}
      <div className="flex justify-center">
        <ReCAPTCHA
          ref={recaptchaRef}
          sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
          onChange={(token) => setCaptchaToken(token)}
          onExpired={() => setCaptchaToken(null)}
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting || pending}
        className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
      >
        {isSubmitting || pending ? "Logging in..." : "Log in"}
      </button>

      <div className="pt-2 space-y-3 text-center text-sm text-gray-600">
        <Link
          href="/forget-password"
          className="text-green-600 font-medium hover:text-green-700 transition-colors hover:underline inline-block"
        >
          Forgot your password?
        </Link>

        <div className="text-gray-500">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onSwitch}
            className="text-green-600 font-semibold hover:text-green-700 transition-colors hover:underline"
          >
            Sign up
          </button>
        </div>
      </div>

      {error && (
        <p className="text-center text-sm text-red-600 bg-red-50 py-2 px-4 rounded-lg">
          {error}
        </p>
      )}
    </form>
  );
}