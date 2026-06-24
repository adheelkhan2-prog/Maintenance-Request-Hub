import { useState } from "react";
import { useLocation, Link } from "wouter";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { auth, db } from "@/firebase/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LayoutGrid, Loader2 } from "lucide-react";
import { UserRole } from "@/context/AuthContext";
import { motion } from "framer-motion";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("tenant");
  const [unit, setUnit] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userData: any = {
        name,
        email,
        role,
        createdAt: Timestamp.now()
      };

      if (role === "tenant") userData.unit = unit;
      if (role === "technician") userData.specialization = specialization;

      await setDoc(doc(db, "users", user.uid), userData);

      toast({ title: "Profile generated successfully" });
      if (role === "admin") setLocation("/admin/dashboard");
      else if (role === "technician") setLocation("/technician/dashboard");
      else setLocation("/tenant/requests");
    } catch (err: any) {
      toast({
        title: "Registration failed",
        description: err.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen grid lg:grid-cols-2 bg-background font-sans">
      {/* Left split - Image */}
      <div className="relative hidden lg:flex flex-col bg-muted text-white">
        <div className="absolute inset-0 bg-[url('/login-bg.png')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-slate-950/50 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
        
        <div className="relative z-20 flex p-10 items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded bg-primary text-primary-foreground shadow-lg">
            <LayoutGrid className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold leading-none tracking-tight">FixFlow</span>
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">Command Center</span>
          </div>
        </div>

        <div className="relative z-20 mt-auto p-10 max-w-lg">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <blockquote className="space-y-2">
              <p className="text-3xl font-medium leading-tight">
                "Efficient infrastructure starts with the right personnel."
              </p>
            </blockquote>
          </motion.div>
        </div>
      </div>

      {/* Right split - Form */}
      <div className="flex items-center justify-center p-8 overflow-y-auto">
        <motion.div 
          className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px] py-12 lg:py-0"
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex flex-col space-y-2 text-center lg:text-left mb-2">
            <div className="flex justify-center lg:hidden mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded bg-primary text-primary-foreground shadow-lg">
                <LayoutGrid className="h-6 w-6" />
              </div>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Onboarding</h1>
            <p className="text-sm text-muted-foreground">
              Configure your personnel profile for system access.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="font-semibold">Full Name</Label>
              <Input
                id="name"
                required
                className="h-11 bg-muted/50 border-muted focus-visible:ring-primary"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="input-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="font-semibold">Corporate Email</Label>
              <Input
                id="email"
                type="email"
                required
                className="h-11 bg-muted/50 border-muted focus-visible:ring-primary"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="font-semibold">Secure Password</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                className="h-11 bg-muted/50 border-muted focus-visible:ring-primary"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-password"
              />
            </div>
            
            <div className="space-y-2 pt-2">
              <Label className="font-semibold">Authorization Level</Label>
              <Select value={role} onValueChange={(val: UserRole) => setRole(val)}>
                <SelectTrigger className="h-11 bg-muted/50 border-muted" data-testid="select-role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tenant">Tenant</SelectItem>
                  <SelectItem value="technician">Technician</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {role === "tenant" && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
                <Label htmlFor="unit" className="font-semibold">Designated Unit</Label>
                <Input
                  id="unit"
                  required
                  placeholder="e.g. 4B"
                  className="h-11 bg-muted/50 border-muted focus-visible:ring-primary"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  data-testid="input-unit"
                />
              </motion.div>
            )}

            {role === "technician" && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
                <Label htmlFor="specialization" className="font-semibold">Specialization</Label>
                <Select value={specialization} onValueChange={setSpecialization}>
                  <SelectTrigger className="h-11 bg-muted/50 border-muted" data-testid="select-specialization">
                    <SelectValue placeholder="Select specialization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General Maintenance</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="HVAC">HVAC</SelectItem>
                    <SelectItem value="Appliances">Appliances</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>
            )}

            <Button className="w-full h-12 mt-4 text-base font-semibold shadow-md" type="submit" disabled={loading} data-testid="button-register">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Initialize Profile"}
            </Button>
          </form>

          <div className="text-sm text-center text-muted-foreground pt-2">
            Already authorized?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline" data-testid="link-login">
              Sign in
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
