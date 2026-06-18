"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MOCK_JOBS } from "@/lib/mockData";
import TextInput from "@/components/TextInput";
import DescriptionTextarea from "@/components/DescriptionTextarea";
import { useRole } from "@/contexts/RoleContext";
import { DollarSign, Star, Calendar, ArrowLeft } from "lucide-react";
import Link from "next/link";
import styles from "./JobDetails.module.css";
import { useParams, useRouter } from "next/navigation";

const proposalSchema = z.object({
  bidAmount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Bid must be a valid positive number.",
  }),
  coverLetter: z.string().min(150, "Cover letter must be at least 150 characters.").max(600, "Maximum 600 characters."),
});

type ProposalData = z.infer<typeof proposalSchema>;

export default function JobDetailsPage() {
  const { id } = useParams() as { id: string };
  const { role } = useRole();
  const router = useRouter();
  
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const job = MOCK_JOBS.find(j => j.id === id);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProposalData>({
    resolver: zodResolver(proposalSchema),
    mode: "onBlur",
  });

  const watchCoverLetter = watch("coverLetter", "");

  if (!job) {
    return <div className="page-container"><div className="glass-panel" style={{padding:"2rem", textAlign:"center"}}>Job not found.</div></div>;
  }

  const onSubmit = async (data: ProposalData) => {
    setIsSubmitting(true);
    // In a real app: supabase.from('proposals').insert(...)
    setTimeout(() => {
      setIsSubmitting(false);
      setHasSubmitted(true);
    }, 1000);
  };

  return (
    <div className="page-container" style={{ maxWidth: "1000px" }}>
      <Link href="/" className={styles.backLink}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className={styles.splitLayout}>
        {/* Left Side: Job Details */}
        <div className={styles.jobInfoCol}>
          <div className="glass-panel" style={{ padding: "2.5rem" }}>
            <h1 className={styles.title}>{job.title}</h1>
            
            <div className={styles.metaRow}>
              <div className={styles.metaItem}>
                <DollarSign size={18} color="var(--success-color)" />
                <span>${job.budget.toLocaleString()} Fixed Budget</span>
              </div>
              <div className={styles.metaItem}>
                <Star size={18} color="var(--primary-color)" />
                <span>{job.clientRating.toFixed(1)} Client Rating</span>
              </div>
              <div className={styles.metaItem}>
                <Calendar size={18} />
                <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className={styles.section}>
              <h3>Project Description</h3>
              <p className={styles.description}>{job.description}</p>
            </div>

            <div className={styles.section}>
              <h3>Required Skills</h3>
              <div className={styles.badges}>
                {job.skills.map(skill => (
                  <span key={skill} className={styles.badge}>{skill}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Proposal Form (Freelancer only) */}
        {role === "Freelancer" && (
          <div className={styles.proposalCol}>
            <div className="glass-panel" style={{ padding: "2rem" }}>
              {hasSubmitted ? (
                <div className={styles.successState}>
                  <h3>Proposal Submitted!</h3>
                  <p>The client will review your application.</p>
                  <button onClick={() => router.push("/")} className={styles.primaryBtn} style={{marginTop: "1rem"}}>
                    Return Home
                  </button>
                </div>
              ) : (
                <>
                  <h2 style={{ fontSize: "1.25rem", marginBottom: "1.5rem" }}>Submit a Proposal</h2>
                  <form onSubmit={handleSubmit(onSubmit)} className="form-group">
                    <TextInput
                      label="Your Bid Amount ($)"
                      placeholder="e.g. 4500"
                      registration={register("bidAmount")}
                      error={errors.bidAmount?.message}
                    />

                    <DescriptionTextarea
                      label="Cover Letter"
                      placeholder="Explain why you are the best fit for this role (150-600 characters)."
                      registration={register("coverLetter")}
                      error={errors.coverLetter?.message}
                      value={watchCoverLetter}
                    />

                    <button type="submit" className={styles.primaryBtn} disabled={isSubmitting} style={{ width: "100%" }}>
                      {isSubmitting ? "Submitting..." : "Send Application"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
