"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { createClient } from "@/utils/supabase/client";
import { Session } from "@supabase/supabase-js";

type Role = "Client" | "Freelancer";

interface RoleContextType {
  session: Session | null;
  role: Role;
  isLoading: boolean;
  toggleRole: () => void;
  signOut: () => Promise<void>;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<Role>("Client");
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    // Fetch initial session
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      
      if (session?.user) {
        // Fetch active role from database
        const { data, error } = await supabase
          .from("users")
          .select("active_role")
          .eq("id", session.user.id)
          .single();
          
        if (!error && data) {
          setRole(data.active_role === "freelancer" ? "Freelancer" : "Client");
        }
      }
      setIsLoading(false);
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      if (newSession?.user) {
        const { data } = await supabase
          .from("users")
          .select("active_role")
          .eq("id", newSession.user.id)
          .single();
        if (data) {
          setRole(data.active_role === "freelancer" ? "Freelancer" : "Client");
        }
      } else {
        setRole("Client"); // default
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  // For testing/mocking during development, we still allow manual toggle,
  // but in production this should ideally update the database as well.
  const toggleRole = async () => {
    const newRole = role === "Client" ? "Freelancer" : "Client";
    setRole(newRole);
    
    // If logged in, persist to DB
    if (session?.user) {
      await supabase
        .from("users")
        .update({ active_role: newRole.toLowerCase() })
        .eq("id", session.user.id);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <RoleContext.Provider value={{ session, role, isLoading, toggleRole, signOut }}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = (): RoleContextType => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
};
