import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase/config";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Wrench, UserPlus } from "lucide-react";

export default function Team() {
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "technician"));
    const unsub = onSnapshot(q, (snap) => {
      setTechnicians(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Maintenance Team</h1>
          <p className="text-muted-foreground mt-1">Manage technicians and staff.</p>
        </div>
        <Button>
          <UserPlus className="h-4 w-4 mr-2" /> Add Member
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-3 py-12 text-center text-muted-foreground">Loading team...</div>
        ) : technicians.length === 0 ? (
          <div className="col-span-3 py-12 text-center text-muted-foreground bg-white border rounded-xl">
            No technicians registered yet.
          </div>
        ) : (
          technicians.map(tech => (
            <Card key={tech.id} className="overflow-hidden">
              <CardHeader className="bg-muted/30 pb-4 border-b">
                <div className="flex justify-between items-start">
                  <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                      {tech.name?.charAt(0).toUpperCase() || "T"}
                    </AvatarFallback>
                  </Avatar>
                  <Badge variant="secondary" className="font-normal flex items-center gap-1">
                    <Wrench className="h-3 w-3" />
                    {tech.specialization || "General"}
                  </Badge>
                </div>
                <div className="mt-4">
                  <h3 className="font-semibold text-lg">{tech.name}</h3>
                  <p className="text-sm text-muted-foreground">Technician</p>
                </div>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${tech.email}`} className="text-primary hover:underline">{tech.email}</a>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>Not provided</span>
                </div>
                <div className="pt-4 flex gap-2">
                  <Button variant="outline" className="w-full text-xs" size="sm">View Jobs</Button>
                  <Button variant="outline" className="w-full text-xs" size="sm">Edit Profile</Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
