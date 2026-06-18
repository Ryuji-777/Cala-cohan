"use client";

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import TextInput from "@/components/TextInput";
import DescriptionTextarea from "@/components/DescriptionTextarea";
import PendingVerification from "@/components/PendingVerification";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { UploadCloud, Plus, Trash2, CheckCircle2, ShieldAlert } from "lucide-react";
import styles from "./Onboarding.module.css";

const MOCK_CATEGORIES = [
  { id: "cat-1", name: "Web Development" },
  { id: "cat-2", name: "Design & Creative" },
];

const MOCK_SKILLS: Record<string, { id: string; name: string }[]> = {
  "cat-1": [
    { id: "sk-1", name: "React" },
    { id: "sk-2", name: "Next.js" },
    { id: "sk-3", name: "PostgreSQL" },
    { id: "sk-4", name: "Node.js" },
  ],
  "cat-2": [
    { id: "sk-5", name: "Figma" },
    { id: "sk-6", name: "UI Design" },
    { id: "sk-7", name: "Illustration" },
  ],
};

const onboardingSchema = z.object({
  displayName: z.string().min(2, "Display name must be at least 2 characters."),
  description: z.string().min(150, "Description must be at least 150 characters.").max(600, "Maximum 600 characters."),
  education: z.array(z.object({
    degree: z.string().min(2, "Required"),
    school: z.string().min(2, "Required"),
    year: z.string().min(4, "Required")
  })),
  certifications: z.array(z.object({
    name: z.string().min(2, "Required"),
    issuer: z.string().min(2, "Required"),
    year: z.string().min(4, "Required")
  })),
  experience: z.array(z.object({
    title: z.string().min(2, "Required"),
    company: z.string().min(2, "Required"),
    years: z.string().min(1, "Required")
  })),
  category: z.string().min(1, "Please select a category"),
  skills: z.array(z.string()).min(1, "Select at least one skill")
});

type OnboardingData = z.infer<typeof onboardingSchema>;

