import { Link } from "wouter";
import { format, isToday } from "date-fns";
import { Play, CheckSquare, Phone, Trash2, ArrowRightCircle, History, RotateCcw, SkipForward } from "lucide-react";
import { useState } from "react";

import { Navbar } from "@/components/layout/Navbar";
import { useQueues, useUpdateQueue, useDeleteQueue } from "@/hooks/use-queues";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { SelectQueue } from "@shared/schema";

export default function AdminDashboard() {
  const { data: queues, isLoading } = useQueues({ refetchInterval: 5000 });
  const updateQueue = useUpdateQueue();
  const deleteQueue = useDeleteQueue();
  const [activeCounter, setActiveCounter] = useState("all");
  const [view, setView] = useState<"today" | "history" | "skipped">("today");
  const [currentLanguage] = useState<"id" | "en">("id");

  const handleStatusChange = (id: number, newStatus: string) => {
    updateQueue.mutate({ id, status: newStatus });
  };

  const handleCallAgain = (queue: SelectQueue) => {
    // Trigger voice announcement
    const ticketPart = queue.ticketNumber.split('').map((char: string) => {
      if (char === '0') return currentLanguage === 'id' ? 'nol' : 'zero';
      return char;
    }).join(' ');
    const text = currentLanguage === 'id' 
      ? `Antrian nomor ${ticketPart}, di konter ${queue.counterNumber}`
      : `Queue number ${ticketPart}, at counter ${queue.counterNumber}`;
    
    const msg = new SpeechSynthesisUtterance();
    msg.text = text;
    msg.lang = currentLanguage === 'id' ? 'id-ID' : 'en-US';
    
    const voices = window.speechSynthesis.getVoices();
    if (currentLanguage === 'id') {
      const idVoice = voices.find(v => v.lang.startsWith('id'));
      if (idVoice) msg.voice = idVoice;
    } else {
      const enVoices = voices.filter(v => v.lang.startsWith('en'));
      const femaleVoice = enVoices.find(v => 
        v.name.toLowerCase().includes('female') || 
        v.name.toLowerCase().includes('woman') ||
        v.name.toLowerCase().includes('victoria')
      );
      if (femaleVoice) msg.voice = femaleVoice;
      else if (enVoices.length > 0) msg.voice = enVoices[0];
    }
    
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(msg);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this ticket?")) {
      deleteQueue.mutate(id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'waiting': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Waiting</Badge>;
      case 'called': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Called</Badge>;
      case 'serving': return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Serving</Badge>;
      case 'completed': return <Badge variant="outline" className="bg-slate-100 text-slate-600 border-slate-200">Completed</Badge>;
      case 'skipped': return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Skipped</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const allQueues = (queues || []) as SelectQueue[];
  
  let filteredByTime: SelectQueue[] = [];
  if (view === "today") {
    filteredByTime = allQueues.filter(q => isToday(new Date(q.createdAt)));
  } else if (view === "history") {
    filteredByTime = allQueues.filter(q => !isToday(new Date(q.createdAt)) && q.status !== 'skipped');
  } else if (view === "skipped") {
    filteredByTime = allQueues.filter(q => q.status === 'skipped');
  }

  const filteredByCounter = activeCounter === "all" 
    ? filteredByTime 
    : filteredByTime.filter(q => q.counterNumber === parseInt(activeCounter));

  const sortedQueues = [...filteredByCounter].sort((a, b) => {
    if (view === "history" || view === "skipped") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    
    const statusOrder: Record<string, number> = { called: 0, serving: 1, waiting: 2, completed: 3 };
    if (statusOrder[a.status] !== statusOrder[b.status]) {
      return statusOrder[a.status] - statusOrder[b.status];
    }
    return a.id - b.id;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              {view === "today" ? "Staff Dashboard" : view === "history" ? "Ticket History" : "Skipped Tickets"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {view === "today" ? "Manage today's patient queue and flow." : view === "history" ? "View tickets from previous days." : "View skipped tickets."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant={view !== "today" ? "default" : "outline"} 
              onClick={() => setView("today")}
              className="bg-white text-foreground hover:bg-slate-100 border-border"
            >
              Back to Dashboard
            </Button>
            <Button asChild variant="outline" className="bg-white">
              <Link href="/admin/analytics">View Analytics</Link>
            </Button>
          </div>
        </div>

        <Tabs defaultValue="all" onValueChange={setActiveCounter} className="space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <Button 
              variant={view === "today" ? "default" : "outline"}
              onClick={() => setView("today")}
              className={view === "today" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-white text-foreground hover:bg-slate-100 border-border"}
            >
              Active Queue
            </Button>
            <Button 
              variant={view === "history" ? "default" : "outline"}
              onClick={() => setView("history")}
              className={view === "history" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-white text-foreground hover:bg-slate-100 border-border"}
            >
              <History className="w-4 h-4 mr-2" /> View History
            </Button>
            <Button 
              variant={view === "skipped" ? "default" : "outline"}
              onClick={() => setView("skipped")}
              className={view === "skipped" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-white text-foreground hover:bg-slate-100 border-border"}
            >
              <SkipForward className="w-4 h-4 mr-2" /> Skipped Tickets
            </Button>
          </div>
          <div className="flex items-center justify-between overflow-x-auto pb-2">
            <TabsList className="bg-white border border-border p-1 h-12 inline-flex w-auto min-w-max">
              <TabsTrigger value="all" className="rounded-md px-6">All Counters</TabsTrigger>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                <TabsTrigger key={num} value={String(num)} className="rounded-md px-4">
                  Counter {num}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="w-[100px] font-semibold">Ticket</TableHead>
                    <TableHead className="font-semibold">Counter</TableHead>
                    <TableHead className="font-semibold">Patient Name</TableHead>
                    <TableHead className="font-semibold">Type</TableHead>
                    <TableHead className="font-semibold">Date & Time</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                        Loading queues...
                      </TableCell>
                    </TableRow>
                  ) : sortedQueues.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                        {view === "today" ? "No patients in queue today." : view === "history" ? "No history found." : "No skipped tickets."}
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedQueues.map((queue) => (
                      <TableRow key={queue.id} className="group hover:bg-slate-50/50 transition-colors">
                        <TableCell className="font-display font-bold text-lg">
                          {queue.ticketNumber}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">Counter {queue.counterNumber}</Badge>
                        </TableCell>
                        <TableCell className="font-medium text-base">
                          {queue.customerName}
                        </TableCell>
                        <TableCell>
                          <span className="capitalize text-muted-foreground text-sm">
                            {queue.registrationType}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {view === "today" 
                            ? format(new Date(queue.createdAt), "HH:mm a")
                            : format(new Date(queue.createdAt), "dd MMM, HH:mm")}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(queue.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2 flex-wrap">
                            {view === "today" && (
                              <>
                                {queue.status === 'waiting' && (
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleStatusChange(queue.id, 'called')}
                                    className="bg-blue-600 hover:bg-blue-700"
                                    data-testid={`button-call-${queue.id}`}
                                  >
                                    <Phone className="w-4 h-4 mr-2" /> Call
                                  </Button>
                                )}
                                {queue.status === 'called' && (
                                  <>
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleCallAgain(queue)}
                                      variant="outline"
                                      className="border-blue-200 text-blue-700 hover:bg-blue-50"
                                      data-testid={`button-call-again-${queue.id}`}
                                    >
                                      <RotateCcw className="w-4 h-4 mr-2" /> Call Again
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleStatusChange(queue.id, 'skipped')}
                                      variant="outline"
                                      className="border-orange-200 text-orange-700 hover:bg-orange-50"
                                      data-testid={`button-skip-${queue.id}`}
                                    >
                                      <SkipForward className="w-4 h-4 mr-2" /> Skip
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleStatusChange(queue.id, 'serving')}
                                      className="bg-emerald-600 hover:bg-emerald-700"
                                      data-testid={`button-serve-${queue.id}`}
                                    >
                                      <Play className="w-4 h-4 mr-2" /> Serve
                                    </Button>
                                  </>
                                )}
                                {queue.status === 'serving' && (
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleStatusChange(queue.id, 'completed')}
                                    variant="secondary"
                                    className="border border-border hover:bg-slate-200"
                                    data-testid={`button-complete-${queue.id}`}
                                  >
                                    <CheckSquare className="w-4 h-4 mr-2" /> Complete
                                  </Button>
                                )}
                              </>
                            )}
                            
                            {view === "skipped" && queue.status === 'skipped' && (
                              <>
                                <Button 
                                  size="sm" 
                                  onClick={() => handleStatusChange(queue.id, 'serving')}
                                  className="bg-emerald-600 hover:bg-emerald-700"
                                  data-testid={`button-serve-skipped-${queue.id}`}
                                >
                                  <Play className="w-4 h-4 mr-2" /> Serve
                                </Button>
                                <Button 
                                  size="sm" 
                                  onClick={() => handleStatusChange(queue.id, 'completed')}
                                  variant="secondary"
                                  className="border border-border hover:bg-slate-200"
                                  data-testid={`button-complete-skipped-${queue.id}`}
                                >
                                  <CheckSquare className="w-4 h-4 mr-2" /> Complete
                                </Button>
                              </>
                            )}
                            
                            {queue.status === 'completed' && !queue.rating && (
                              <Button size="sm" variant="outline" asChild>
                                <Link href={`/review/${queue.id}`}>
                                  Review <ArrowRightCircle className="w-4 h-4 ml-2" />
                                </Link>
                              </Button>
                            )}

                            <Button 
                              size="icon" 
                              variant="ghost" 
                              onClick={() => handleDelete(queue.id)}
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              data-testid={`button-delete-${queue.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
