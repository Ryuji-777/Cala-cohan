"use client";

import React, { useState } from "react";
import { UseFormRegisterReturn } from "react-hook-form";
import styles from "./TextInput.module.css";

interface TextInputProps {
  label: string;
  type?: string;
  placeholder?: string;
  error?: string;
  registration: UseFormRegisterReturn;
}

const TextInput: React.FC<TextInputProps> = ({
  label,
  type = "text",
  placeholder,
  error,
  registration,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  // We only show validation colors if the user has interacted and blurred
  const [hasBlurred, setHasBlurred] = useState(false);

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    setHasBlurred(true);
    registration.onBlur(e);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  // Determine border state
  let borderClass = styles.neutral;
  if (!isFocused && hasBlurred) {
    borderClass = error ? styles.invalid : styles.valid;
  }

  return (
    <div className={styles.inputContainer}>
      <label className={styles.label}>{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        className={`${styles.input} ${borderClass}`}
        {...registration}
        onBlur={handleBlur}
        onFocus={handleFocus}
      />
      {error && !isFocused && hasBlurred && (
        <span className={styles.errorMessage}>{error}</span>
      )}
    </div>
  );
};

export default TextInput;
