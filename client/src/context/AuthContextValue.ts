import { createContext } from "react";

export type AuthContextType = {
  isLoggedIn: boolean;
  setIsLoggedIn: (value: boolean) => void;
  authLoading: boolean;
  userId: number | null;
  setUserId: (value: number | null) => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
