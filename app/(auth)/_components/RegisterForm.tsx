"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegisterData, registerSchema } from "../schema";
import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { handleRegister } from "@/lib/actions/auth-action";
import ReCAPTCHA from "react-google-recaptcha";
import PasswordStrengthMeter from "./PasswordStrenghtMeter";

interface RegisterFormProps {
  onSwitch: () => void;
}

export default function RegisterForm({ onSwitch }: RegisterFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange", // changed so strength meter updates live
  });

  const [pending, setTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // ===== CAPTCHA STATE =====
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  // watch password field for live strength feedback
  const passwordValue = watch("password") || "";

  const submit = async (values: RegisterData) => {
    setError(null);

    if (!captchaToken) {
      setError("Please complete the CAPTCHA verification");
      return;
    }

    setTransition(async () => {
      try {
        const response = await handleRegister({ ...values, captchaToken });
        if (!response.success) {
          throw new Error(response.message);
        }
        router.push("/?auth=login");
      } catch (err: Error | any) {
        setError(err.message || "Registration failed");
        recaptchaRef.current?.reset();
        setCaptchaToken(null);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="max-w-md mx-auto space-y-4 p-6 border rounded-lg bg-white shadow-sm">
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Username */}
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          autoComplete="username"
          placeholder="jdoe123"
          className="w-full border rounded px-3 py-2 text-sm focus:ring-1 focus:ring-green-500"
          {...register("username")}
        />
        {errors.username && <p className="text-xs text-red-600">{errors.username.message}</p>}
      </div>

      {/* Names Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="firstName">First Name</label>
          <input
            id="firstName"
            type="text"
            autoComplete="given-name"
            placeholder="Jane"
            className="w-full border rounded px-3 py-2 text-sm focus:ring-1 focus:ring-green-500"
            {...register("firstName")}
          />
          {errors.firstName && <p className="text-xs text-red-600">{errors.firstName.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="lastName">Last Name</label>
          <input
            id="lastName"
            type="text"
            autoComplete="family-name"
            placeholder="Doe"
            className="w-full border rounded px-3 py-2 text-sm focus:ring-1 focus:ring-green-500"
            {...register("lastName")}
          />
          {errors.lastName && <p className="text-xs text-red-600">{errors.lastName.message}</p>}
        </div>
      </div>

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
          autoComplete="new-password"
          placeholder="Min 12 chars, mixed case, number, symbol"
          className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
          {...register("password")}
        />
        {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}

        {/* ===== PASSWORD STRENGTH METER ===== */}
        <PasswordStrengthMeter password={passwordValue} />
      </div>

      {/* Confirm Password */}
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="confirmPassword">Confirm Password</label>
        <input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
          {...register("confirmPassword")}
        />
        {errors.confirmPassword && <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>}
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

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting || pending}
        className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
      >
        {isSubmitting || pending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-sm text-center">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="text-green-600 hover:underline"
        >
          Log in
        </button>
      </p>
    </form>
  );
}