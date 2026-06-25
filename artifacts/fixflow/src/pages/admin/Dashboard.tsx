import { useEffect, useState } from "react";
import { collection, query, onSnapshot, orderBy, limit, where } from "firebase/firestore";
import { db } from "@/firebase/config";
import { MetricCard } from "@/components/MetricCard";
import { StatusPill, PriorityDot } from "@/components/StatusPill";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AlertCircle, CheckCircle2, Clock, Wrench, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { RequestModal } from "@/components/RequestModal";
import { isOverdue } from "@/lib/isOverdue";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({ open: 0, inProgress: 0, resolved: 0, overdue: 0 });
  const [recentRequests, setRecentRequests] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);

  useEffect(() => {
    // Listen to metrics
    const qMetrics = query(collection(db, "requests"));
    const unsubMetrics = onSnapshot(qMetrics, (snap) => {
      let open = 0, inProgress = 0, resolved = 0, overdue = 0;
      snap.forEach(doc => {
        const data = doc.data();
        const status = data.status;
        if (status === "Open" || status === "Urgent") open++;
        if (status === "In Progress") inProgress++;
        if (status === "Resolved") resolved++;
        if (status !== "Resolved" && isOverdue(data.createdAt)) overdue++;
      });
      setMetrics({ open, inProgress, resolved, overdue });
    });

    // Listen to recent requests
    const qRecent = query(collection(db, "requests"), orderBy("createdAt", "desc"), limit(5));
    const unsubRecent = onSnapshot(qRecent, (snap) => {
      setRecentRequests(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Listen to team
    const qTeam = query(collection(db, "users"), where("role", "==", "technician"), limit(4));
    const unsubTeam = onSnapshot(qTeam, (snap) => {
      setTeam(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubMetrics();
      unsubRecent();
      unsubTeam();
    };
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of maintenance operations.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard 
          title="Open Requests" 
          value={metrics.open} 
          icon={<AlertCircle className="h-4 w-4 text-amber-500" />}
        />
        <MetricCard 
          title="In Progress" 
          value={metrics.inProgress} 
          icon={<Wrench className="h-4 w-4 text-blue-500" />}
        />
        <MetricCard 
          title="Resolved" 
          value={metrics.resolved} 
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />}
        />
        <MetricCard 
          title="Overdue" 
          value={metrics.overdue} 
          icon={<Clock className="h-4 w-4 text-red-500" />}
          description=">48 hrs unresolved"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Requests</CardTitle>
              <CardDescription>Latest maintenance tickets submitted.</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/requests">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Issue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      No recent requests
                    </TableCell>
                  </TableRow>
                ) : (
                  recentRequests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell>
                        <div className="font-medium text-sm flex items-center gap-2">
                          {req.title}
                          {req.status !== "Resolved" && isOverdue(req.createdAt) && (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-500 text-[10px] px-1.5 py-0">Overdue</Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                          <PriorityDot priority={req.priority} />
                          <span>•</span>
                          <span>Unit {req.unit}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusPill status={req.status} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {req.createdAt?.toDate ? format(req.createdAt.toDate(), "MMM d") : ""}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedRequest(req.id)}>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Availability</CardTitle>
            <CardDescription>Active technicians</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {team.map((member) => (
                <div key={member.id} className="flex items-center gap-4">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {member.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{member.name}</p>
                    <p className="text-xs text-muted-foreground">{member.specialization || "General"}</p>
                  </div>
                </div>
              ))}
              {team.length === 0 && (
                <div className="text-sm text-muted-foreground text-center py-4">No team members</div>
              )}
            </div>
            <Button variant="outline" className="w-full mt-6" asChild>
              <Link href="/admin/team">Manage Team</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <RequestModal 
        requestId={selectedRequest} 
        open={!!selectedRequest} 
        onOpenChange={(open) => !open && setSelectedRequest(null)} 
      />
    </div>
  );
}
