import { useEffect, useState } from "react";
import { collection, query, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "@/firebase/config";
import { StatusPill, PriorityDot } from "@/components/StatusPill";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, Eye } from "lucide-react";
import { format } from "date-fns";
import { RequestModal } from "@/components/RequestModal";

export default function AllRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRequests(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let result = requests;
    
    if (statusFilter !== "All") {
      result = result.filter(r => r.status === statusFilter);
    }
    
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(r => 
        r.title.toLowerCase().includes(s) || 
        r.tenantName?.toLowerCase().includes(s) || 
        r.unit?.toLowerCase().includes(s)
      );
    }
    
    setFilteredRequests(result);
  }, [requests, search, statusFilter]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Requests</h1>
          <p className="text-muted-foreground mt-1">Manage and assign all maintenance tickets.</p>
        </div>
      </div>

      <Card>
        <div className="p-4 border-b bg-muted/10 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by title, tenant, or unit..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40 bg-white">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="Urgent">Urgent</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket Details</TableHead>
                <TableHead>Tenant Info</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading requests...</TableCell>
                </TableRow>
              ) : filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No requests found matching your filters.</TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((req) => (
                  <TableRow key={req.id} className="hover:bg-muted/50 cursor-pointer" onClick={() => setSelectedRequest(req.id)}>
                    <TableCell>
                      <div className="font-medium text-sm">{req.title}</div>
                      <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                        <PriorityDot priority={req.priority} />
                        <span>•</span>
                        <span>{req.category}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{req.tenantName}</div>
                      <div className="text-xs text-muted-foreground">Unit {req.unit}</div>
                    </TableCell>
                    <TableCell>
                      <StatusPill status={req.status} />
                    </TableCell>
                    <TableCell>
                      <div className={`text-sm ${req.assignedTo === 'Unassigned' ? 'text-muted-foreground italic' : 'font-medium'}`}>
                        {req.assignedName}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {req.createdAt?.toDate ? format(req.createdAt.toDate(), "MMM d, yyyy") : ""}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedRequest(req.id); }}>
                        <Eye className="h-4 w-4 mr-2" /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <RequestModal 
        requestId={selectedRequest} 
        open={!!selectedRequest} 
        onOpenChange={(open) => !open && setSelectedRequest(null)} 
      />
    </div>
  );
}
