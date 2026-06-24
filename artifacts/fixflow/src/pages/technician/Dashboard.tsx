import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, orderBy, limit } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/context/AuthContext";
import { MetricCard } from "@/components/MetricCard";
import { StatusPill, PriorityDot } from "@/components/StatusPill";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Briefcase, CheckCircle2, Clock } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { RequestModal } from "@/components/RequestModal";

export default function TechnicianDashboard() {
  const { userProfile } = useAuth();
  const [metrics, setMetrics] = useState({ active: 0, completed: 0 });
  const [recentJobs, setRecentJobs] = useState<any[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);

  useEffect(() => {
    if (!userProfile) return;

    const qMetrics = query(collection(db, "requests"), where("assignedTo", "==", userProfile.uid));
    const unsubMetrics = onSnapshot(qMetrics, (snap) => {
      let active = 0, completed = 0;
      snap.forEach(doc => {
        const status = doc.data().status;
        if (["Open", "In Progress", "Urgent"].includes(status)) active++;
        if (status === "Resolved") completed++;
      });
      setMetrics({ active, completed });
    });

    const qRecent = query(
      collection(db, "requests"), 
      where("assignedTo", "==", userProfile.uid),
      orderBy("updatedAt", "desc"),
      limit(3)
    );
    const unsubRecent = onSnapshot(qRecent, (snap) => {
      setRecentJobs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubMetrics();
      unsubRecent();
    };
  }, [userProfile]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {userProfile?.name}</h1>
        <p className="text-muted-foreground mt-1">Here is your task overview for today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard 
          title="Active Jobs" 
          value={metrics.active} 
          icon={<Briefcase className="h-4 w-4 text-blue-500" />}
        />
        <MetricCard 
          title="Completed This Month" 
          value={metrics.completed} 
          icon={<CheckCircle2 className="h-4 w-4 text-green-500" />}
        />
        <MetricCard 
          title="Avg Completion Time" 
          value="4.2 hrs" 
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Job Activity</CardTitle>
              <CardDescription>Your latest assigned and updated jobs.</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/technician/jobs">View All Jobs</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentJobs.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">No jobs assigned yet.</div>
            ) : (
              recentJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => setSelectedRequest(job.id)}>
                  <div>
                    <h4 className="font-semibold">{job.title}</h4>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <PriorityDot priority={job.priority} />
                      <span>•</span>
                      <span>Unit {job.unit}</span>
                      <span>•</span>
                      <span>{job.tenantName}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusPill status={job.status} />
                    <Button variant="ghost" size="icon">
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              ))
            )}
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
