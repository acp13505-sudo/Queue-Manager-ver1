import { useQueues } from "@/hooks/use-queues";
import { Volume2, MonitorPlay, Globe, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { isToday } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { SelectQueue } from "@shared/schema";

const translations = {
  id: {
    nowServing: "Sedang Dilayani",
    waitingList: "Daftar Tunggu",
    patient: "Pasien",
    nextUp: "Selanjutnya",
    noPatients: "Menunggu pasien berikutnya...",
    allCounters: "Semua Loket",
  },
  en: {
    nowServing: "Now Serving",
    waitingList: "Waiting List",
    patient: "Patient",
    nextUp: "Next up",
    noPatients: "Waiting for next patient...",
    allCounters: "All Counters",
  }
};

export default function Display() {
  const [match, params] = useRoute("/display/:counter");
  const counterFilter = params?.counter;
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [, setLocation] = useLocation();
  const [isCounterModalOpen, setIsCounterModalOpen] = useState(false);
  
  // Voice call queue management
  const [speechQueue, setSpeechQueue] = useState<Array<{text: string; lang: "id" | "en"}>>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleCounterSelect = (counter: string | null) => {
    if (counter === null || counter === "all") {
      setLocation("/display");
    } else {
      setLocation(`/display/${counter}`);
    }
    setIsCounterModalOpen(false);
  };

  // Poll every 2 seconds for TV display to make it feel more real-time
  const { data: queues, isLoading } = useQueues({ refetchInterval: 2000 });
  const [prevCalledId, setPrevCalledId] = useState<number | null>(null);

  const allQueues = (queues || []) as SelectQueue[];
  const activeQueues = allQueues.filter(q => isToday(new Date(q.createdAt)));
  
  // Filter by counter if specified
  const filteredQueues = counterFilter && counterFilter !== "all"
    ? activeQueues.filter(q => q.counterNumber === parseInt(counterFilter))
    : activeQueues;

  // Currently called or serving
  const nowServing = filteredQueues.filter(q => q.status === 'called' || q.status === 'serving');
  // Latest called is the last one in the filtered list
  const currentItem = nowServing.length > 0 ? nowServing[nowServing.length - 1] : null;
  
  const waitingList = filteredQueues.filter(q => q.status === 'waiting').slice(0, 8);

  // Add new calls to speech queue
  useEffect(() => {
    if (currentItem && currentItem.status === 'called' && currentItem.id !== prevCalledId) {
      // Only queue speech if it's the counter we are watching or ALL
      if (!counterFilter || counterFilter === "all" || parseInt(counterFilter) === currentItem.counterNumber) {
        // Generate text in selected language
        let text = "";
        if (language === "id") {
          const ticketPart = currentItem.ticketNumber.split('').map((char: string) => {
            if (char === '0') return 'nol';
            return char;
          }).join(' ');
          text = `Antrian nomor ${ticketPart}, di konter ${currentItem.counterNumber}`;
        } else {
          // English
          const ticketPart = currentItem.ticketNumber.split('').map((char: string) => {
            if (char === '0') return 'zero';
            return char;
          }).join(' ');
          text = `Queue number ${ticketPart}, at counter ${currentItem.counterNumber}`;
        }
        
        setSpeechQueue(prev => [...prev, { text, lang: language }]);
      }
      setPrevCalledId(currentItem.id);
    }
  }, [currentItem, prevCalledId, counterFilter, language]);

  // Process speech queue
  useEffect(() => {
    if (speechQueue.length > 0 && !isSpeaking) {
      const nextItem = speechQueue[0];
      setIsSpeaking(true);

      const speak = () => {
        const msg = new SpeechSynthesisUtterance();
        msg.text = nextItem.text;
        
        const voices = window.speechSynthesis.getVoices();
        
        if (nextItem.lang === "id") {
          const idVoice = voices.find(v => v.lang.startsWith('id'));
          if (idVoice) {
            msg.voice = idVoice;
          }
          msg.lang = 'id-ID';
        } else {
          // Find female English voice
          const enVoices = voices.filter(v => v.lang.startsWith('en'));
          const femaleVoice = enVoices.find(v => 
            v.name.toLowerCase().includes('female') || 
            v.name.toLowerCase().includes('woman') ||
            v.name.toLowerCase().includes('victoria') ||
            v.name.toLowerCase().includes('samantha') ||
            v.name.toLowerCase().includes('moira') ||
            v.name.toLowerCase().includes('karen') ||
            v.name.toLowerCase().includes('fiona')
          );
          if (femaleVoice) {
            msg.voice = femaleVoice;
          } else if (enVoices.length > 0) {
            msg.voice = enVoices[0];
          }
          msg.lang = 'en-US';
        }

        msg.onend = () => {
          setIsSpeaking(false);
          setSpeechQueue(prev => prev.slice(1));
        };
        
        msg.onerror = (e) => {
          console.error("Speech error:", e);
          setIsSpeaking(false);
          setSpeechQueue(prev => prev.slice(1));
        };
        
        window.speechSynthesis.speak(msg);
      };

      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = speak;
      } else {
        speak();
      }
    }
  }, [speechQueue, isSpeaking]);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col overflow-hidden font-sans">
      <header className="px-8 py-6 flex justify-between items-center border-b border-white/10 bg-slate-900/50">
        <Link href="/" className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
            <Volume2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Quecare Clinic</h1>
            <p className="text-slate-400 font-medium">
              {counterFilter && counterFilter !== "all" ? `Counter ${counterFilter}` : translations[language].allCounters}
            </p>
          </div>
        </Link>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-4xl font-display font-bold text-slate-200">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="text-slate-400 font-medium">
              {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setLanguage(language === "id" ? "en" : "id")}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
            title={language === "id" ? "Switch to English" : "Beralih ke Indonesia"}
          >
            <Globe className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-1 p-1">
        {/* Left Column: Now Serving */}
        <div className="lg:col-span-7 xl:col-span-8 bg-slate-900 rounded-[2rem] p-8 md:p-12 flex flex-col items-center justify-center relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl aspect-square bg-primary/20 rounded-full blur-[120px] pointer-events-none"></div>

          <h2 className="text-4xl md:text-5xl font-bold text-slate-400 mb-12 tracking-wide uppercase">{translations[language].nowServing}</h2>
          
          {currentItem ? (
            <div className="w-full max-w-3xl flex flex-col items-center">
              <div className="bg-gradient-to-b from-slate-800 to-slate-900 border-4 border-primary/50 shadow-[0_0_80px_rgba(37,99,235,0.3)] w-full rounded-[3rem] py-20 flex flex-col items-center justify-center mb-8 relative">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
                
                <span className="text-[10rem] md:text-[14rem] font-display font-black leading-none text-white tracking-tighter drop-shadow-2xl">
                  {currentItem.ticketNumber}
                </span>
                
                {(!counterFilter || counterFilter === "all") && (
                  <div className="absolute bottom-6 bg-primary/20 text-primary px-6 py-2 rounded-full font-bold text-2xl border border-primary/30">
                    Counter {currentItem.counterNumber}
                  </div>
                )}
              </div>
              
              <div className="bg-slate-800/80 backdrop-blur-sm px-12 py-6 rounded-2xl border border-slate-700 w-full text-center">
                <p className="text-3xl text-slate-400 mb-2">{translations[language].patient}</p>
                <p className="text-5xl font-bold truncate">{currentItem.customerName}</p>
              </div>
            </div>
          ) : (
            <div className="text-center opacity-50">
              <MonitorPlay className="w-32 h-32 mx-auto mb-8 text-slate-700" />
              <p className="text-4xl font-medium">{translations[language].noPatients}</p>
            </div>
          )}
        </div>

        {/* Right Column: Waiting List */}
        <div className="lg:col-span-5 xl:col-span-4 bg-slate-900 rounded-[2rem] p-8 flex flex-col">
          <h2 className="text-3xl font-bold mb-8 pb-4 border-b border-slate-800 flex justify-between items-center">
            <span>{translations[language].waitingList}</span>
            <span className="bg-slate-800 text-slate-300 px-4 py-1 rounded-full text-xl">
              {waitingList.length}
            </span>
          </h2>

          <div className="flex-1 flex flex-col gap-4 overflow-hidden">
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <div key={i} className="h-24 bg-slate-800/50 rounded-2xl animate-pulse"></div>
              ))
            ) : waitingList.length > 0 ? (
              waitingList.map((queue, index) => (
                <div 
                  key={queue.id} 
                  className={`flex items-center justify-between p-6 rounded-2xl border transition-all ${
                    index === 0 ? 'bg-slate-800 border-slate-700 scale-[1.02] shadow-lg' : 'bg-slate-800/40 border-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-6">
                    <span className={`font-display font-bold ${index === 0 ? 'text-5xl text-white' : 'text-4xl text-slate-300'}`}>
                      {queue.ticketNumber}
                    </span>
                  </div>
                  <div className={`text-right ${index === 0 ? 'text-xl' : 'text-lg text-slate-400'}`}>
                    <p className="font-medium truncate max-w-[150px]">{queue.customerName}</p>
                    {(!counterFilter || counterFilter === "all") && (
                       <span className="text-xs text-slate-500 block">{language === "id" ? "Loket" : "Counter"} {queue.counterNumber}</span>
                    )}
                    {index === 0 && <span className="text-sm text-primary font-bold uppercase tracking-wider mt-1 block">{translations[language].nextUp}</span>}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-500 text-2xl font-medium text-center">
                {language === "id" ? "Tidak ada pasien yang menunggu" : "No patients waiting"}<br/>
                {counterFilter && counterFilter !== "all" && (language === "id" ? `untuk Loket ${counterFilter}` : `for Counter ${counterFilter}`)}
              </div>
            )}
          </div>
          
          {/* Counter Selection Button */}
          <div className="mt-8 pt-4 border-t border-slate-800 flex justify-center">
            <Button
              onClick={() => setIsCounterModalOpen(true)}
              variant="outline"
              className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white px-6 py-2 rounded-lg font-semibold"
            >
              <Settings className="w-4 h-4 mr-2" />
              {language === "id" ? "Pilih Loket" : "Select Counter"}
            </Button>
          </div>

          {/* Counter Selection Modal */}
          <Dialog open={isCounterModalOpen} onOpenChange={setIsCounterModalOpen}>
            <DialogContent className="bg-slate-900 border-slate-800 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-white text-2xl">
                  {language === "id" ? "Pilih Loket" : "Select Counter"}
                </DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-4 gap-3 p-4">
                <button
                  onClick={() => handleCounterSelect(null)}
                  className={`py-3 rounded-lg font-bold transition-colors ${
                    !counterFilter || counterFilter === "all"
                      ? "bg-primary text-white"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  ALL
                </button>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => handleCounterSelect(String(num))}
                    className={`py-3 rounded-lg font-bold transition-colors ${
                      counterFilter === String(num)
                        ? "bg-primary text-white"
                        : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  );
}
