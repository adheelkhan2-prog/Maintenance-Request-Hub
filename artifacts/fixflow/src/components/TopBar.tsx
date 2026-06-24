import { useAuth } from "@/context/AuthContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, LayoutGrid } from "lucide-react";

export function TopBar() {
  const { userProfile, logout } = useAuth();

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
        )}
      </div>
    </header>
  );
}
