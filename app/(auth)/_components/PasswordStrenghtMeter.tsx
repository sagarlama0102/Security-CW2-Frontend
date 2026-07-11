"use client";
import zxcvbn from "zxcvbn";
import { useMemo } from "react";

interface PasswordStrengthMeterProps {
  password: string;
}

export default function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const result = useMemo(() => {
    if (!password) return null;
    return zxcvbn(password);
  }, [password]);

  if (!password) return null;

  const score = result?.score ?? 0; // 0 = worst, 4 = best

  const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
  const colors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-lime-500",
    "bg-green-600",
  ];
  const textColors = [
    "text-red-600",
    "text-orange-600",
    "text-yellow-600",
    "text-lime-600",
    "text-green-700",
  ];

  return (
    <div className="space-y-1" aria-live="polite">
      {/* strength bar */}
      <div className="flex gap-1" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={4} aria-label="Password strength">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded ${i <= score ? colors[score] : "bg-gray-200"}`}
          />
        ))}
      </div>

      {/* strength label */}
      <p className={`text-xs font-medium ${textColors[score]}`}>
        Strength: {labels[score]}
      </p>

      {/* feedback from zxcvbn */}
      {result?.feedback.warning && (
        <p className="text-xs text-amber-600">{result.feedback.warning}</p>
      )}
      {result?.feedback.suggestions.map((s, i) => (
        <p key={i} className="text-xs text-gray-500">{s}</p>
      ))}
    </div>
  );
}