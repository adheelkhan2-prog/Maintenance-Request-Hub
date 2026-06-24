import { useAuth } from "@/context/AuthContext";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  ListTodo, 
  Users, 
  BarChart3, 
  Settings, 
  Briefcase,
  PlusCircle,
  Inbox,
  type LucideIcon
} from "lucide-react";
import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase/config";

export function Sidebar() {
  const { userProfile } = useAuth();
  const [location] = useLocation();
  const [openCount, setOpenCount] = useState(0);
  const [activeJobsCount, setActiveJobsCount] = useState(0);

  useEffect(() => {
    if (!userProfile) return;

    let unsub: (() => void) | undefined;
    if (userProfile.role === "admin") {
      const q = query(collection(db, "requests"), where("status", "in", ["Open", "Urgent"]));
      unsub = onSnapshot(q, (snap) => setOpenCount(snap.size));
    } else if (userProfile.role === "technician") {
      const q = query(
        collection(db, "requests"),
        where("assignedTo", "==", userProfile.uid),
        where("status", "in", ["Open", "In Progress", "Urgent"])
      );
      unsub = onSnapshot(q, (snap) => setActiveJobsCount(snap.size));
    }
    return () => unsub?.();
  }, [userProfile]);

  if (!userProfile) return null;

  type NavLink = { href: string; label: string; icon: LucideIcon; badge?: number };
  const links: Record<string, NavLink[]> = {
    admin: [
      { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/requests", label: "All Requests", icon: ListTodo, badge: openCount },
      { href: "/admin/team", label: "Team", icon: Users },
      { href: "/admin/reports", label: "Reports", icon: BarChart3 },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
    technician: [
      { href: "/technician/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/technician/jobs", label: "My Jobs", icon: Briefcase, badge: activeJobsCount },
      { href: "/technician/settings", label: "Settings", icon: Settings },
    ],
    tenant: [
      { href: "/tenant/requests", label: "My Requests", icon: Inbox },
      { href: "/tenant/submit", label: "Submit New Request", icon: PlusCircle },
      { href: "/tenant/settings", label: "Settings", icon: Settings },
    ],
  };

  const navLinks = links[userProfile.role] || [];

  return (
    <aside className="w-64 flex-shrink-0 border-r bg-white h-[calc(100vh-4rem)] sticky top-16">
      <nav className="flex flex-col gap-1 p-4">
        {navLinks.map((link) => {
          const isActive = location === link.href || location.startsWith(link.href + "/");
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                data-testid={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="flex items-center gap-3">
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </div>
                {link.badge !== undefined && link.badge > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-bold">
                    {link.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
