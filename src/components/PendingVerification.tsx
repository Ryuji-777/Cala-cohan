"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";

export default function PendingVerification() {
  return (
    <div className="page-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <div className="glass-panel" style={{ padding: "4rem 3rem", textAlign: "center", maxWidth: "600px" }}>
        <ShieldAlert size={64} color="var(--primary-color)" style={{ margin: "0 auto 1.5rem" }} />
        <h1 className="page-title" style={{ fontSize: "2rem" }}>Verification Pending</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem", lineHeight: "1.6", marginTop: "1rem" }}>
          Your account verification is currently under review by our administration team. 
          You will be unlocked once approved.
        </p>
        <div style={{ marginTop: "2.5rem", padding: "1rem", background: "rgba(99, 102, 241, 0.1)", borderRadius: "8px", color: "var(--primary-color)", fontWeight: "500" }}>
          We will notify you via email when your status changes.
        </div>
      </div>
    </div>
  );
}
