import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/StatusPill";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import { RequestModal } from "@/components/RequestModal";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Calendar() {
  const { userProfile } = useAuth();
  const [jobs, setJobs] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);

  useEffect(() => {
    if (!userProfile) return;
    const q = query(
      collection(db, "requests"),
      where("assignedTo", "==", userProfile.uid)
    );
    const unsub = onSnapshot(q, (snap) => {
      setJobs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, [userProfile]);

  const startDate = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));

  const prevWeek = () => setCurrentDate(addDays(currentDate, -7));
  const nextWeek = () => setCurrentDate(addDays(currentDate, 7));

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground mt-1">Weekly view of your assigned jobs.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={prevWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-medium min-w-[140px] text-center">
            {format(startDate, "MMM d")} - {format(addDays(startDate, 6), "MMM d, yyyy")}
          </span>
          <Button variant="outline" size="icon" onClick={nextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-4">
        {weekDays.map(day => {
          const dayJobs = jobs.filter(job => {
            const jobDate = job.updatedAt?.toDate ? job.updatedAt.toDate() : (job.createdAt?.toDate ? job.createdAt.toDate() : null);
            return jobDate && isSameDay(jobDate, day);
          });

          return (
            <Card key={day.toISOString()} className="flex flex-col min-h-[400px]">
              <CardHeader className="p-4 border-b bg-muted/20 text-center shrink-0">
                <div className="text-sm font-semibold text-muted-foreground">{format(day, "EEE")}</div>
                <div className="text-2xl font-bold">{format(day, "d")}</div>
              </CardHeader>
              <CardContent className="p-2 flex-1 overflow-y-auto space-y-2">
                {dayJobs.length === 0 ? (
                  <div className="text-center text-xs text-muted-foreground py-4">No jobs</div>
                ) : (
                  dayJobs.map(job => (
                    <div 
                      key={job.id} 
                      className="p-2 border rounded-md text-xs hover:border-primary/50 cursor-pointer transition-colors bg-card shadow-sm"
                      onClick={() => setSelectedRequest(job.id)}
                    >
                      <div className="font-medium line-clamp-2 mb-1">{job.title}</div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Unit {job.unit}</span>
                        <StatusPill status={job.status} className="scale-75 origin-right" />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <RequestModal 
        requestId={selectedRequest} 
        open={!!selectedRequest} 
        onOpenChange={(open) => !open && setSelectedRequest(null)} 
      />
    </div>
  );
}
