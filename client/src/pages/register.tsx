import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, RefreshCw, Globe } from "lucide-react";

import { Navbar } from "@/components/layout/Navbar";
import { useQueues, useCreateQueue } from "@/hooks/use-queues";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { SelectQueue } from "@shared/schema";

const translations = {
  id: {
    selfCheckIn: "Pendaftaran Mandiri",
    enterDetails: "Masukkan data Anda untuk mendapatkan nomor antrian.",
    fullName: "Nama Lengkap",
    namePlaceholder: "cth. John Doe",
    selectCounter: "Pilih Loket",
    registrationType: "Jenis Pendaftaran",
    onSite: "Di Lokasi",
    onSiteDesc: "Saya di klinik",
    remote: "Jarak Jauh",
    remoteDesc: "Booking sebelumnya",
    printTicket: "Cetak Tiket",
    generatingTicket: "Menghasilkan Tiket...",
    registrationSuccess: "Pendaftaran Berhasil",
    ticketNumber: "Nomor tiket antrian Anda adalah",
    waitingArea: "Silakan tunggu di area tunggu. Nomor Anda akan dipanggil di layar TV.",
    registerAnother: "Daftarkan Pasien Lain",
    nameTooShort: "Nama minimal 2 karakter",
    selectCounterError: "Silakan pilih loket",
  },
  en: {
    selfCheckIn: "Self Check-in",
    enterDetails: "Please enter your details to get a queue ticket.",
    fullName: "Full Name",
    namePlaceholder: "e.g. John Doe",
    selectCounter: "Select Counter",
    registrationType: "Registration Type",
    onSite: "On-site",
    onSiteDesc: "I'm at the clinic",
    remote: "Remote",
    remoteDesc: "Booking ahead",
    printTicket: "Print Ticket",
    generatingTicket: "Generating Ticket...",
    registrationSuccess: "Registration Successful",
    ticketNumber: "Your queue ticket number is",
    waitingArea: "Please wait in the seating area. Your number will be called on the TV display.",
    registerAnother: "Register Another Patient",
    nameTooShort: "Name must be at least 2 characters",
    selectCounterError: "Please select a counter",
  }
};

type Language = "id" | "en";

const formSchema = z.object({
  customerName: z.string().min(2),
  registrationType: z.enum(["onsite", "remote"]),
  counterNumber: z.string().min(1),
});

export default function Register() {
  const [, setLocation] = useLocation();
  const { data: queues, isLoading } = useQueues();
  const createQueue = useCreateQueue();
  const [successTicket, setSuccessTicket] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>("id");

  const t = translations[language];

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema.refine(data => data.customerName.length >= 2, {
      message: t.nameTooShort,
      path: ["customerName"],
    })),
    defaultValues: {
      customerName: "",
      registrationType: "onsite",
      counterNumber: "1",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (isLoading) return;
    
    // Generate next ticket number per counter (e.g. A001, B001)
    const counterMap: Record<string, string> = {
      "1": "A", "2": "B", "3": "C", "4": "D", "5": "E",
      "6": "F", "7": "G", "8": "H", "9": "I", "10": "J"
    };
    const prefix = counterMap[values.counterNumber] || "Q";
    
    // Filter only today's queues for reset logic
    const allQs = (queues || []) as SelectQueue[];
    const todayQueues = allQs.filter(q => {
      const date = new Date(q.createdAt);
      const now = new Date();
      return date.getDate() === now.getDate() &&
             date.getMonth() === now.getMonth() &&
             date.getFullYear() === now.getFullYear();
    });

    const counterQueues = todayQueues.filter(q => q.counterNumber === parseInt(values.counterNumber));
    const nextNum = counterQueues.length + 1;
    const ticketNumber = `${prefix}${String(nextNum).padStart(3, '0')}`;

    createQueue.mutate(
      { 
        ticketNumber, 
        customerName: values.customerName, 
        registrationType: values.registrationType,
        counterNumber: parseInt(values.counterNumber)
      },
      {
        onSuccess: () => {
          setSuccessTicket(ticketNumber);
        }
      }
    );
  };

  const handleReset = () => {
    setSuccessTicket(null);
    form.reset();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center p-4 relative">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setLanguage(language === "id" ? "en" : "id")}
          className="absolute top-4 right-4 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          title={language === "id" ? "Switch to English" : "Beralih ke Indonesia"}
        >
          <Globe className="w-5 h-5" />
        </Button>
        
        <div className="w-full max-w-md animate-slide-up">
          
          {successTicket ? (
            <div className="glass-panel p-8 md:p-12 rounded-3xl text-center space-y-6">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 animate-draw" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">{t.registrationSuccess}</h2>
              <p className="text-muted-foreground">{t.ticketNumber}</p>
              
              <div className="bg-primary/5 border-2 border-primary/20 rounded-2xl py-8 my-8">
                <div className="text-6xl font-display font-black text-primary tracking-tighter">
                  {successTicket}
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground mb-8">
                {t.waitingArea}
              </p>
              
              <Button onClick={handleReset} size="lg" className="w-full rounded-xl" variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" /> {t.registerAnother}
              </Button>
            </div>
          ) : (
            <div className="bg-card p-8 rounded-3xl shadow-xl border border-border/50">
              <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">{t.selfCheckIn}</h1>
                <p className="text-muted-foreground">{t.enterDetails}</p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">{t.fullName}</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t.namePlaceholder} 
                            className="h-14 px-4 rounded-xl text-lg bg-slate-50 focus-visible:ring-primary/20" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="counterNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">{t.selectCounter}</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-5 gap-2"
                          >
                            {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                              <FormItem key={num}>
                                <FormLabel className="[&:has([data-state=checked])>div]:border-primary [&:has([data-state=checked])>div]:bg-primary/5 cursor-pointer">
                                  <FormControl>
                                    <RadioGroupItem value={String(num)} className="sr-only" />
                                  </FormControl>
                                  <div className="border border-border rounded-lg py-2 text-center transition-all hover:border-primary/50">
                                    <span className="block font-semibold text-sm">{num}</span>
                                  </div>
                                </FormLabel>
                              </FormItem>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="registrationType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-base">{t.registrationType}</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-2 gap-4"
                          >
                            <FormItem>
                              <FormLabel className="[&:has([data-state=checked])>div]:border-primary [&:has([data-state=checked])>div]:bg-primary/5 cursor-pointer">
                                <FormControl>
                                  <RadioGroupItem value="onsite" className="sr-only" />
                                </FormControl>
                                <div className="border-2 border-border rounded-xl p-4 text-center transition-all hover:border-primary/50">
                                  <span className="block font-semibold">{t.onSite}</span>
                                  <span className="text-xs text-muted-foreground font-normal">{t.onSiteDesc}</span>
                                </div>
                              </FormLabel>
                            </FormItem>
                            
                            <FormItem>
                              <FormLabel className="[&:has([data-state=checked])>div]:border-primary [&:has([data-state=checked])>div]:bg-primary/5 cursor-pointer">
                                <FormControl>
                                  <RadioGroupItem value="remote" className="sr-only" />
                                </FormControl>
                                <div className="border-2 border-border rounded-xl p-4 text-center transition-all hover:border-primary/50">
                                  <span className="block font-semibold">{t.remote}</span>
                                  <span className="text-xs text-muted-foreground font-normal">{t.remoteDesc}</span>
                                </div>
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full h-14 rounded-xl text-lg font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 mt-4"
                    disabled={createQueue.isPending || isLoading}
                  >
                    {createQueue.isPending ? t.generatingTicket : t.printTicket}
                  </Button>
                </form>
              </Form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
