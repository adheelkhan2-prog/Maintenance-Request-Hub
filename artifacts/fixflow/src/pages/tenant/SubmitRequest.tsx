import { useState } from "react";
import { useLocation } from "wouter";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/firebase/config";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, X } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";

export default function SubmitRequest() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [priority, setPriority] = useState("Low");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setPhotos(prev => [...prev, ...files]);
      
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setPhotoPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setLoading(true);

    try {
      const photoURLs: string[] = [];

      for (const photo of photos) {
        const fileRef = ref(storage, `requests/${userProfile.uid}/${Date.now()}_${photo.name}`);
        await uploadBytes(fileRef, photo);
        const url = await getDownloadURL(fileRef);
        photoURLs.push(url);
      }

      await addDoc(collection(db, "requests"), {
        title,
        description,
        category,
        priority,
        status: "Open",
        unit: userProfile.unit || "Unknown",
        tenantId: userProfile.uid,
        tenantName: userProfile.name,
        assignedTo: "Unassigned",
        assignedName: "Unassigned",
        photoURLs,
        notes: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        resolvedAt: null
      });

      toast({ title: "Request submitted successfully" });
      setLocation("/tenant/requests");
    } catch (err: any) {
      toast({ title: "Submission failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Submit Maintenance Request</CardTitle>
          <CardDescription>Provide details about the issue so we can send the right technician.</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="request-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="title">Issue Title</Label>
                <Input id="title" required placeholder="e.g. Kitchen sink is leaking" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue>
                      <div className="flex items-center gap-2">
                        <CategoryIcon category={category} className="h-4 w-4" />
                        <span>{category}</span>
                      </div>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {["Plumbing", "Electrical", "HVAC", "Appliances", "Structural", "Pest Control", "Other"].map(cat => (
                      <SelectItem key={cat} value={cat}>
                        <div className="flex items-center gap-2">
                          <CategoryIcon category={cat} className="h-4 w-4 text-muted-foreground" />
                          <span>{cat}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low - Not urgent</SelectItem>
                    <SelectItem value="Medium">Medium - Needs attention soon</SelectItem>
                    <SelectItem value="High">High - Urgent issue</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Detailed Description</Label>
                <Textarea 
                  id="description" 
                  required 
                  placeholder="Please describe the issue in detail..." 
                  className="min-h-[120px]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label>Photos (Optional)</Label>
                <div className="border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer" onClick={() => document.getElementById('photo-upload')?.click()}>
                  <UploadCloud className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm font-medium">Click to upload photos</p>
                  <p className="text-xs text-muted-foreground mt-1">Help us understand the issue better</p>
                  <input id="photo-upload" type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoChange} />
                </div>
                
                {photoPreviews.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                    {photoPreviews.map((url, i) => (
                      <div key={i} className="relative aspect-square rounded-md overflow-hidden border">
                        <img src={url} alt="Preview" className="object-cover w-full h-full" />
                        <button type="button" onClick={() => removePhoto(i)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 hover:bg-black/70">
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-between border-t p-6">
          <Button variant="ghost" type="button" onClick={() => setLocation("/tenant/requests")}>Cancel</Button>
          <Button type="submit" form="request-form" disabled={loading}>
            {loading ? "Submitting..." : "Submit Request"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
