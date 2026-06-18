"use client";

import React from "react";
import { Users, Briefcase, Database, Activity, CheckCircle2 } from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div>
      <div style={{ marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 700, margin: 0, color: "#fff" }}>System Overview</h1>
        <p style={{ color: "#9CA3AF", marginTop: "0.5rem" }}>Cala Platform Analytics and Health Metrics</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "2rem" }}>
        
        {/* Metric 1 */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "2rem", display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <div style={{ background: "rgba(59, 130, 246, 0.1)", padding: "1rem", borderRadius: "12px", color: "#3B82F6" }}>
            <Users size={32} />
          </div>
          <div>
            <p style={{ color: "#9CA3AF", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.25rem" }}>Total Users</p>
            <h2 style={{ color: "#fff", fontSize: "2rem", margin: 0 }}>14,239</h2>
          </div>
        </div>

        {/* Metric 2 */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "2rem", display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <div style={{ background: "rgba(16, 185, 129, 0.1)", padding: "1rem", borderRadius: "12px", color: "#10B981" }}>
            <Briefcase size={32} />
          </div>
          <div>
            <p style={{ color: "#9CA3AF", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.25rem" }}>Active Jobs</p>
            <h2 style={{ color: "#fff", fontSize: "2rem", margin: 0 }}>3,891</h2>
          </div>
        </div>

        {/* Metric 3 */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "2rem", display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <div style={{ background: "rgba(99, 102, 241, 0.1)", padding: "1rem", borderRadius: "12px", color: "#6366F1" }}>
            <Activity size={32} />
          </div>
          <div>
            <p style={{ color: "#9CA3AF", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.25rem" }}>Transactions</p>
            <h2 style={{ color: "#fff", fontSize: "2rem", margin: 0 }}>$1.2M</h2>
          </div>
        </div>
      </div>

      <div style={{ marginTop: "3rem" }}>
        <h3 style={{ fontSize: "1.25rem", color: "#fff", marginBottom: "1rem" }}>Infrastructure Status</h3>
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "2rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <Database size={24} color="#9CA3AF" />
            <div>
              <h4 style={{ color: "#fff", margin: 0, fontSize: "1.1rem" }}>Primary PostgreSQL Cluster</h4>
              <p style={{ color: "#9CA3AF", fontSize: "0.9rem", margin: 0 }}>us-east-1 • Supabase</p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(16, 185, 129, 0.1)", color: "#10B981", padding: "0.5rem 1rem", borderRadius: "20px", fontWeight: 600 }}>
            <CheckCircle2 size={16} />
            Healthy (12ms latency)
          </div>
        </div>
      </div>

    </div>
  );
}
