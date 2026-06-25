import { useEffect, useState } from "react";
import { collection, query, getDocs } from "firebase/firestore";
import { db } from "@/firebase/config";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Download, FileText, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { exportToCSV } from "@/lib/exportToCSV";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Reports() {
  const [allRequests, setAllRequests] = useState<any[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [ratingData, setRatingData] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      const q = query(collection(db, "requests"));
      const snap = await getDocs(q);
      const reqs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setAllRequests(reqs);
      
      let counts: Record<string, number> = {};
      let totalRating = 0;
      let ratedCount = 0;
      const ratings = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      
      reqs.forEach(req => {
        const cat = req.category || "Other";
        counts[cat] = (counts[cat] || 0) + 1;
        
        if (req.satisfactionRating) {
          totalRating += req.satisfactionRating;
          ratedCount++;
          ratings[req.satisfactionRating as keyof typeof ratings]++;
        }
      });
      
      setCategoryCounts(counts);
      setTotal(reqs.length);
      setAvgRating(ratedCount > 0 ? Number((totalRating / ratedCount).toFixed(1)) : 0);
      setRatingData([
        { name: "1 Star", count: ratings[1] },
        { name: "2 Stars", count: ratings[2] },
        { name: "3 Stars", count: ratings[3] },
        { name: "4 Stars", count: ratings[4] },
        { name: "5 Stars", count: ratings[5] }
      ]);
    };
    loadData();
  }, []);

  const handleExport = () => {
    exportToCSV(allRequests, "fixflow-report");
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
          <Download className="h-4 w-4 mr-2" /> Export CSV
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

        <div className="space-y-6 flex flex-col">
          <Card className="flex-1">
            <CardHeader className="pb-2">
              <CardTitle>Satisfaction Score</CardTitle>
              <CardDescription>Average tenant rating</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{avgRating}</span>
                <span className="text-muted-foreground">/ 5.0</span>
              </div>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`h-5 w-5 ${star <= Math.round(avgRating) ? "fill-amber-500 text-amber-500" : "text-muted-foreground/30"}`} 
                  />
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card className="flex-1">
            <CardHeader className="pb-2">
              <CardTitle>Rating Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-48 pt-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ratingData}>
                  <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px', fontSize: '12px'}} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
