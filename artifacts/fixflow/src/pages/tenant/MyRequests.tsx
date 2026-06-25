import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill, PriorityDot } from "@/components/StatusPill";
import { format } from "date-fns";
import { RequestModal } from "@/components/RequestModal";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { PlusCircle } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";

export default function MyRequests() {
  const { userProfile } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userProfile) return;
    const q = query(
      collection(db, "requests"),
      where("tenantId", "==", userProfile.uid),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setRequests(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [userProfile]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Requests</h1>
          <p className="text-muted-foreground mt-1">Track the status of your maintenance tickets.</p>
        </div>
        <Button asChild>
          <Link href="/tenant/submit">
            <PlusCircle className="mr-2 h-4 w-4" /> New Request
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading your requests...</div>
      ) : requests.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground mb-4">You haven't submitted any maintenance requests yet.</p>
            <Button asChild variant="outline">
              <Link href="/tenant/submit">Submit a Request</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {requests.map(req => (
            <Card key={req.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setSelectedRequest(req.id)}>
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg">{req.title}</CardTitle>
                    <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <CategoryIcon category={req.category} className="h-3 w-3" />
                        <span>{req.category}</span>
                      </div>
                      <span>•</span>
                      <span>Submitted {req.createdAt?.toDate ? format(req.createdAt.toDate(), "MMM d, yyyy") : ""}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <PriorityDot priority={req.priority} className="hidden sm:flex" />
                    <StatusPill status={req.status} />
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      <RequestModal 
        requestId={selectedRequest} 
        open={!!selectedRequest} 
        onOpenChange={(open) => !open && setSelectedRequest(null)} 
      />
    </div>
  );
}
