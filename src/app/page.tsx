import React from "react";
import Link from "next/link";
import { Shield, Zap, Globe } from "lucide-react";
import styles from "./Landing.module.css";

export default function LandingPage() {
  return (
    <div className={styles.landingContainer}>
      <header className={styles.hero}>
        <h1 className={styles.title}>The Future of Work is Here</h1>
        <p className={styles.subtitle}>
          Connect with top-tier freelancers or find your next great opportunity. Cala is the fastest, most secure way to build your team and grow your career.
        </p>
        <div className={styles.actionButtons}>
          <Link href="/signup" className={styles.primaryBtn}>
            Get Started Free
          </Link>
          <Link href="/login" className={styles.secondaryBtn}>
            Log In
          </Link>
        </div>
      </header>

      <section className={styles.features}>
        <div className={styles.featuresGrid}>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <Globe size={32} />
            </div>
            <h3>Global Talent Pool</h3>
            <p>Access a curated network of professionals from around the world. Filter by skills, category, and budget instantly.</p>
          </div>
          
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <Shield size={32} />
            </div>
            <h3>Secure Escrow</h3>
            <p>Your funds are protected. Our internal wallet system ensures you only pay for approved, completed work.</p>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <Zap size={32} />
            </div>
            <h3>Real-Time Collaboration</h3>
            <p>Chat, share files, and manage your contracts in real-time with our lightning-fast native messaging platform.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
