import React from "react";
import Link from "next/link";
import { Shield, Users, Activity, FileText, Database, ArrowLeft } from "lucide-react";
import styles from "./AdminLayout.module.css";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.adminContainer}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Shield size={24} className={styles.brandIcon} />
          <h2>Command Center</h2>
        </div>

        <nav className={styles.navMenu}>
          <Link href="/admin" className={styles.navLink}>
            <Activity size={18} />
            Dashboard
          </Link>
          <Link href="/admin/verification" className={styles.navLink}>
            <Users size={18} />
            Identity Queue
          </Link>
          <Link href="/admin/moderation" className={styles.navLink}>
            <FileText size={18} />
            Moderation Desk
          </Link>
          <div className={styles.navDivider}></div>
          <span className={styles.sectionLabel}>Super Admin</span>
          <Link href="/admin/super" className={styles.navLink}>
            <Database size={18} />
            Infrastructure
          </Link>
        </nav>

        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.exitLink}>
            <ArrowLeft size={16} />
            Exit to App
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
