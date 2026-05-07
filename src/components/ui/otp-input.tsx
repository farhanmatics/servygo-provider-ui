"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  autoFocus?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
};

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  autoFocus,
  disabled,
  invalid,
  className,
}: Props) {
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);

  React.useEffect(() => {
    if (autoFocus) inputsRef.current[0]?.focus();
  }, [autoFocus]);

  const digits = React.useMemo(() => {
    const arr = new Array<string>(length).fill("");
    for (let i = 0; i < Math.min(length, value.length); i++) arr[i] = value[i];
    return arr;
  }, [value, length]);

  const setDigit = (idx: number, digit: string) => {
    const chars = digits.slice();
    chars[idx] = digit;
    const next = chars.join("").slice(0, length);
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  const handleChange = (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (!raw) {
      setDigit(idx, "");
      return;
    }
    if (raw.length > 1) {
      const chars = (digits.slice(0, idx).join("") + raw)
        .replace(/\D/g, "")
        .slice(0, length);
      onChange(chars);
      if (chars.length === length) onComplete?.(chars);
      const focusIdx = Math.min(chars.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }
    setDigit(idx, raw);
    if (idx < length - 1) inputsRef.current[idx + 1]?.focus();
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
      setDigit(idx - 1, "");
      e.preventDefault();
    }
    if (e.key === "ArrowLeft" && idx > 0) inputsRef.current[idx - 1]?.focus();
    if (e.key === "ArrowRight" && idx < length - 1)
      inputsRef.current[idx + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    const next = pasted.slice(0, length);
    onChange(next);
    if (next.length === length) onComplete?.(next);
    const focusIdx = Math.min(next.length, length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div
      className={cn("flex items-center gap-2 sm:gap-3", className)}
      role="group"
      aria-label="One-time passcode"
    >
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          value={d}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.currentTarget.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={length}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={cn(
            "h-14 w-11 sm:h-16 sm:w-14 rounded-md border bg-cream text-center text-xl font-semibold text-forest",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            "focus:outline-none focus:border-gold focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2",
            invalid
              ? "border-danger"
              : "border-sand hover:border-stone/70",
            disabled && "opacity-60"
          )}
        />
      ))}
    </div>
  );
}
