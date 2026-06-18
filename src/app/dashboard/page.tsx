"use client";

import React, { useState } from "react";
import { useRole } from "@/contexts/RoleContext";
import { MOCK_JOBS, MOCK_CATEGORIES, MOCK_SKILLS } from "@/lib/mockData";
import Link from "next/link";
import { Star, DollarSign, Briefcase, Filter } from "lucide-react";
import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const { role } = useRole();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  // Filtering Logic
  const filteredJobs = MOCK_JOBS.filter(job => {
    if (selectedCategory && job.categoryId !== selectedCategory) return false;
    if (selectedSkills.length > 0) {
      // Check if job has ANY of the selected skills
      const hasSkill = selectedSkills.some(s => job.skills.includes(s) || job.skills.includes(MOCK_SKILLS[selectedCategory || ""]?.find(x => x.id === s)?.name || ""));
      if (!hasSkill) return false;
    }
    return true;
  });

  const toggleCategory = (catId: string) => {
    if (selectedCategory === catId) {
      setSelectedCategory(null);
      setSelectedSkills([]);
    } else {
      setSelectedCategory(catId);
      setSelectedSkills([]);
    }
  };

  const toggleSkill = (skillId: string) => {
    if (selectedSkills.includes(skillId)) {
      setSelectedSkills(selectedSkills.filter(id => id !== skillId));
    } else {
      setSelectedSkills([...selectedSkills, skillId]);
    }
  };

  return (
    <div className={styles.container}>
      {role === "Client" ? (
        // CLIENT DASHBOARD
        <div className="page-container" style={{ maxWidth: "1000px" }}>
          <div className="glass-panel" style={{ padding: "3rem" }}>
            <h1 className="page-title">Client Dashboard</h1>
            <p className="page-subtitle">Manage your posted jobs and active contracts.</p>

            <Link href="/post-job" className={styles.primaryActionBtn}>
              <Briefcase size={20} />
              Post a New Job
            </Link>

            <div className={styles.sectionHeader}>
              <h2>Your Active Jobs</h2>
            </div>
            
            <div className={styles.jobList}>
              {MOCK_JOBS.map(job => (
                <div key={job.id} className={styles.clientJobCard}>
                  <div>
                    <h3>{job.title}</h3>
                    <p className={styles.timestamp}>Posted on {new Date(job.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Link href={`/jobs/${job.id}/applications`} className={styles.secondaryBtn}>
                    View Proposals
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        // FREELANCER DASHBOARD
        <div className={styles.freelancerLayout}>
          
          {/* Nested Sidebar Filter */}
          <aside className={styles.sidebar}>
            <div className={styles.sidebarHeader}>
              <Filter size={20} color="var(--primary-color)" />
              <h2>Find Work</h2>
            </div>
            
            <div className={styles.filterSection}>
              <h3>Categories</h3>
              <div className={styles.categoryList}>
                {MOCK_CATEGORIES.map(cat => (
                  <div key={cat.id} className={styles.filterGroup}>
                    <label className={styles.checkboxLabel}>
                      <input 
                        type="checkbox" 
                        checked={selectedCategory === cat.id}
                        onChange={() => toggleCategory(cat.id)}
                        className={styles.checkbox}
                      />
                      {cat.name}
                    </label>

                    {/* Nested Skills */}
                    {selectedCategory === cat.id && (
                      <div className={styles.nestedSkills}>
                        {MOCK_SKILLS[cat.id]?.map(skill => (
                          <label key={skill.id} className={styles.checkboxLabel}>
                            <input 
                              type="checkbox"
                              checked={selectedSkills.includes(skill.id)}
                              onChange={() => toggleSkill(skill.id)}
                              className={styles.checkbox}
                            />
                            {skill.name}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Job Feed */}
          <main className={styles.feed}>
            <div className={styles.feedHeader}>
              <h2>Matching Jobs ({filteredJobs.length})</h2>
            </div>

            <div className={styles.jobFeedList}>
              {filteredJobs.length === 0 ? (
                <div className={styles.emptyState}>No jobs found matching your filters.</div>
              ) : (
                filteredJobs.map(job => (
                  <div key={job.id} className={styles.jobCard}>
                    <div className={styles.jobCardHeader}>
                      <Link href={`/jobs/${job.id}`} className={styles.jobTitleLink}>
                        <h3>{job.title}</h3>
                      </Link>
                      <div className={styles.clientRating}>
                        <Star size={16} fill="var(--primary-color)" color="var(--primary-color)" />
                        <span>{job.clientRating.toFixed(1)} Rating</span>
                      </div>
                    </div>
                    
                    <p className={styles.jobSnippet}>
                      {job.description.length > 200 ? job.description.substring(0, 200) + "..." : job.description}
                    </p>
                    
                    <div className={styles.badges}>
                      {job.skills.map(skill => (
                        <span key={skill} className={styles.badge}>{skill}</span>
                      ))}
                    </div>

                    <div className={styles.jobFooter}>
                      <div className={styles.budget}>
                        <DollarSign size={18} color="var(--success-color)" />
                        <span>{job.budget.toLocaleString()} Fixed Price</span>
                      </div>
                      <span className={styles.timestamp}>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
