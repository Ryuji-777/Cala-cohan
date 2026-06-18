"use client";

import React, { useState } from "react";
import { useRole } from "@/contexts/RoleContext";
import { MOCK_CONTRACTS } from "@/lib/mockData";
import { ArrowLeft, Star, FileText } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import styles from "./ContractDetails.module.css";

export default function ContractDetailsPage() {
  const { id } = useParams() as { id: string };
  const { role } = useRole();
  const router = useRouter();
  
  const [contractStatus, setContractStatus] = useState("ongoing");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const contract = MOCK_CONTRACTS.find(c => c.id === id);

  if (!contract) {
    return <div className="page-container"><div className="glass-panel" style={{padding:"2rem", textAlign:"center"}}>Contract not found.</div></div>;
  }

  const handleCloseContract = () => {
    setShowReviewModal(true);
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewRating === 0) {
      alert("Please select a star rating.");
      return;
    }
    // API Call goes here
    setContractStatus("done");
    setShowReviewModal(false);
  };

  return (
    <div className="page-container" style={{ maxWidth: "800px" }}>
      <Link href="/contracts" className={styles.backLink}>
        <ArrowLeft size={16} /> Back to Contracts
      </Link>

      <div className="glass-panel" style={{ padding: "3rem", position: "relative", overflow: "hidden" }}>
        {/* Status Ribbon */}
        <div className={`${styles.ribbon} ${contractStatus === "done" ? styles.ribbonDone : ""}`}>
          {contractStatus}
        </div>

        <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginBottom: "2rem" }}>
          <div className={styles.iconBox}><FileText size={32} /></div>
          <div>
            <h1 className="page-title" style={{ marginBottom: "0.25rem", fontSize: "1.75rem" }}>{contract.title}</h1>
            <p className="page-subtitle">Freelancer: {contract.freelancerName}</p>
          </div>
        </div>

        <div className={styles.detailsGrid}>
          <div className={styles.detailCard}>
            <span className={styles.detailLabel}>Escrowed Amount</span>
            <span className={styles.detailValue}>${contract.amount.toLocaleString()}</span>
          </div>
          <div className={styles.detailCard}>
            <span className={styles.detailLabel}>Start Date</span>
            <span className={styles.detailValue}>{new Date(contract.startDate).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Client Actions */}
        {role === "Client" && contractStatus === "ongoing" && (
          <div className={styles.actionArea}>
            <button className={styles.doneBtn} onClick={handleCloseContract}>Mark as Done & Pay</button>
            <button className={styles.cancelBtn} onClick={handleCloseContract}>Cancel Contract</button>
          </div>
        )}
      </div>

      {/* Review Overlay Modal */}
      {showReviewModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 style={{ marginBottom: "0.5rem" }}>End Contract & Leave Review</h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
              Please rate your experience with {contract.freelancerName}. This is mandatory to close the contract.
            </p>

            <form onSubmit={submitReview}>
              <div className={styles.starSelection}>
                {[1, 2, 3, 4, 5].map(star => (
                  <button 
                    type="button" 
                    key={star}
                    className={styles.starBtn}
                    onClick={() => setReviewRating(star)}
                  >
                    <Star 
                      size={32} 
                      fill={star <= reviewRating ? "var(--warning-color)" : "transparent"} 
                      color={star <= reviewRating ? "var(--warning-color)" : "var(--border-color)"}
                    />
                  </button>
                ))}
              </div>

              <textarea 
                className={styles.reviewTextarea}
                placeholder="Write your public feedback here..."
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
                required
                minLength={10}
              />

              <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
                <button type="button" className={styles.cancelModalBtn} onClick={() => setShowReviewModal(false)}>Back</button>
                <button type="submit" className={styles.submitReviewBtn}>Submit Review & Close</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
