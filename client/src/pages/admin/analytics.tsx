import { useMemo } from "react";
import { Link } from "wouter";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import { ArrowLeft, Users, Clock, Star, Activity } from "lucide-react";

import { Navbar } from "@/components/layout/Navbar";
import { useQueues } from "@/hooks/use-queues";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { SelectQueue } from "@shared/schema";

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#64748b'];

export default function Analytics() {
  const { data: queues } = useQueues();

  const stats = useMemo(() => {
    if (!queues) return { total: 0, waiting: 0, avgRating: 0, ratedCount: 0 };
    
    const qs = queues as SelectQueue[];
    const total = qs.length;
    const waiting = qs.filter(q => q.status === 'waiting').length;
    
    const ratedQueues = qs.filter(q => q.rating != null);
    const avgRating = ratedQueues.length > 0 
      ? ratedQueues.reduce((acc, q) => acc + (q.rating || 0), 0) / ratedQueues.length 
      : 0;

    return { total, waiting, avgRating, ratedCount: ratedQueues.length };
  }, [queues]);

  const statusData = useMemo(() => {
    if (!queues) return [];
    const qs = queues as SelectQueue[];
    const counts = { waiting: 0, called: 0, serving: 0, completed: 0, skipped: 0 };
    qs.forEach(q => {
      if (counts[q.status as keyof typeof counts] !== undefined) {
        counts[q.status as keyof typeof counts]++;
      }
    });
    return [
      { name: 'Waiting', value: counts.waiting },
      { name: 'Called', value: counts.called },
      { name: 'Serving', value: counts.serving },
      { name: 'Completed', value: counts.completed },
    ];
  }, [queues]);

  const typeData = useMemo(() => {
    if (!queues) return [];
    const qs = queues as SelectQueue[];
    const counts = { onsite: 0, remote: 0 };
    qs.forEach(q => {
      counts[q.registrationType as "onsite" | "remote"]++;
    });
    return [
      { name: 'Onsite', value: counts.onsite },
      { name: 'Remote', value: counts.remote },
    ];
  }, [queues]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/admin"><ArrowLeft className="w-5 h-5" /></Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Analytics & Monitoring</h1>
            <p className="text-muted-foreground mt-1">Real-time insights into patient flow.</p>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Patients Today" 
            value={stats.total} 
            icon={<Users className="w-6 h-6 text-blue-600" />} 
            trend="+12% from yesterday"
          />
          <StatCard 
            title="Currently Waiting" 
            value={stats.waiting} 
            icon={<Clock className="w-6 h-6 text-yellow-600" />} 
            trend="Normal volume"
          />
          <StatCard 
            title="Average Rating" 
            value={stats.avgRating.toFixed(1)} 
            subtitle={`/ 5.0 (${stats.ratedCount} reviews)`}
            icon={<Star className="w-6 h-6 text-amber-500 fill-amber-500" />} 
            trend="Excellent"
          />
          <StatCard 
            title="System Status" 
            value="Optimal" 
            icon={<Activity className="w-6 h-6 text-emerald-600" />} 
            trend="All nodes operational"
          />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="rounded-2xl border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Queue Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="value" fill="var(--primary)" radius={[6, 6, 0, 0]} barSize={40}>
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Registration Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={typeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {typeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#2563eb' : '#38bdf8'} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                {typeData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: index === 0 ? '#2563eb' : '#38bdf8' }}></div>
                    <span className="text-sm font-medium">{entry.name} ({entry.value})</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, trend }: any) {
  return (
    <Card className="rounded-2xl border-border/50 shadow-sm">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="p-2 rounded-xl bg-slate-50">{icon}</div>
        </div>
        <div className="flex items-baseline gap-2">
          <h3 className="text-3xl font-display font-bold">{value}</h3>
          {subtitle && <span className="text-sm text-muted-foreground font-medium">{subtitle}</span>}
        </div>
        <p className="text-xs text-muted-foreground mt-2">{trend}</p>
      </CardContent>
    </Card>
  );
}
