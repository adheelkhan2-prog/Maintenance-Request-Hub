import { useAuth } from "@/context/AuthContext";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  ListTodo, 
  Users, 
  BarChart3, 
  Settings, 
  Briefcase,
  PlusCircle,
  Inbox,
  CalendarDays,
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
      { href: "/technician/calendar", label: "Calendar", icon: CalendarDays },
      { href: "/technician/settings", label: "Settings", icon: Settings },
    ],
    tenant: [
      { href: "/tenant/requests", label: "My Requests", icon: Inbox },
      { href: "/tenant/submit", label: "Submit Request", icon: PlusCircle },
      { href: "/tenant/settings", label: "Settings", icon: Settings },
    ],
  };

  const navLinks = links[userProfile.role] || [];

  return (
    <aside className="w-64 flex-shrink-0 border-r border-sidebar-border bg-sidebar h-[calc(100vh-4rem)] sticky top-16 text-sidebar-foreground">
      <nav className="flex flex-col gap-2 p-4 mt-2">
        <div className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-2 px-3">
          {userProfile.role} Portal
        </div>
        {navLinks.map((link) => {
          const isActive = location === link.href || location.startsWith(link.href + "/");
          return (
            <Link key={link.href} href={link.href}>
              <div
                className="relative group flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer"
                data-testid={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-sidebar-accent rounded-md border-l-4 border-primary"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
                {!isActive && (
                  <div className="absolute inset-0 bg-sidebar-accent/50 opacity-0 group-hover:opacity-100 rounded-md transition-opacity" />
                )}
                
                <div className={cn("relative z-10 flex items-center gap-3", isActive ? "text-primary" : "text-sidebar-foreground/80 group-hover:text-sidebar-foreground")}>
                  <link.icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground")} />
                  {link.label}
                </div>
                
                {link.badge !== undefined && link.badge > 0 && (
                  <span className="relative z-10 flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-bold shadow-sm">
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
