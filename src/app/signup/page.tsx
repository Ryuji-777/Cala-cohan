"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import TextInput from "@/components/TextInput";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

const signupSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type SignupData = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [globalError, setGlobalError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupData>({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
  });

  const onSubmit = async (data: SignupData) => {
    setIsLoading(true);
    setGlobalError("");
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });

    if (error) {
      setGlobalError(error.message);
      setIsLoading(false);
    } else {
      router.push("/onboarding");
    }
  };

  return (
    <div className="page-container">
      <div className="glass-panel" style={{ padding: "3rem", maxWidth: "500px", margin: "0 auto" }}>
        <h1 className="page-title" style={{ fontSize: "2rem" }}>Create an Account</h1>
        <p className="page-subtitle">Join Cala to hire or find work.</p>

        {globalError && (
          <div style={{ padding: "1rem", background: "rgba(239, 68, 68, 0.1)", border: "1px solid var(--error-color)", color: "var(--error-color)", borderRadius: "8px", marginBottom: "1.5rem" }}>
            {globalError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="form-group">
          <TextInput
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            registration={register("email")}
            error={errors.email?.message}
          />
          <TextInput
            label="Password"
            type="password"
            placeholder="••••••••"
            registration={register("password")}
            error={errors.password?.message}
          />

          <button type="submit" className="submit-btn" disabled={isLoading}>
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p style={{ marginTop: "1.5rem", textAlign: "center", color: "var(--text-secondary)" }}>
          Already have an account? <Link href="/login" style={{ color: "var(--primary-color)", textDecoration: "none" }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
