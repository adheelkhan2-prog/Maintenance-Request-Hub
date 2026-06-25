import { useState, useEffect } from "react";
import { CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { Wrench, User, FileText } from "lucide-react";

export function SearchCommand({ open, setOpen, onSelectRequest }: { open: boolean, setOpen: (open: boolean) => void, onSelectRequest: (id: string) => void }) {
  const { userProfile } = useAuth();
  const [, setLocation] = useLocation();
  const [requests, setRequests] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (requests.length > 0 || team.length > 0) return; // Already loaded

    const loadData = async () => {
      setLoading(true);
      try {
        const reqSnap = await getDocs(collection(db, "requests"));
        const reqs = reqSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
        if (userProfile?.role === "tenant") {
          setRequests(reqs.filter(r => r.tenantId === userProfile.uid));
        } else if (userProfile?.role === "technician") {
          setRequests(reqs.filter(r => r.assignedTo === userProfile.uid || r.status === "Open"));
        } else {
          setRequests(reqs);
        }

        if (userProfile?.role === "admin") {
          const userSnap = await getDocs(collection(db, "users"));
          setTeam(userSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })).filter((u: any) => u.role === "technician"));
        }
      } catch (e) {
        console.error("Search fetch error", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [open, userProfile]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [setOpen]);

  const handleSelectRequest = (id: string) => {
    setOpen(false);
    onSelectRequest(id);
  };

  const handleSelectTeam = () => {
    setOpen(false);
    setLocation("/admin/team");
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>{loading ? "Loading..." : "No results found."}</CommandEmpty>
        {requests.length > 0 && (
          <CommandGroup heading="Requests">
            {requests.map(req => (
              <CommandItem key={req.id} value={`${req.title} ${req.unit} ${req.tenantName} ${req.category}`} onSelect={() => handleSelectRequest(req.id)}>
                <FileText className="mr-2 h-4 w-4" />
                <span>{req.title}</span>
                <span className="ml-2 text-xs text-muted-foreground">Unit {req.unit} • {req.tenantName}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {team.length > 0 && (
          <CommandGroup heading="Team">
            {team.map(member => (
              <CommandItem key={member.id} value={member.name} onSelect={handleSelectTeam}>
                <Wrench className="mr-2 h-4 w-4" />
                <span>{member.name}</span>
                <span className="ml-2 text-xs text-muted-foreground">{member.specialization}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
