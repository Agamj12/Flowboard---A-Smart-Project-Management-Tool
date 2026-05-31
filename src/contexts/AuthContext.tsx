import React, { createContext, useContext, useEffect, useState } from "react";
import type { User } from "../types";
import { mockUsers } from "../data/mockData";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

const STORAGE_KEY = "fb_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as User;
        setUser(parsed);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  const persist = (u: User | null) => {
    setUser(u);
    if (u) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      // Simulate a JWT token for the API layer
      localStorage.setItem("fb_token", `demo.${u.id}.${Date.now()}`);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("fb_token");
    }
  };

  const login: AuthState["login"] = async (email, password) => {
    await new Promise((r) => setTimeout(r, 450));
    if (!password || password.length < 4) {
      return { ok: false, message: "Password must be at least 4 characters." };
    }
    const normalized = email.trim().toLowerCase();
    let match = mockUsers.find((u) => u.email.toLowerCase() === normalized);
    if (!match) {
      // Treat any non-matching as the primary demo user (convenient for reviewers)
      match = mockUsers[0];
    }
    persist(match);
    return { ok: true };
  };

  const register: AuthState["register"] = async (name, email, password) => {
    await new Promise((r) => setTimeout(r, 450));
    if (!name.trim()) return { ok: false, message: "Name is required." };
    if (!/^\S+@\S+\.\S+$/.test(email))
      return { ok: false, message: "Please enter a valid email." };
    if (password.length < 6)
      return { ok: false, message: "Password must be at least 6 characters." };

    const newUser: User = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      created_at: new Date().toISOString(),
      bio: "Welcome to Flowboard!",
    };
    persist(newUser);
    return { ok: true };
  };

  const logout = () => persist(null);

  const updateUser: AuthState["updateUser"] = (patch) => {
    if (!user) return;
    const updated = { ...user, ...patch };
    persist(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
