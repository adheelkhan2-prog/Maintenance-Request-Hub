import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { TopBar } from "@/components/TopBar";
import { Sidebar } from "@/components/Sidebar";

// Pages
import Login from "@/pages/Login";
import Register from "@/pages/Register";

import AdminDashboard from "@/pages/admin/Dashboard";
import AllRequests from "@/pages/admin/AllRequests";
import Team from "@/pages/admin/Team";
import Reports from "@/pages/admin/Reports";
import AdminSettings from "@/pages/admin/Settings";

import TechDashboard from "@/pages/technician/Dashboard";
import MyJobs from "@/pages/technician/MyJobs";
import TechSettings from "@/pages/technician/Settings";

import MyRequests from "@/pages/tenant/MyRequests";
import SubmitRequest from "@/pages/tenant/SubmitRequest";
import TenantSettings from "@/pages/tenant/Settings";

import { useEffect } from "react";
import { collection, getDocs, setDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/context/AuthContext";

const queryClient = new QueryClient();

// Seed data function - only runs when a user is authenticated
function SeedData() {
  const { currentUser } = useAuth();
  useEffect(() => {
    if (!currentUser) return;
    const seedDB = async () => {
      try {
        const reqSnap = await getDocs(collection(db, "requests"));
        if (reqSnap.empty) {
          const sampleRequests = [
            {
              id: "req-1",
              title: "Kitchen sink leaking under cabinet",
              description: "There is a steady drip under the sink. The wood is starting to warp.",
              category: "Plumbing",
              priority: "High",
              status: "Open",
              unit: "4B",
              tenantId: "tenant-demo-1",
              tenantName: "Alice Smith",
              assignedTo: "Unassigned",
              assignedName: "Unassigned",
              photoURLs: [],
              notes: [],
              createdAt: Timestamp.now(),
              updatedAt: Timestamp.now(),
              resolvedAt: null
            },
            {
              id: "req-2",
              title: "Hallway light fixture not working",
              description: "Changed the bulb but it still won't turn on.",
              category: "Electrical",
              priority: "Low",
              status: "In Progress",
              unit: "2A",
              tenantId: "tenant-demo-2",
              tenantName: "Bob Johnson",
              assignedTo: "tech-demo-1",
              assignedName: "Tom Builder",
              photoURLs: [],
              notes: [{ author: "Tom Builder", text: "Ordered new fixture. Arriving tomorrow.", timestamp: Timestamp.now() }],
              createdAt: Timestamp.fromMillis(Date.now() - 86400000),
              updatedAt: Timestamp.now(),
              resolvedAt: null
            },
            {
              id: "req-3",
              title: "AC not cooling",
              description: "Blowing warm air only.",
              category: "HVAC",
              priority: "High",
              status: "Urgent",
              unit: "7C",
              tenantId: "tenant-demo-3",
              tenantName: "Charlie Davis",
              assignedTo: "Unassigned",
              assignedName: "Unassigned",
              photoURLs: [],
              notes: [],
              createdAt: Timestamp.fromMillis(Date.now() - 3600000),
              updatedAt: Timestamp.now(),
              resolvedAt: null
            },
            {
              id: "req-4",
              title: "Dishwasher making loud noise",
              description: "Grinding noise during wash cycle.",
              category: "Appliances",
              priority: "Medium",
              status: "Resolved",
              unit: "1D",
              tenantId: "tenant-demo-4",
              tenantName: "Diana Evans",
              assignedTo: "tech-demo-2",
              assignedName: "Sam Fixer",
              photoURLs: [],
              notes: [],
              createdAt: Timestamp.fromMillis(Date.now() - 172800000),
              updatedAt: Timestamp.fromMillis(Date.now() - 86400000),
              resolvedAt: Timestamp.fromMillis(Date.now() - 86400000)
            },
            {
              id: "req-5",
              title: "Ants in the pantry",
              description: "Found a trail of ants near the sugar.",
              category: "Pest Control",
              priority: "Medium",
              status: "Open",
              unit: "3F",
              tenantId: "tenant-demo-5",
              tenantName: "Eva Green",
              assignedTo: "Unassigned",
              assignedName: "Unassigned",
              photoURLs: [],
              notes: [],
              createdAt: Timestamp.now(),
              updatedAt: Timestamp.now(),
              resolvedAt: null
            }
          ];

          for (const req of sampleRequests) {
            await setDoc(doc(db, "requests", req.id), req);
          }
        }

        const userSnap = await getDocs(collection(db, "users"));
        // Create dummy techs if DB has very few users to ensure UI has data
        if (userSnap.size < 2) {
          await setDoc(doc(db, "users", "tech-demo-1"), {
            name: "Tom Builder",
            email: "tom@fixflow.com",
            role: "technician",
            specialization: "General",
            createdAt: Timestamp.now()
          });
          await setDoc(doc(db, "users", "tech-demo-2"), {
            name: "Sam Fixer",
            email: "sam@fixflow.com",
            role: "technician",
            specialization: "Appliance Repair",
            createdAt: Timestamp.now()
          });
        }
      } catch (err) {
        console.error("Error seeding data", err);
      }
    };
    seedDB();
  }, [currentUser]);
  return null;
}

function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isAuthPage = location === "/login" || location === "/register";

  if (isAuthPage) {
    return <main>{children}</main>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-muted/10">
          {children}
        </main>
      </div>
    </div>
  );
}

