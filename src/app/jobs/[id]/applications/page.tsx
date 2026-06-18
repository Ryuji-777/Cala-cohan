"use client";

import React, { useState } from "react";
import { MOCK_JOBS, MOCK_PROPOSALS } from "@/lib/mockData";
import { useRole } from "@/contexts/RoleContext";
import { DollarSign, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import styles from "./Applications.module.css";
import { useParams, useRouter } from "next/navigation";

export default function ApplicationsPage() {
  const { id } = useParams() as { id: string };
  const { role } = useRole();
  const router = useRouter();

  const [proposals, setProposals] = useState(MOCK_PROPOSALS.filter(p => p.jobId === id));
  const [hiredProposalId, setHiredProposalId] = useState<string | null>(null);

  const job = MOCK_JOBS.find(j => j.id === id);

  if (!job) {
    return <div className="page-container"><div className="glass-panel" style={{padding:"2rem", textAlign:"center"}}>Job not found.</div></div>;
  }

  // Security: Only Client role should manage applications.
  if (role !== "Client") {
    return (
      <div className="page-container">
        <div className="glass-panel" style={{padding:"2rem", textAlign:"center"}}>
          Access Denied. Only Clients can review applications.
        </div>
      </div>
    );
  }

  const handleHire = (proposalId: string) => {
    // In a real app: Update proposal status to hired, create contract, lock budget in escrow.
    setHiredProposalId(proposalId);
    setProposals(prev => prev.map(p => p.id === proposalId ? { ...p, status: "hired" } : p));
  };

  return (
    <div className="page-container" style={{ maxWidth: "1000px" }}>
      <Link href="/" className={styles.backLink}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="glass-panel" style={{ padding: "2.5rem", marginBottom: "2rem" }}>
        <h1 className={styles.title}>Reviewing Proposals</h1>
        <p className={styles.subtitle}>For job: <strong>{job.title}</strong></p>
      </div>

      <div className={styles.proposalsList}>
        {proposals.length === 0 ? (
          <div className={styles.emptyState}>No proposals received yet.</div>
        ) : (
          proposals.map(proposal => {
            const isHired = hiredProposalId === proposal.id || proposal.status === "hired";
            
            return (
              <div key={proposal.id} className={`${styles.proposalCard} ${isHired ? styles.hiredCard : ""}`}>
                <div className={styles.cardHeader}>
                  <div className={styles.freelancerInfo}>
                    <div className={styles.avatar}>{proposal.freelancerName.charAt(0)}</div>
                    <div>
                      <h3>{proposal.freelancerName}</h3>
                      <div className={styles.bidAmount}>
                        <DollarSign size={16} color="var(--success-color)" />
                        <span>{proposal.bidAmount.toLocaleString()} Bid</span>
                      </div>
                    </div>
                  </div>

                  {isHired ? (
                    <div className={styles.hiredBadge}>
                      <CheckCircle2 size={18} />
                      Hired
                    </div>
                  ) : (
                    <button 
                      className={styles.hireBtn} 
                      onClick={() => handleHire(proposal.id)}
                      disabled={hiredProposalId !== null}
                    >
                      Hire Freelancer
                    </button>
                  )}
                </div>

                <div className={styles.coverLetter}>
                  <h4>Cover Letter</h4>
                  <p>{proposal.coverLetter}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
