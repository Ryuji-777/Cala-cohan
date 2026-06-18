"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRole } from "@/contexts/RoleContext";
import { Menu, X, UserCircle, ChevronDown } from "lucide-react";
import NotificationBell from "./NotificationBell";
import styles from "./Navbar.module.css";

const Navbar = () => {
  const { session, role, toggleRole, signOut, isLoading } = useRole();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const clientLinks = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Talent", href: "/talent" },
    { name: "Post a Job", href: "/post-job" },
    { name: "Contracts", href: "/contracts" },
    { name: "Messages", href: "/messages" },
  ];

  const freelancerLinks = [
    { name: "Find Work", href: "/dashboard" },
    { name: "My Proposals", href: "/proposals" },
    { name: "Contracts", href: "/contracts" },
    { name: "Messages", href: "/messages" },
  ];

  const links = role === "Client" ? clientLinks : freelancerLinks;

  return (
    <nav className={styles.navbar}>
      <div className={styles.navContainer}>
        <div className={styles.navLeft}>
          <Link href="/" className={styles.logo}>
            Cala
          </Link>
          
          {session && (
            <div className={styles.desktopLinks}>
              {links.map((link) => (
                <Link key={link.name} href={link.href} className={styles.navLink}>
                  {link.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className={styles.navRight}>
          {!isLoading && !session ? (
            <div className={styles.desktopLinks} style={{ gap: "1rem" }}>
              <Link href="/login" className={styles.navLink}>Log In</Link>
              <Link href="/signup" style={{ background: "var(--primary-color)", color: "#fff", padding: "0.5rem 1rem", borderRadius: "6px", textDecoration: "none", fontWeight: 600 }}>Sign Up</Link>
            </div>
          ) : session ? (
            <>
              <NotificationBell />
              <div className={styles.profileContainer}>
                <button
                  className={styles.profileButton}
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                >
                  <UserCircle size={28} />
                  <ChevronDown size={16} />
                </button>
                
                {isProfileDropdownOpen && (
                  <div className={styles.profileDropdown}>
                    <div className={styles.dropdownHeader}>
                      <p className={styles.dropdownRole}>Active Role: <strong>{role}</strong></p>
                    </div>
                    <div className={styles.dropdownBody}>
                      <button className={styles.toggleButton} onClick={toggleRole}>
                        Switch to {role === "Client" ? "Freelancer" : "Client"}
                      </button>
                      <button className={styles.toggleButton} style={{ color: "#EF4444", marginTop: "0.5rem" }} onClick={signOut}>
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : null}
          
          <button
            className={styles.mobileMenuButton}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className={styles.mobileMenu}>
          {!session ? (
            <>
              <Link href="/login" className={styles.mobileNavLink} onClick={() => setIsMobileMenuOpen(false)}>Log In</Link>
              <Link href="/signup" className={styles.mobileNavLink} onClick={() => setIsMobileMenuOpen(false)}>Sign Up</Link>
            </>
          ) : (
            <>
              {links.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={styles.mobileNavLink}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <div className={styles.mobileRoleToggle}>
                <p>Active Role: {role}</p>
                <button
                  className={styles.toggleButton}
                  onClick={() => {
                    toggleRole();
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Switch Role
                </button>
                <button
                  className={styles.toggleButton}
                  style={{ color: "#EF4444", marginTop: "0.5rem" }}
                  onClick={() => {
                    signOut();
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
