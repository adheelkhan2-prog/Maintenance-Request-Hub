import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { 
  User, 
  onAuthStateChanged, 
  signOut 
} from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/firebase/config";

export type UserRole = "admin" | "technician" | "tenant";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  unit?: string;
  specialization?: string;
  createdAt: any;
}

export type ProfileErrorCode = "unavailable" | "not-found" | null;

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  profileErrorCode: ProfileErrorCode;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileErrorCode, setProfileErrorCode] = useState<ProfileErrorCode>(null);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setCurrentUser(user);
      setProfileErrorCode(null);

      if (user) {
        const docRef = doc(db, "users", user.uid);
        unsubProfile = onSnapshot(
          docRef,
          (snap) => {
            if (snap.exists()) {
              setUserProfile({ uid: user.uid, ...snap.data() } as UserProfile);
              setProfileErrorCode(null);
            } else {
              setUserProfile(null);
              setProfileErrorCode("not-found");
            }
            setLoading(false);
          },
          (error) => {
            console.error("Error fetching user profile:", error);
            setUserProfile(null);
            setProfileErrorCode("unavailable");
            setLoading(false);
          }
        );
      } else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, userProfile, loading, profileErrorCode, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
