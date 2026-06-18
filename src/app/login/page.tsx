"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import TextInput from "@/components/TextInput";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type LoginData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [globalError, setGlobalError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });

  const onSubmit = async (data: LoginData) => {
    setIsLoading(true);
    setGlobalError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      setGlobalError(error.message);
      setIsLoading(false);
    } else {
      router.push("/");
    }
  };

  return (
    <div className="page-container">
      <div className="glass-panel" style={{ padding: "3rem", maxWidth: "500px", margin: "0 auto" }}>
        <h1 className="page-title" style={{ fontSize: "2rem" }}>Welcome Back</h1>
        <p className="page-subtitle">Sign in to your Cala account.</p>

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
            {isLoading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p style={{ marginTop: "1.5rem", textAlign: "center", color: "var(--text-secondary)" }}>
          Don't have an account? <Link href="/signup" style={{ color: "var(--primary-color)", textDecoration: "none" }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
