import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StatusPill, PriorityDot } from "./StatusPill";
import { format } from "date-fns";
import { useState, useEffect } from "react";
import { doc, updateDoc, arrayUnion, onSnapshot, collection, query, where, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { CategoryIcon } from "./CategoryIcon";
import { Star } from "lucide-react";

interface RequestModalProps {
  requestId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RequestModal({ requestId, open, onOpenChange }: RequestModalProps) {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [request, setRequest] = useState<any>(null);
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!requestId || !open) {
      setRequest(null);
      return;
    }
    const unsub = onSnapshot(doc(db, "requests", requestId), (snap) => {
      if (snap.exists()) {
        setRequest({ id: snap.id, ...snap.data() });
      }
    });
    return () => unsub();
  }, [requestId, open]);

  useEffect(() => {
    if (userProfile?.role === "admin" && open) {
      const fetchTechs = async () => {
        const q = query(collection(db, "users"), where("role", "==", "technician"));
        const snap = await getDocs(q);
        setTechnicians(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      };
      fetchTechs();
    }
  }, [userProfile?.role, open]);

  const handleStatusChange = async (newStatus: string) => {
    if (!requestId) return;
    try {
      const updateData: any = { status: newStatus, updatedAt: Timestamp.now() };
      if (newStatus === "Resolved") updateData.resolvedAt = Timestamp.now();
      await updateDoc(doc(db, "requests", requestId), updateData);
      toast({ title: "Status updated" });
    } catch (err: any) {
      toast({ title: "Error updating status", description: err.message, variant: "destructive" });
    }
  };

  const handleAssignTech = async (techId: string) => {
    if (!requestId) return;
    try {
      const tech = technicians.find(t => t.id === techId);
      const assignedName = techId === "unassigned" ? "Unassigned" : (tech?.name ?? "Unknown");
      await updateDoc(doc(db, "requests", requestId), {
        assignedTo: techId === "unassigned" ? "Unassigned" : techId,
        assignedName,
        updatedAt: Timestamp.now()
      });
      toast({ title: "Technician assigned" });
    } catch (err: any) {
      toast({ title: "Error assigning technician", description: err.message, variant: "destructive" });
    }
  };

  const handleAddNote = async () => {
    if (!requestId || !newNote.trim() || !userProfile) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, "requests", requestId), {
        notes: arrayUnion({ author: userProfile.name, text: newNote.trim(), timestamp: Timestamp.now() }),
        updatedAt: Timestamp.now()
      });
      setNewNote("");
      toast({ title: "Note added" });
    } catch (err: any) {
      toast({ title: "Error adding note", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleRate = async (rating: number) => {
    if (!requestId) return;
    try {
      await updateDoc(doc(db, "requests", requestId), {
        satisfactionRating: rating,
        ratedAt: Timestamp.now()
      });
      toast({ title: "Thank you for your feedback!" });
    } catch (err: any) {
      toast({ title: "Error submitting rating", description: err.message, variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
        {!request ? (
          <div className="flex items-center justify-center h-64">
            <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col flex-1 overflow-hidden">
            <DialogHeader className="p-6 border-b pb-4 shrink-0">
              <div className="flex items-start justify-between">
                <div>
                  <DialogTitle className="text-xl">{request.title}</DialogTitle>
                  <DialogDescription className="mt-1 flex items-center gap-2">
                    <span>{request.unit}</span>
                    <span>•</span>
                    <span>{request.tenantName}</span>
                    <span>•</span>
                    <span className="text-xs">
                      {request.createdAt?.toDate ? format(request.createdAt.toDate(), "MMM d, yyyy h:mm a") : ""}
                    </span>
                  </DialogDescription>
                </div>
                <div className="flex items-center gap-3">
                  <PriorityDot priority={request.priority} />
                  <StatusPill status={request.status} />
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-3">
              <ScrollArea className="h-full col-span-2 border-r p-6">
                <div className="space-y-6">
                  <section>
                    <h3 className="text-sm font-semibold mb-2">Description</h3>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.description}</p>
                  </section>

                  {request.photoURLs && request.photoURLs.length > 0 && (
                    <section>
                      <h3 className="text-sm font-semibold mb-2">Photos</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {request.photoURLs.map((url: string, i: number) => (
                          <div key={i} className="rounded-md overflow-hidden bg-muted aspect-video relative">
                            <img src={url} alt={`Request photo ${i + 1}`} className="object-cover w-full h-full" />
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  <section>
                    <h3 className="text-sm font-semibold mb-4">Activity & Notes</h3>
                    <div className="space-y-4">
                      {request.notes?.map((note: any, i: number) => (
                        <div key={i} className="flex gap-3 text-sm bg-muted/50 p-3 rounded-md">
                          <div className="flex-1">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-medium">{note.author}</span>
                              <span className="text-xs text-muted-foreground">
                                {note.timestamp?.toDate ? format(note.timestamp.toDate(), "MMM d, h:mm a") : ""}
                              </span>
                            </div>
                            <p className="text-muted-foreground">{note.text}</p>
                          </div>
                        </div>
                      ))}

                      {(userProfile?.role === "admin" || userProfile?.role === "technician") && (
                        <div className="pt-2">
                          <Textarea
                            placeholder="Add a note..."
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            className="mb-2 text-sm"
                            rows={3}
                          />
                          <Button
                            size="sm"
                            onClick={handleAddNote}
                            disabled={loading || !newNote.trim()}
                            data-testid="button-add-note"
                          >
                            {loading ? "Adding..." : "Add Note"}
                          </Button>
                        </div>
                      )}
                    </div>
                  </section>
                  
                  {request.status === "Resolved" && (
                    <section className="pt-6 border-t mt-6">
                      <h3 className="text-sm font-semibold mb-2">Tenant Satisfaction</h3>
                      {request.satisfactionRating ? (
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              className={`h-5 w-5 ${star <= request.satisfactionRating ? "fill-amber-500 text-amber-500" : "text-muted-foreground"}`} 
                            />
                          ))}
                        </div>
                      ) : userProfile?.role === "tenant" ? (
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground">How satisfied are you with the resolution of this issue?</p>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button 
                                key={star}
                                onClick={() => handleRate(star)}
                                className="hover:scale-110 transition-transform focus:outline-none"
                              >
                                <Star className="h-6 w-6 text-muted-foreground hover:fill-amber-500 hover:text-amber-500" />
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">Not rated yet.</p>
                      )}
                    </section>
                  )}
                </div>
              </ScrollArea>

              <div className="h-full bg-muted/20 p-6 flex flex-col gap-6 shrink-0">
                {userProfile?.role === "admin" && (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Assign Technician</label>
                      <Select
                        value={request.assignedTo === "Unassigned" ? "unassigned" : request.assignedTo}
                        onValueChange={handleAssignTech}
                      >
                        <SelectTrigger className="w-full bg-white text-sm" data-testid="select-assign">
                          <SelectValue placeholder="Select technician" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unassigned">Unassigned</SelectItem>
                          {technicians.map(tech => (
                            <SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Update Status</label>
                      <Select value={request.status} onValueChange={handleStatusChange}>
                        <SelectTrigger className="w-full bg-white text-sm" data-testid="select-status">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Open">Open</SelectItem>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Urgent">Urgent</SelectItem>
                          <SelectItem value="Resolved">Resolved</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                {userProfile?.role === "technician" && (
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Update Status</label>
                    <Select value={request.status} onValueChange={handleStatusChange}>
                      <SelectTrigger className="w-full bg-white text-sm" data-testid="select-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-4 pt-4 border-t mt-auto">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Category</label>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <CategoryIcon category={request.category} className="h-4 w-4 text-muted-foreground" />
                      {request.category}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Assigned To</label>
                    <div className="text-sm font-medium">{request.assignedName}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
