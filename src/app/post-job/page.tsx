"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import TextInput from "@/components/TextInput";
import DescriptionTextarea from "@/components/DescriptionTextarea";
import { MOCK_CATEGORIES, MOCK_SKILLS } from "@/lib/mockData";
import { useRouter } from "next/navigation";
import styles from "./PostJob.module.css";

const postJobSchema = z.object({
  title: z.string().min(5, "Job title must be at least 5 characters.").max(100, "Maximum 100 characters."),
  budget: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Budget must be a valid positive number.",
  }),
  category: z.string().min(1, "Please select a category."),
  skills: z.array(z.string()).min(1, "Select at least one skill."),
  description: z.string().min(150, "Description must be at least 150 characters.").max(600, "Maximum 600 characters."),
});

type PostJobData = z.infer<typeof postJobSchema>;

export default function PostJobPage() {
  const router = useRouter();
  const [successMsg, setSuccessMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PostJobData>({
    resolver: zodResolver(postJobSchema),
    mode: "onBlur",
    defaultValues: {
      skills: [],
    }
  });

  const watchCategory = watch("category");
  const watchDescription = watch("description", "");
  const watchSkills = watch("skills");

  const toggleSkill = (skillId: string) => {
    const currentSkills = watchSkills || [];
    if (currentSkills.includes(skillId)) {
      setValue("skills", currentSkills.filter((id) => id !== skillId), { shouldValidate: true });
    } else {
      setValue("skills", [...currentSkills, skillId], { shouldValidate: true });
    }
  };

  const onSubmit = async (data: PostJobData) => {
    setIsLoading(true);
    // In a real app, this would be a Supabase insert.
    console.log("Posting Job:", data);
    
    setTimeout(() => {
      setSuccessMsg("Job posted successfully!");
      setIsLoading(false);
      setTimeout(() => {
        router.push("/");
      }, 1500);
    }, 1000);
  };

  return (
    <div className="page-container" style={{ maxWidth: "800px" }}>
      <div className="glass-panel" style={{ padding: "3rem" }}>
        <h1 className="page-title" style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Post a New Job</h1>
        <p className="page-subtitle" style={{ marginBottom: "2.5rem" }}>
          Fill out the details below to attract top talent. Validation will verify your inputs in real-time.
        </p>

        {successMsg && (
          <div className={styles.successToast}>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="form-group">
          <TextInput
            label="Job Title"
            placeholder="e.g. Senior Next.js UI Engineer"
            registration={register("title")}
            error={errors.title?.message}
          />

          <TextInput
            label="Estimated Budget ($)"
            placeholder="e.g. 5000"
            registration={register("budget")}
            error={errors.budget?.message}
          />

          <div className={styles.inputContainer}>
            <label className={styles.label}>Job Category</label>
            <select className={styles.select} {...register("category")}>
              <option value="">Select a category...</option>
              {MOCK_CATEGORIES.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.category && <span className={styles.errorMessage}>{errors.category.message}</span>}
          </div>

          {watchCategory && (
            <div className={styles.inputContainer}>
              <label className={styles.label}>Required Skills</label>
              <div className={styles.skillsGrid}>
                {MOCK_SKILLS[watchCategory]?.map(skill => (
                  <button
                    type="button"
                    key={skill.id}
                    className={`${styles.skillChip} ${watchSkills?.includes(skill.id) ? styles.skillActive : ""}`}
                    onClick={() => toggleSkill(skill.id)}
                  >
                    {skill.name}
                  </button>
                ))}
              </div>
              {errors.skills && <span className={styles.errorMessage}>{errors.skills.message}</span>}
            </div>
          )}

          <DescriptionTextarea
            label="Project Description"
            placeholder="Provide a detailed outline of the deliverables, timeline, and required skills (150-600 characters)."
            registration={register("description")}
            error={errors.description?.message}
            value={watchDescription}
          />

          <button type="submit" className="submit-btn" disabled={isLoading} style={{ marginTop: "2rem" }}>
            {isLoading ? "Publishing..." : "Publish Job Post"}
          </button>
        </form>
      </div>
    </div>
  );
}
