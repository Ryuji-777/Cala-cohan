"use client";

import React from "react";
import { useRole } from "@/contexts/RoleContext";
import { MOCK_CONTRACTS } from "@/lib/mockData";
import Link from "next/link";
import { FileText, ArrowRight, DollarSign } from "lucide-react";

export default function ContractsPage() {
  const { role } = useRole();
  // Filter mock contracts based on role for realism
  const myContracts = role === "Client" 
    ? MOCK_CONTRACTS.filter(c => c.clientId === "client-2") // Mock client ID
    : MOCK_CONTRACTS.filter(c => c.freelancerId === "free-3"); // Mock freelancer ID

  return (
    <div className="page-container" style={{ maxWidth: "1000px" }}>
      <div className="glass-panel" style={{ padding: "3rem" }}>
        <h1 className="page-title">My Contracts</h1>
        <p className="page-subtitle">Manage your active and past work agreements.</p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "2rem" }}>
          {myContracts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
              No contracts found.
            </div>
          ) : (
            myContracts.map(contract => (
              <div 
                key={contract.id} 
                style={{
                  background: "var(--input-bg)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  padding: "1.5rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ background: "rgba(99, 102, 241, 0.1)", padding: "1rem", borderRadius: "8px", color: "var(--primary-color)" }}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: "1.2rem", marginBottom: "0.25rem" }}>{contract.title}</h3>
                    <div style={{ display: "flex", gap: "1rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <DollarSign size={14} color="var(--success-color)" /> {contract.amount.toLocaleString()}
                      </span>
                      <span>•</span>
                      <span>Started: {new Date(contract.startDate).toLocaleDateString()}</span>
                      <span>•</span>
                      <span style={{ 
                        textTransform: "capitalize", 
                        color: contract.status === "ongoing" ? "var(--primary-color)" : "var(--text-muted)",
                        fontWeight: 600 
                      }}>
                        {contract.status}
                      </span>
                    </div>
                  </div>
                </div>

                <Link 
                  href={`/contracts/${contract.id}`} 
                  style={{
                    background: "var(--primary-color)",
                    color: "white",
                    padding: "0.5rem 1rem",
                    borderRadius: "var(--radius-md)",
                    textDecoration: "none",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}
                >
                  View <ArrowRight size={16} />
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
