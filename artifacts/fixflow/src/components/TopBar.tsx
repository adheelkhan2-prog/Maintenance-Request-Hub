import { useAuth } from "@/context/AuthContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, LayoutGrid, Sun, Moon, Bell, Search } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { SearchCommand } from "./SearchCommand";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { db } from "@/firebase/config";
import { formatDistanceToNow } from "date-fns";
import { RequestModal } from "./RequestModal";

export function TopBar() {
  const { userProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userProfile) return;
    let q = collection(db, "requests");
    if (userProfile.role === "technician") {
      q = query(q, where("assignedTo", "==", userProfile.uid)) as any;
    } else if (userProfile.role === "tenant") {
      q = query(q, where("tenantId", "==", userProfile.uid)) as any;
    }

    const unsub = onSnapshot(q, (snap) => {
      const seen = JSON.parse(localStorage.getItem("fixflow_seen_notifs") || "[]");
      const notifs: any[] = [];
      let unread = 0;
      snap.forEach(doc => {
        const data = doc.data();
        if (data.updatedAt) {
          notifs.push({ id: doc.id, ...data });
        }
      });
      notifs.sort((a, b) => b.updatedAt.toMillis() - a.updatedAt.toMillis());
      const recent = notifs.slice(0, 8);
      recent.forEach(n => {
        if (!seen.includes(`${n.id}-${n.status}`)) unread++;
      });
      setNotifications(recent);
      setUnreadCount(unread);
    });

    return () => unsub();
  }, [userProfile]);

  const markAllRead = () => {
    const seen = notifications.map(n => `${n.id}-${n.status}`);
    localStorage.setItem("fixflow_seen_notifs", JSON.stringify(seen));
    setUnreadCount(0);
  };

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded bg-primary text-primary-foreground shadow-sm">
          <LayoutGrid className="h-5 w-5" />
        </div>
        <div className="flex flex-col justify-center">
          <span className="text-xl font-bold leading-none tracking-tight text-foreground">FixFlow</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5">Command Center</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {userProfile && (
          <>
            <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="hidden sm:flex">
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between p-4 border-b">
                  <h4 className="font-semibold">Notifications</h4>
                  {unreadCount > 0 && (
                    <Button variant="ghost" size="sm" className="h-auto text-xs px-2 py-1" onClick={markAllRead}>
                      Mark all read
                    </Button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">No recent notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div key={`${n.id}-${n.status}`} className="p-4 border-b last:border-0 hover:bg-muted/50 cursor-pointer" onClick={() => setSelectedRequest(n.id)}>
                        <p className="text-sm font-medium leading-none mb-1">{n.title}</p>
                        <p className="text-xs text-muted-foreground">Status changed to <span className="font-semibold text-foreground">{n.status}</span></p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {n.updatedAt?.toDate ? formatDistanceToNow(n.updatedAt.toDate(), { addSuffix: true }) : ""}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </PopoverContent>
            </Popover>
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full" data-testid="button-user-menu">
                <Avatar className="h-10 w-10 border-2 border-primary/20 hover:border-primary transition-colors">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {getInitials(userProfile.name)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 font-sans">
              <div className="flex items-center justify-start gap-2 p-3">
                <div className="flex flex-col space-y-1">
                  <p className="font-semibold text-sm leading-none">{userProfile.name}</p>
                  <p className="text-xs text-muted-foreground">{userProfile.email}</p>
                  <span className="inline-flex items-center w-fit px-2 py-0.5 mt-2 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary">
                    {userProfile.role}
                  </span>
                </div>
              </div>
              <DropdownMenuItem onClick={logout} className="text-destructive focus:bg-destructive/10 cursor-pointer font-medium p-3" data-testid="button-logout">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </>
        )}
      </div>
      <SearchCommand open={searchOpen} setOpen={setSearchOpen} onSelectRequest={setSelectedRequest} />
      <RequestModal 
        requestId={selectedRequest} 
        open={!!selectedRequest} 
        onOpenChange={(open) => !open && setSelectedRequest(null)} 
      />
    </header>
  );
}
