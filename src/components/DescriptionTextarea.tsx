"use client";

import React, { useState } from "react";
import { UseFormRegisterReturn } from "react-hook-form";
import styles from "./DescriptionTextarea.module.css";

interface DescriptionTextareaProps {
  label: string;
  placeholder?: string;
  error?: string;
  registration: UseFormRegisterReturn;
  value: string;
}

const DescriptionTextarea: React.FC<DescriptionTextareaProps> = ({
  label,
  placeholder,
  error,
  registration,
  value,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasBlurred, setHasBlurred] = useState(false);

  const charCount = value?.length || 0;
  const maxChars = 600;
  const minChars = 150;

  const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    setIsFocused(false);
    setHasBlurred(true);
    registration.onBlur(e);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  let borderClass = styles.neutral;
  if (!isFocused && hasBlurred) {
    borderClass = error ? styles.invalid : styles.valid;
  }

  // Counter color logic
  const isOverLimit = charCount > maxChars;
  const isUnderLimit = charCount > 0 && charCount < minChars;
  const counterClass = isOverLimit || isUnderLimit ? styles.counterError : styles.counterNormal;

  return (
    <div className={styles.container}>
      <label className={styles.label}>{label}</label>
      <div className={styles.textareaWrapper}>
        <textarea
          placeholder={placeholder}
          className={`${styles.textarea} ${borderClass}`}
          {...registration}
          onBlur={handleBlur}
          onFocus={handleFocus}
          rows={6}
        />
        <div className={`${styles.counter} ${counterClass}`}>
          {charCount}/{maxChars}
        </div>
      </div>
      {error && !isFocused && hasBlurred && (
        <span className={styles.errorMessage}>{error}</span>
      )}
    </div>
  );
};

export default DescriptionTextarea;
