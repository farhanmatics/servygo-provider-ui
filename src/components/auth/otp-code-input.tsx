"use client";

import { useEffect, useRef, useState } from "react";

type OtpCodeInputProps = {
  codeLength: number;
};

function sanitizeDigit(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.slice(-1);
}

export function OtpCodeInput({ codeLength }: OtpCodeInputProps) {
  const [digits, setDigits] = useState(() =>
    Array.from({ length: codeLength }, () => ""),
  );
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const focusIndex = (index: number) => {
    inputRefs.current[index]?.focus();
    inputRefs.current[index]?.select();
  };

  useEffect(() => {
    const firstEmptyIndex = digits.findIndex((digit) => digit === "");
    focusIndex(firstEmptyIndex === -1 ? codeLength - 1 : firstEmptyIndex);
  }, [codeLength, digits]);

  const updateDigit = (index: number, nextDigit: string) => {
    setDigits((currentDigits) => {
      const nextDigits = [...currentDigits];
      nextDigits[index] = nextDigit;
      return nextDigits;
    });
  };

  const handleChange = (index: number, value: string) => {
    const nextDigit = sanitizeDigit(value);

    if (!nextDigit) {
      updateDigit(index, "");
      return;
    }

    updateDigit(index, nextDigit);

    if (index < codeLength - 1) {
      window.requestAnimationFrame(() => focusIndex(index + 1));
    }
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace") {
      if (digits[index] !== "") {
        updateDigit(index, "");
        return;
      }

      if (index > 0) {
        event.preventDefault();
        updateDigit(index - 1, "");
        window.requestAnimationFrame(() => focusIndex(index - 1));
      }
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusIndex(index - 1);
    }

    if (event.key === "ArrowRight" && index < codeLength - 1) {
      event.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (
    event: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
    const pastedDigits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, codeLength)
      .split("");

    if (pastedDigits.length === 0) {
      return;
    }

    setDigits((currentDigits) => {
      const nextDigits = Array.from({ length: codeLength }, (_, index) =>
        pastedDigits[index] ?? currentDigits[index] ?? "",
      );
      return nextDigits;
    });

    window.requestAnimationFrame(() =>
      focusIndex(Math.min(pastedDigits.length - 1, codeLength - 1)),
    );
  };

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {digits.map((digit, index) => (
        <input
          key={`otp-slot-${index}`}
          ref={(node) => {
            inputRefs.current[index] = node;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`OTP digit ${index + 1}`}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          className="h-14 rounded-[18px] border border-[var(--linen)] bg-[var(--warm)] text-center text-lg font-semibold text-[var(--forest)] outline-none transition focus:border-[var(--leaf)] focus:ring-2 focus:ring-[color:rgba(94,145,47,0.18)]"
        />
      ))}
    </div>
  );
}
