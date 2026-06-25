import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, Timestamp, arrayUnion } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { StatusPill, PriorityDot } from "@/components/StatusPill";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { RequestModal } from "@/components/RequestModal";
import { CheckCircle, Clock } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";

export default function MyJobs() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userProfile) return;
    const q = query(
      collection(db, "requests"),
      where("assignedTo", "==", userProfile.uid),
      orderBy("updatedAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setJobs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [userProfile]);

  const handleMarkResolved = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await updateDoc(doc(db, "requests", jobId), {
        status: "Resolved",
        resolvedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
      toast({ title: "Job marked as resolved" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const activeJobs = jobs.filter(j => ["Open", "In Progress", "Urgent"].includes(j.status));
  const completedJobs = jobs.filter(j => j.status === "Resolved");

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Jobs</h1>
        <p className="text-muted-foreground mt-1">Manage your assigned maintenance tasks.</p>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="active">Active ({activeJobs.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedJobs.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="active" className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Loading jobs...</div>
          ) : activeJobs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground bg-white border rounded-xl">No active jobs.</div>
          ) : (
            activeJobs.map(job => (
              <JobCard key={job.id} job={job} onClick={() => setSelectedRequest(job.id)} onMarkResolved={handleMarkResolved} />
            ))
          )}
        </TabsContent>
        
        <TabsContent value="completed" className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Loading jobs...</div>
          ) : completedJobs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground bg-white border rounded-xl">No completed jobs yet.</div>
          ) : (
            completedJobs.map(job => (
              <JobCard key={job.id} job={job} onClick={() => setSelectedRequest(job.id)} />
            ))
          )}
        </TabsContent>
      </Tabs>

      <RequestModal 
        requestId={selectedRequest} 
        open={!!selectedRequest} 
        onOpenChange={(open) => !open && setSelectedRequest(null)} 
      />
    </div>
  );
}

function JobCard({ job, onClick, onMarkResolved }: { job: any, onClick: () => void, onMarkResolved?: (id: string, e: React.MouseEvent) => void }) {
  return (
    <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={onClick}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{job.title}</CardTitle>
            <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
              <PriorityDot priority={job.priority} />
              <span>•</span>
              <div className="flex items-center gap-1 font-medium text-foreground">
                <CategoryIcon category={job.category} className="h-3 w-3" />
                <span>{job.category}</span>
              </div>
              <span>•</span>
              <span className="font-medium text-foreground">Unit {job.unit}</span>
              <span>•</span>
              <span>{job.tenantName}</span>
            </div>
          </div>
          <StatusPill status={job.status} />
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
      </CardContent>
      {onMarkResolved && (
        <CardFooter className="bg-muted/20 border-t p-4 flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onClick(); }}>
            <Clock className="h-4 w-4 mr-2" /> Log Activity
          </Button>
          <Button size="sm" onClick={(e) => onMarkResolved(job.id, e)}>
            <CheckCircle className="h-4 w-4 mr-2" /> Mark Resolved
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