// Redirects root based on auth state and role
function RootRedirect() {
  const { currentUser, userProfile, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (loading) return;
    if (!currentUser) {
      setLocation("/login");
      return;
    }
    if (userProfile) {
      switch (userProfile.role) {
        case "admin":
          setLocation("/admin/dashboard");
          break;
        case "technician":
          setLocation("/technician/dashboard");
          break;
        case "tenant":
          setLocation("/tenant/requests");
          break;
        default:
          setLocation("/login");
      }
    }
  }, [currentUser, userProfile, loading, setLocation]);

  // Authenticated but profile failed to load (e.g. Firestore not yet enabled)
  if (!loading && currentUser && !userProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
        <div className="text-center max-w-md space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive text-2xl">⚠️</div>
          <h2 className="text-xl font-semibold">Firestore Not Connected</h2>
          <p className="text-muted-foreground text-sm">
            Your account is authenticated but your profile couldn't be loaded. Firestore Database hasn't been enabled yet in your Firebase project.
          </p>
          <ol className="text-sm text-left bg-white border rounded-lg p-4 space-y-2 text-muted-foreground">
            <li><span className="font-medium text-foreground">1.</span> Go to <strong>Firebase Console → Firestore Database</strong></li>
            <li><span className="font-medium text-foreground">2.</span> Click <strong>Create database</strong> → choose <strong>Start in test mode</strong></li>
            <li><span className="font-medium text-foreground">3.</span> Go to the <strong>Rules</strong> tab and publish:</li>
            <li className="bg-muted rounded p-2 font-mono text-xs break-all">{"allow read, write: if request.auth != null;"}</li>
            <li><span className="font-medium text-foreground">4.</span> Reload this page</li>
          </ol>
          <button
            onClick={() => window.location.reload()}
            className="w-full py-2 px-4 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={RootRedirect} />
        
        {/* Public Routes */}
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard">
          <ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>
        </Route>
        <Route path="/admin/requests">
          <ProtectedRoute allowedRoles={["admin"]}><AllRequests /></ProtectedRoute>
        </Route>
        <Route path="/admin/team">
          <ProtectedRoute allowedRoles={["admin"]}><Team /></ProtectedRoute>
        </Route>
        <Route path="/admin/reports">
          <ProtectedRoute allowedRoles={["admin"]}><Reports /></ProtectedRoute>
        </Route>
        <Route path="/admin/settings">
          <ProtectedRoute allowedRoles={["admin"]}><AdminSettings /></ProtectedRoute>
        </Route>

        {/* Technician Routes */}
        <Route path="/technician/dashboard">
          <ProtectedRoute allowedRoles={["technician"]}><TechDashboard /></ProtectedRoute>
        </Route>
        <Route path="/technician/jobs">
          <ProtectedRoute allowedRoles={["technician"]}><MyJobs /></ProtectedRoute>
        </Route>
        <Route path="/technician/settings">
          <ProtectedRoute allowedRoles={["technician"]}><TechSettings /></ProtectedRoute>
        </Route>

        {/* Tenant Routes */}
        <Route path="/tenant/requests">
          <ProtectedRoute allowedRoles={["tenant"]}><MyRequests /></ProtectedRoute>
        </Route>
        <Route path="/tenant/submit">
          <ProtectedRoute allowedRoles={["tenant"]}><SubmitRequest /></ProtectedRoute>
        </Route>
        <Route path="/tenant/settings">
          <ProtectedRoute allowedRoles={["tenant"]}><TenantSettings /></ProtectedRoute>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <SeedData />
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
