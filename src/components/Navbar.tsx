"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRole } from "@/contexts/RoleContext";
import { Menu, X, UserCircle, ChevronDown } from "lucide-react";
import NotificationBell from "./NotificationBell";
import styles from "./Navbar.module.css";

const Navbar = () => {
  const { role, toggleRole } = useRole();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const clientLinks = [
    { name: "Dashboard", href: "/" },
    { name: "Post a Job", href: "/post-job" },
    { name: "Talent", href: "/talent" },
    { name: "Contracts", href: "/contracts" },
    { name: "Messages", href: "/messages" },
  ];

  const freelancerLinks = [
    { name: "Find Work", href: "/" },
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
          <div className={styles.desktopLinks}>
            {links.map((link) => (
              <Link key={link.name} href={link.href} className={styles.navLink}>
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        <div className={styles.navRight}>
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
                </div>
              </div>
            )}
          </div>
          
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
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
