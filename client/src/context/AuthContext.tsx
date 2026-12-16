import { API_URL } from "../config/api";
import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "./AuthContextValue";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });

        setIsLoggedIn(response.ok);
        if (response.ok) {
          const data = await response.json();
          setUserId(data.userId);
        } else {
          setUserId(null);
        }
      } catch {
        setIsLoggedIn(false);
        setUserId(null);
      } finally {
        setAuthLoading(false);
      }
    };

    checkSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{ isLoggedIn, setIsLoggedIn, authLoading, userId, setUserId }}
    >
      {children}
    </AuthContext.Provider>
  );
}