export default function OnboardingWizard() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState(1);
  const [isPending, setIsPending] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    trigger,
    setValue,
    formState: { errors },
  } = useForm<OnboardingData>({
    resolver: zodResolver(onboardingSchema),
    mode: "onBlur",
    defaultValues: {
      education: [],
      certifications: [],
      experience: [],
      skills: []
    }
  });

  const { fields: eduFields, append: appendEdu, remove: removeEdu } = useFieldArray({ control, name: "education" });
  const { fields: certFields, append: appendCert, remove: removeCert } = useFieldArray({ control, name: "certifications" });
  const { fields: expFields, append: appendExp, remove: removeExp } = useFieldArray({ control, name: "experience" });

  const watchCategory = watch("category");
  const watchDescription = watch("description", "");
  const watchSkills = watch("skills");

  const nextStep = async () => {
    let isValid = false;
    if (step === 1) isValid = await trigger(["displayName"]);
    if (step === 2) isValid = await trigger(["description"]);
    if (step === 3) isValid = await trigger(["education", "certifications", "experience"]);
    if (step === 4) isValid = await trigger(["category", "skills"]);

    if (isValid) setStep((prev) => prev + 1);
  };

  const prevStep = () => setStep((prev) => prev - 1);

  const toggleSkill = (skillId: string) => {
    const currentSkills = watchSkills || [];
    if (currentSkills.includes(skillId)) {
      setValue("skills", currentSkills.filter(id => id !== skillId), { shouldValidate: true });
    } else {
      setValue("skills", [...currentSkills, skillId], { shouldValidate: true });
    }
  };

  const onSubmit = async (data: OnboardingData) => {
    // Validate final file
    if (!idFile) {
      alert("Please upload a valid ID document.");
      return;
    }
    
    // In a real app: upload avatarFile to `avatars` bucket
    // upload idFile to `valid-ids` bucket
    // insert data into `profiles` and `freelancer_details`
    
    // Simulate API call
    console.log("Submitting:", { ...data, avatarFile, idFile });
    
    // Immediately show pending verification view
    setIsPending(true);
  };

  if (isPending) {
    return <PendingVerification />;
  }

  return (
    <div className="page-container" style={{ maxWidth: "800px" }}>
      <div className="glass-panel" style={{ padding: "3rem" }}>
        
        {/* Progress Tracker */}
        <div className={styles.progressTracker}>
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className={`${styles.stepIndicator} ${step >= item ? styles.stepActive : ""}`}>
              {step > item ? <CheckCircle2 size={16} /> : item}
            </div>
          ))}
        </div>

        <h1 className="page-title" style={{ fontSize: "2rem", marginBottom: "2rem" }}>
          {step === 1 && "Basic Information"}
          {step === 2 && "Professional Identity"}
          {step === 3 && "Background History"}
          {step === 4 && "Skills & Expertise"}
          {step === 5 && "Identity Verification"}
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="form-group">
          
          {/* STEP 1 */}
          {step === 1 && (
            <div className={styles.stepContent}>
              <div className={styles.fileUploadGroup}>
                <label className={styles.fileLabel}>Profile Avatar</label>
                <div className={styles.uploadBox}>
                  <UploadCloud size={32} color="var(--primary-color)" />
                  <p>Click to upload your avatar</p>
                  <input type="file" accept="image/*" onChange={(e) => e.target.files && setAvatarFile(e.target.files[0])} />
                </div>
                {avatarFile && <p className={styles.fileName}>Selected: {avatarFile.name}</p>}
              </div>

              <TextInput
                label="Display Name"
                placeholder="e.g. John Doe"
                registration={register("displayName")}
                error={errors.displayName?.message}
              />
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className={styles.stepContent}>
              <DescriptionTextarea
                label="Profile Description"
                placeholder="Tell clients about your expertise, background, and what you can deliver (150 - 600 characters)."
                registration={register("description")}
                error={errors.description?.message}
                value={watchDescription}
              />
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className={styles.stepContent}>
              
              {/* Education Array */}
              <div className={styles.arraySection}>
                <div className={styles.arrayHeader}>
                  <h3 className={styles.arrayTitle}>Education</h3>
                  <button type="button" onClick={() => appendEdu({ degree: "", school: "", year: "" })} className={styles.addButton}>
                    <Plus size={16} /> Add
                  </button>
                </div>
                {eduFields.map((field, index) => (
                  <div key={field.id} className={styles.arrayRow}>
                    <input placeholder="Degree" className={styles.miniInput} {...register(`education.${index}.degree` as const)} />
                    <input placeholder="School" className={styles.miniInput} {...register(`education.${index}.school` as const)} />
                    <input placeholder="Year" className={styles.miniInput} style={{ width: "80px" }} {...register(`education.${index}.year` as const)} />
                    <button type="button" onClick={() => removeEdu(index)} className={styles.removeBtn}><Trash2 size={18} /></button>
                  </div>
                ))}
              </div>

              {/* Work Experience Array */}
              <div className={styles.arraySection}>
                <div className={styles.arrayHeader}>
                  <h3 className={styles.arrayTitle}>Work Experience</h3>
                  <button type="button" onClick={() => appendExp({ title: "", company: "", years: "" })} className={styles.addButton}>
                    <Plus size={16} /> Add
                  </button>
                </div>
                {expFields.map((field, index) => (
                  <div key={field.id} className={styles.arrayRow}>
                    <input placeholder="Job Title" className={styles.miniInput} {...register(`experience.${index}.title` as const)} />
                    <input placeholder="Company" className={styles.miniInput} {...register(`experience.${index}.company` as const)} />
                    <input placeholder="Years" className={styles.miniInput} style={{ width: "80px" }} {...register(`experience.${index}.years` as const)} />
                    <button type="button" onClick={() => removeExp(index)} className={styles.removeBtn}><Trash2 size={18} /></button>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className={styles.stepContent}>
              <div className={styles.inputContainer}>
                <label className={styles.label}>Primary Category</label>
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
                  <label className={styles.label}>Select Skills</label>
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
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className={styles.stepContent}>
              <div className={styles.warningBox}>
                <ShieldAlert size={24} />
                <p>To keep the marketplace secure, you must upload a valid Government ID (Passport or Driver's License).</p>
              </div>

              <div className={styles.fileUploadGroup} style={{ marginTop: "2rem" }}>
                <label className={styles.fileLabel}>Upload ID Document</label>
                <div className={styles.uploadBox}>
                  <UploadCloud size={32} color="var(--primary-color)" />
                  <p>Click to upload your ID (PDF, JPG, PNG)</p>
                  <input type="file" accept=".pdf,image/*" onChange={(e) => e.target.files && setIdFile(e.target.files[0])} />
                </div>
                {idFile && <p className={styles.fileName}>Selected: {idFile.name}</p>}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className={styles.navButtons}>
            {step > 1 && (
              <button type="button" onClick={prevStep} className={styles.backBtn}>Back</button>
            )}
            
            {step < 5 ? (
              <button type="button" onClick={nextStep} className={styles.nextBtn}>Continue</button>
            ) : (
              <button type="submit" className={styles.nextBtn}>Submit Application</button>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}
