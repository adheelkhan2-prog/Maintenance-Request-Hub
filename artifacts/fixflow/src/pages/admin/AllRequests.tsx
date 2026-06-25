import { useEffect, useState } from "react";
import { collection, query, onSnapshot, orderBy, doc, updateDoc, Timestamp, getDocs, where } from "firebase/firestore";
import { db } from "@/firebase/config";
import { StatusPill, PriorityDot } from "@/components/StatusPill";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, Eye, Download } from "lucide-react";
import { format } from "date-fns";
import { RequestModal } from "@/components/RequestModal";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { isOverdue } from "@/lib/isOverdue";
import { exportToCSV } from "@/lib/exportToCSV";
import { Badge } from "@/components/ui/badge";

export default function AllRequests() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<any[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<string>("");
  const [bulkTech, setBulkTech] = useState<string>("");
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [applyingBulk, setApplyingBulk] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRequests(data);
      setLoading(false);
    });
    
    // Fetch technicians for bulk assign
    getDocs(query(collection(db, "users"), where("role", "==", "technician"))).then(snap => {
      setTechnicians(snap.docs.map(d => ({ id: d.id, ...d.data() })));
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

  const toggleAll = () => {
    if (selectedIds.length === filteredRequests.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRequests.map(r => r.id));
    }
  };

  const toggleOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkApply = async () => {
    if (selectedIds.length === 0) return;
    if (!bulkStatus && !bulkTech) {
      toast({ title: "Select an action to apply", variant: "destructive" });
      return;
    }
    setApplyingBulk(true);
    try {
      const updates: any = { updatedAt: Timestamp.now() };
      if (bulkStatus) updates.status = bulkStatus;
      if (bulkStatus === "Resolved") updates.resolvedAt = Timestamp.now();
      
      if (bulkTech) {
        const tech = technicians.find(t => t.id === bulkTech);
        updates.assignedTo = bulkTech === "unassigned" ? "Unassigned" : bulkTech;
        updates.assignedName = bulkTech === "unassigned" ? "Unassigned" : (tech?.name ?? "Unknown");
      }

      await Promise.all(selectedIds.map(id => updateDoc(doc(db, "requests", id), updates)));
      
      toast({ title: `Successfully updated ${selectedIds.length} requests` });
      setSelectedIds([]);
      setBulkStatus("");
      setBulkTech("");
    } catch (e: any) {
      toast({ title: "Bulk update failed", description: e.message, variant: "destructive" });
    } finally {
      setApplyingBulk(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Requests</h1>
          <p className="text-muted-foreground mt-1">Manage and assign all maintenance tickets.</p>
        </div>
        <Button variant="outline" onClick={() => exportToCSV(filteredRequests, "fixflow-requests")}>
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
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
                <TableHead className="w-[50px] text-center">
                  <Checkbox 
                    checked={filteredRequests.length > 0 && selectedIds.length === filteredRequests.length}
                    onCheckedChange={toggleAll}
                  />
                </TableHead>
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
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading requests...</TableCell>
                </TableRow>
              ) : filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No requests found matching your filters.</TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((req) => (
                  <TableRow key={req.id} className="hover:bg-muted/50 cursor-pointer" onClick={() => setSelectedRequest(req.id)}>
                    <TableCell onClick={e => e.stopPropagation()} className="text-center">
                      <Checkbox 
                        checked={selectedIds.includes(req.id)}
                        onCheckedChange={() => toggleOne(req.id)}
                      />
                    </TableCell>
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
                        <div className="flex items-center gap-1">
                          <CategoryIcon category={req.category} className="h-3 w-3" />
                          <span>{req.category}</span>
                        </div>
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
      
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-card border shadow-lg rounded-full px-6 py-3 flex items-center gap-4 z-50 animate-in slide-in-from-bottom-5">
          <span className="text-sm font-semibold whitespace-nowrap bg-primary text-primary-foreground px-2 py-1 rounded-full">{selectedIds.length} selected</span>
          <Select value={bulkStatus} onValueChange={setBulkStatus}>
            <SelectTrigger className="w-32 h-8 text-xs bg-background">
              <SelectValue placeholder="Set Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="null_val" disabled className="hidden">Select</SelectItem>
              <SelectItem value="Open">Open</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Urgent">Urgent</SelectItem>
              <SelectItem value="Resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
          <Select value={bulkTech} onValueChange={setBulkTech}>
            <SelectTrigger className="w-40 h-8 text-xs bg-background">
              <SelectValue placeholder="Assign Tech" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="unassigned">Unassigned</SelectItem>
              {technicians.map(t => (
                <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" onClick={handleBulkApply} disabled={applyingBulk || (!bulkStatus && !bulkTech)}>
            {applyingBulk ? "Applying..." : "Apply"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])} className="text-muted-foreground">
            Clear
          </Button>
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
