"use client";

import React, { useState } from "react";
import { MOCK_PENDING_VERIFICATIONS } from "@/lib/mockData";
import { Check, X, FileBadge } from "lucide-react";

export default function VerificationQueuePage() {
  const [queue, setQueue] = useState(MOCK_PENDING_VERIFICATIONS);

  const handleAction = (id: string, action: "approve" | "reject") => {
    // Optimistic UI
    setQueue(prev => prev.filter(item => item.id !== id));
    // In a live app: Call Supabase function to update id_verification_status and write to system_logs
    console.log(`Action: ${action} for verification ${id}`);
  };

  return (
    <div>
      <div style={{ marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 700, margin: 0, color: "#fff" }}>Identity Verification Queue</h1>
        <p style={{ color: "#9CA3AF", marginTop: "0.5rem" }}>Review pending government ID submissions.</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {queue.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", background: "#111827", borderRadius: "12px", border: "1px dashed #374151" }}>
            <FileBadge size={48} color="#4B5563" style={{ marginBottom: "1rem" }} />
            <h3 style={{ color: "#fff", fontSize: "1.25rem", margin: 0 }}>Queue Empty</h3>
            <p style={{ color: "#9CA3AF", marginTop: "0.5rem" }}>All identities have been verified.</p>
          </div>
        ) : (
          queue.map(item => (
            <div key={item.id} style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
                <div style={{ width: "80px", height: "60px", background: "#374151", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#9CA3AF", fontSize: "0.8rem", overflow: "hidden" }}>
                  {/* Would be actual img preview */}
                  ID Preview
                </div>
                <div>
                  <h3 style={{ color: "#fff", margin: 0, fontSize: "1.2rem", marginBottom: "0.25rem" }}>{item.fullName}</h3>
                  <p style={{ color: "#9CA3AF", margin: 0, fontSize: "0.85rem" }}>User ID: {item.userId} • Submitted: {new Date(item.submittedAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div style={{ display: "flex", gap: "1rem" }}>
                <button 
                  onClick={() => handleAction(item.id, "reject")}
                  style={{ background: "transparent", border: "1px solid #EF4444", color: "#EF4444", padding: "0.75rem 1.5rem", borderRadius: "8px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}
                >
                  <X size={16} /> Reject
                </button>
                <button 
                  onClick={() => handleAction(item.id, "approve")}
                  style={{ background: "#10B981", border: "none", color: "#fff", padding: "0.75rem 1.5rem", borderRadius: "8px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}
                >
                  <Check size={16} /> Approve
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
