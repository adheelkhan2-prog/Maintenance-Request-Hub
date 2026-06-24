import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";

export default function TenantSettings() {
  const { toast } = useToast();
  const { userProfile } = useAuth();

  const handleSave = () => {
    toast({ title: "Settings saved successfully" });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
          <CardDescription>Update your personal information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" defaultValue={userProfile?.name || ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="unit">Unit Number</Label>
            <Input id="unit" defaultValue={userProfile?.unit || ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" type="tel" placeholder="Your phone number" />
          </div>
          <Button onClick={handleSave} className="mt-2">Save Profile</Button>
        </CardContent>
      </Card>
    </div>
  );
}
