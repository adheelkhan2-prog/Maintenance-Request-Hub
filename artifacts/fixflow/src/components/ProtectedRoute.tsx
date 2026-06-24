import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Spinner } from "@/components/ui/spinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<"admin" | "technician" | "tenant">;
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { currentUser, userProfile, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading) {
      if (!currentUser) {
        setLocation("/login");
      } else if (userProfile && allowedRoles && !allowedRoles.includes(userProfile.role)) {
        // Redirect to their respective dashboard if they try to access an unauthorized route
        switch (userProfile.role) {
          case "admin":
            setLocation("/admin/dashboard");
            break;
          case "technician":
            setLocation("/technician/dashboard");
            break;
          case "tenant":
            setLocation("/tenant/requests");
            break;
          default:
            setLocation("/login");
        }
      }
    }
  }, [currentUser, userProfile, loading, allowedRoles, setLocation]);

  // Show spinner while auth or profile is still resolving
  if (loading || !currentUser || !userProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  // Wrong role — redirect is handled by useEffect above, show spinner meanwhile
  if (allowedRoles && !allowedRoles.includes(userProfile.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
