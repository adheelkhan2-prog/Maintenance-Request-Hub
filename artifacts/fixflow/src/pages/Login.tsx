import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLocation, Link } from "wouter";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/firebase/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { LayoutGrid, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: "Logged in successfully" });
      setLocation("/");
    } catch (err: any) {
      toast({
        title: "Login failed",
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
        <div className="absolute inset-0 bg-slate-950/40 mix-blend-multiply" />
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
                "The central nervous system for modern property maintenance and infrastructure."
              </p>
            </blockquote>
          </motion.div>
        </div>
      </div>

      {/* Right split - Form */}
      <div className="flex items-center justify-center p-8">
        <motion.div 
          className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]"
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex flex-col space-y-2 text-center lg:text-left mb-4">
            <div className="flex justify-center lg:hidden mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded bg-primary text-primary-foreground shadow-lg">
                <LayoutGrid className="h-6 w-6" />
              </div>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Access Portal</h1>
            <p className="text-sm text-muted-foreground">
              Enter your credentials to manage operations.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="font-semibold">Corporate Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                required
                className="h-12 bg-muted/50 border-muted focus-visible:ring-primary"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="font-semibold">Password</Label>
              <Input
                id="password"
                type="password"
                required
                className="h-12 bg-muted/50 border-muted focus-visible:ring-primary"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-password"
              />
            </div>
            <Button className="w-full h-12 text-base font-semibold shadow-md" type="submit" disabled={loading} data-testid="button-login">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Authenticate"}
            </Button>
          </form>

          <div className="text-sm text-center text-muted-foreground pt-4">
            New to the team?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline" data-testid="link-register">
              Request access
            </Link>
          </div>

          <div className="mt-8 border rounded-lg bg-muted/30 p-4 text-xs text-muted-foreground space-y-2 font-mono">
            <p className="font-semibold font-sans text-foreground">Test Credentials</p>
            <p>Admin: admin@fixflow.com / password123</p>
            <p>Tenant: tenant@fixflow.com / password123</p>
            <p>Tech: tech@fixflow.com / password123</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
