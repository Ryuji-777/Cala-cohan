"use client";

import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import styles from "./NotificationBell.module.css";

interface Notification {
  id: string;
  message: string;
  read_status: boolean;
  created_at: string;
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    // 1. Initial Fetch
    const fetchNotifications = async () => {
      // Assuming we had a logged in user, we'd filter by user_id
      // We will just fetch the latest for demonstration
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);
      
      if (data) {
        setNotifications(data);
      }
    };

    fetchNotifications();

    // 2. Real-time Subscription
    const channel = supabase
      .channel("public:notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
        },
        (payload) => {
          const newNotif = payload.new as Notification;
          setNotifications((prev) => [newNotif, ...prev]);
          
          // Show temporary toast
          setToastMessage(newNotif.message);
          setTimeout(() => setToastMessage(null), 5000);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notifications",
        },
        (payload) => {
          const updated = payload.new as Notification;
          setNotifications((prev) => 
            prev.map(n => n.id === updated.id ? updated : n)
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const unreadCount = notifications.filter(n => !n.read_status).length;

  const markAsRead = async (id: string) => {
    // Optimistic UI update
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_status: true } : n));
    // Backend update
    await supabase.from("notifications").update({ read_status: true }).eq("id", id);
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read_status: true })));
    // Real implementation would pass a user ID. We'll skip the massive UPDATE query here
    // to prevent crashing without a user session context.
  };

  return (
    <div className={styles.bellContainer}>
      <button 
        className={styles.bellButton} 
        onClick={() => setShowDropdown(!showDropdown)}
        aria-label="Notifications"
      >
        <Bell size={20} color="var(--text-primary)" />
        {unreadCount > 0 && (
          <span className={styles.badge}>{unreadCount}</span>
        )}
      </button>

      {/* Dropdown Panel */}
      {showDropdown && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button className={styles.markAllBtn} onClick={markAllAsRead}>
                Mark all read
              </button>
            )}
          </div>

          <div className={styles.list}>
            {notifications.length === 0 ? (
              <div className={styles.empty}>No notifications yet.</div>
            ) : (
              notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  className={`${styles.item} ${!notif.read_status ? styles.unread : ""}`}
                  onClick={() => markAsRead(notif.id)}
                >
                  <p className={styles.message}>{notif.message}</p>
                  <span className={styles.time}>
                    {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Floating Toast Alert */}
      {toastMessage && (
        <div className={styles.toast}>
          <Bell size={16} />
          {toastMessage}
        </div>
      )}
    </div>
  );
}
