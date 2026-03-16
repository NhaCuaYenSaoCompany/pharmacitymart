"use client";

import { useState } from "react";
import { cn } from "~/utils/cn";

interface QuantityControlProps {
  min?: number;
  max?: number;
  defaultValue?: number;
  value?: number;
  onChange?: (value: number) => void;
  className?: string;
  disabled?: boolean;
}

export function QuantityControl({
  min = 1,
  max = 99,
  defaultValue = 1,
  value,
  onChange,
  className,
  disabled = false,
}: QuantityControlProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value !== undefined ? value : internalValue;

  const handleValueChange = (newValue: number) => {
    const clampedValue = Math.max(min, Math.min(max, newValue));

    if (value === undefined) {
      setInternalValue(clampedValue);
    }

    onChange?.(clampedValue);
  };

  const handleDecrease = () => {
    if (currentValue > min && !disabled) {
      handleValueChange(currentValue - 1);
    }
  };

  const handleIncrease = () => {
    if (currentValue < max && !disabled) {
      handleValueChange(currentValue + 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value) || min;
    handleValueChange(newValue);
  };

  return (
    <div
      className={cn(
        "inline-flex items-center bg-gray-50 rounded-lg border border-gray-200 overflow-hidden",
        "h-12 min-w-[120px]",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      {/* Decrease Button */}
      <button
        type="button"
        onClick={handleDecrease}
        disabled={disabled || currentValue <= min}
        className={cn(
          "flex items-center justify-center w-10 h-full",
          "text-gray-600 hover:text-gray-800 hover:bg-gray-100",
          "transition-colors duration-200",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-gray-600",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
        )}
        aria-label="Decrease quantity"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>

      {/* Divider */}
      <div className="w-px h-6 bg-gray-200" />

      {/* Input Field */}
      <input
        type="number"
        value={currentValue}
        onChange={handleInputChange}
        min={min}
        max={max}
        disabled={disabled}
        className={cn(
          "flex-1 text-center bg-transparent border-0 outline-none",
          "text-gray-900 font-medium text-sm",
          "focus:ring-0 focus:outline-none",
          "disabled:cursor-not-allowed",
          // Hide number input arrows
          "appearance-none",
          "[&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
          "[-moz-appearance:textfield]"
        )}
        aria-label="Quantity"
      />

      {/* Divider */}
      <div className="w-px h-6 bg-gray-200" />

      {/* Increase Button */}
      <button
        type="button"
        onClick={handleIncrease}
        disabled={disabled || currentValue >= max}
        className={cn(
          "flex items-center justify-center w-10 h-full",
          "text-gray-600 hover:text-gray-800 hover:bg-gray-100",
          "transition-colors duration-200",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-gray-600",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
        )}
        aria-label="Increase quantity"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>
  );
}
