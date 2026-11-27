import { createContext } from "react";

export type AuthContextType = {
  isLoggedIn: boolean;
  setIsLoggedIn: (value: boolean) => void;
  authLoading: boolean;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
