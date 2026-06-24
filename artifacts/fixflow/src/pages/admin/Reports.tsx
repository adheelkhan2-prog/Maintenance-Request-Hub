import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase/config";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Download, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Reports() {
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, "requests"));
    const unsub = onSnapshot(q, (snap) => {
      let counts: Record<string, number> = {};
      snap.forEach(doc => {
        const cat = doc.data().category || "Other";
        counts[cat] = (counts[cat] || 0) + 1;
      });
      setCategoryCounts(counts);
      setTotal(snap.size);
    });
    return () => unsub();
  }, []);

  const handleExport = () => {
    toast({
      title: "Exporting Report",
      description: "Your report is being generated and will download shortly."
    });
  };

  const categories = ["Plumbing", "Electrical", "HVAC", "Structural", "Appliances", "Pest Control", "Other"];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">Insights into maintenance operations.</p>
        </div>
        <Button onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" /> Export PDF
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Requests by Category</CardTitle>
            <CardDescription>Distribution of all historical requests</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {categories.map(cat => {
              const count = categoryCounts[cat] || 0;
              const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={cat} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{cat}</span>
                    <span className="text-muted-foreground">{count} ({percentage}%)</span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Generated Reports</CardTitle>
            <CardDescription>Recent automated reports</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 border rounded-lg bg-muted/20 hover:bg-muted/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-sm font-medium">Monthly Summary</p>
                    <p className="text-xs text-muted-foreground">October 2023</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
