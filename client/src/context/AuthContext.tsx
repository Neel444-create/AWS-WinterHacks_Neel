import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { User } from "../types";
import {
  getProfile,
  login,
  signup,
  setAuthToken,
} from "../services/api";

interface AuthContextType {
  user: User | null;
  profile: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role: "volunteer" | "vulnerable";
    latitude?: number;
    longitude?: number;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    const currentProfile = await getProfile();
    setProfile(currentProfile);
    setUser(currentProfile);
  };

  const signIn = async (email: string, password: string) => {
    const result = await login(email, password);

    if (!result.idToken) {
      throw new Error("Authentication did not return an ID token.");
    }

    setAuthToken(result.idToken);

    try {
      await refreshProfile();
    } catch (error) {
      setAuthToken(null);
      throw error;
    }
  };

  const signUp = async (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role: "volunteer" | "vulnerable";
    latitude?: number;
    longitude?: number;
  }) => {
    await signup(data);
    await signIn(data.email, data.password);
  };

  const signOut = async () => {
    setAuthToken(null);
    setUser(null);
    setProfile(null);
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        if (localStorage.getItem("winterwarden.idToken")) {
          await refreshProfile();
        }
      } catch {
        setAuthToken(null);
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    void initialize();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signIn,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};