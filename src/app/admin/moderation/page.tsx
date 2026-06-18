"use client";

import React, { useState } from "react";
import { MOCK_JOBS } from "@/lib/mockData";
import { AlertTriangle, CheckCircle, EyeOff } from "lucide-react";

export default function ModerationDeskPage() {
  // Let's use the MOCK_JOBS to simulate a moderation feed
  const [jobsFeed, setJobsFeed] = useState(MOCK_JOBS.slice(0, 3));

  const handleModeration = (id: string, action: "approve" | "suspend") => {
    setJobsFeed(prev => prev.filter(job => job.id !== id));
  };

  return (
    <div>
      <div style={{ marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 700, margin: 0, color: "#fff" }}>Moderation Desk</h1>
        <p style={{ color: "#9CA3AF", marginTop: "0.5rem" }}>Review flagged content and new postings.</p>
      </div>

      <div style={{ display: "grid", gap: "1.5rem" }}>
        {jobsFeed.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", background: "#111827", borderRadius: "12px", border: "1px dashed #374151" }}>
            <CheckCircle size={48} color="#10B981" style={{ marginBottom: "1rem" }} />
            <h3 style={{ color: "#fff", fontSize: "1.25rem", margin: 0 }}>All Caught Up</h3>
            <p style={{ color: "#9CA3AF", marginTop: "0.5rem" }}>No content requires moderation right now.</p>
          </div>
        ) : (
          jobsFeed.map(job => (
            <div key={job.id} style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <span style={{ background: "rgba(245, 158, 11, 0.1)", color: "#F59E0B", padding: "0.25rem 0.5rem", borderRadius: "4px", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase" }}>New Job Post</span>
                    <span style={{ color: "#6B7280", fontSize: "0.8rem" }}>ID: {job.id}</span>
                  </div>
                  <h3 style={{ color: "#fff", fontSize: "1.25rem", margin: 0 }}>{job.title}</h3>
                </div>
                <div style={{ color: "#10B981", fontWeight: 600 }}>${job.budget.toLocaleString()}</div>
              </div>

              <div style={{ background: "#0B0F19", padding: "1rem", borderRadius: "8px", border: "1px solid #1F2937", marginBottom: "2rem" }}>
                <p style={{ color: "#D1D5DB", margin: 0, lineHeight: 1.6, fontSize: "0.95rem" }}>{job.description}</p>
              </div>

              <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end", borderTop: "1px solid #1F2937", paddingTop: "1.5rem" }}>
                <button 
                  onClick={() => handleModeration(job.id, "suspend")}
                  style={{ background: "transparent", border: "1px solid #EF4444", color: "#EF4444", padding: "0.75rem 1.5rem", borderRadius: "8px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}
                >
                  <EyeOff size={16} /> Hide & Flag
                </button>
                <button 
                  onClick={() => handleModeration(job.id, "approve")}
                  style={{ background: "#3B82F6", border: "none", color: "#fff", padding: "0.75rem 1.5rem", borderRadius: "8px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}
                >
                  <CheckCircle size={16} /> Approve Post
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
