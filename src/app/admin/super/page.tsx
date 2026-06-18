"use client";

import React, { useState } from "react";
import { MOCK_ADMIN_LOGS, MOCK_ARCHIVES } from "@/lib/mockData";
import { ShieldAlert, Search, UserPlus, Database, Archive } from "lucide-react";

export default function SuperAdminPage() {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (!isSuperAdmin) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", textAlign: "center" }}>
        <ShieldAlert size={64} color="#EF4444" style={{ marginBottom: "1.5rem" }} />
        <h1 style={{ color: "#fff", fontSize: "2rem", marginBottom: "1rem" }}>Restricted Infrastructure Zone</h1>
        <p style={{ color: "#9CA3AF", maxWidth: "500px", lineHeight: 1.6, marginBottom: "2rem" }}>
          You are currently viewing the system as a standard Admin. Access to system logs, archive retrieval, and role assignments is heavily restricted.
        </p>
        <button 
          onClick={() => setIsSuperAdmin(true)}
          style={{ background: "#EF4444", color: "#fff", border: "none", padding: "1rem 2rem", borderRadius: "8px", fontWeight: 700, cursor: "pointer", letterSpacing: "1px" }}
        >
          SIMULATE SUPER ADMIN ACCESS
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3rem" }}>
        <div>
          <h1 style={{ fontSize: "2.5rem", fontWeight: 700, margin: 0, color: "#EF4444", display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <ShieldAlert size={32} /> Super Admin Control
          </h1>
          <p style={{ color: "#9CA3AF", marginTop: "0.5rem" }}>Root level access to Cala infrastructure.</p>
        </div>
        <button 
          onClick={() => setIsSuperAdmin(false)}
          style={{ background: "transparent", border: "1px solid #374151", color: "#9CA3AF", padding: "0.5rem 1rem", borderRadius: "6px", cursor: "pointer" }}
        >
          Revoke Access
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "2rem" }}>
        {/* Role Assignment */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
            <UserPlus color="#3B82F6" />
            <h2 style={{ color: "#fff", fontSize: "1.25rem", margin: 0 }}>Grant Admin Role</h2>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Search size={18} color="#6B7280" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
              <input 
                type="text" 
                placeholder="Search by User UUID or Email"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: "100%", background: "#0B0F19", border: "1px solid #374151", color: "#fff", padding: "0.75rem 1rem 0.75rem 2.5rem", borderRadius: "6px", outline: "none" }}
              />
            </div>
            <button style={{ background: "#3B82F6", color: "#fff", border: "none", padding: "0 1.5rem", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}>
              Grant
            </button>
          </div>
        </div>

        {/* Audit Stream */}
        <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "2rem", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
            <Database color="#10B981" />
            <h2 style={{ color: "#fff", fontSize: "1.25rem", margin: 0 }}>Live Audit Stream</h2>
          </div>
          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {MOCK_ADMIN_LOGS.map(log => (
              <div key={log.id} style={{ borderLeft: "2px solid #374151", paddingLeft: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                  <span style={{ color: "#fff", fontWeight: 600, fontSize: "0.9rem" }}>{log.eventType}</span>
                  <span style={{ color: "#6B7280", fontSize: "0.75rem" }}>{new Date(log.timestamp).toLocaleString()}</span>
                </div>
                <p style={{ color: "#9CA3AF", margin: 0, fontSize: "0.85rem" }}>{log.description} (By: {log.performedBy})</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Archives Viewer */}
      <div style={{ background: "#111827", border: "1px solid #1F2937", borderRadius: "12px", padding: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <Archive color="#F59E0B" />
          <h2 style={{ color: "#fff", fontSize: "1.25rem", margin: 0 }}>Deep Archive Retrieval</h2>
        </div>
        <div style={{ display: "grid", gap: "1rem" }}>
          {MOCK_ARCHIVES.map(arch => (
            <div key={arch.id} style={{ background: "#0B0F19", border: "1px solid #1F2937", borderRadius: "8px", overflow: "hidden" }}>
              <div style={{ background: "#1F2937", padding: "0.75rem 1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#fff", fontSize: "0.9rem", fontWeight: 600 }}>Archived {arch.type.toUpperCase()} ({arch.originalId})</span>
                <span style={{ color: "#9CA3AF", fontSize: "0.8rem" }}>Deleted: {new Date(arch.deletedAt).toLocaleDateString()}</span>
              </div>
              <pre style={{ margin: 0, padding: "1.5rem", color: "#10B981", fontSize: "0.85rem", overflowX: "auto" }}>
                {JSON.stringify(JSON.parse(arch.backupData), null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
