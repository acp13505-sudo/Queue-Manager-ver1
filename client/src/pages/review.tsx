import { useState } from "react";
import { useParams, Link } from "wouter";
import { Star, CheckCircle2 } from "lucide-react";

import { Navbar } from "@/components/layout/Navbar";
import { useQueue, useUpdateQueue } from "@/hooks/use-queues";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { SelectQueue } from "@shared/schema";

export default function Review() {
  const { id } = useParams();
  const queueId = parseInt(id || "0");
  
  const { data: queueData, isLoading } = useQueue(queueId);
  const queue = queueData as SelectQueue | null;
  const updateQueue = useUpdateQueue();
  
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating === 0) return;
    updateQueue.mutate(
      { id: queueId, rating, reviewText },
      { onSuccess: () => setSubmitted(true) }
    );
  };

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;
  if (!queue) return <div className="p-8 text-center">Ticket not found</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg animate-slide-up">
          
          {submitted ? (
            <div className="bg-card p-12 rounded-3xl text-center shadow-xl border border-border/50">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Thank you, {queue.customerName}!</h2>
              <p className="text-muted-foreground mb-8">
                Your feedback helps us improve our clinic services.
              </p>
              <Button asChild size="lg" className="rounded-xl w-full">
                <Link href="/">Return to Home</Link>
              </Button>
            </div>
          ) : (
            <div className="bg-card p-8 md:p-10 rounded-3xl shadow-xl border border-border/50 text-center">
              <h1 className="text-2xl font-bold mb-2">How was your visit?</h1>
              <p className="text-muted-foreground mb-8">
                Hi {queue.customerName}, please rate the service you received for ticket <span className="font-bold text-foreground">{queue.ticketNumber}</span>.
              </p>

              <div className="flex justify-center gap-2 mb-8">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="p-2 transition-transform hover:scale-110 focus:outline-none"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                  >
                    <Star
                      className={`w-12 h-12 transition-colors ${
                        star <= (hoverRating || rating)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-transparent text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div className="mb-8 text-left">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Any additional feedback? (Optional)
                </label>
                <Textarea
                  placeholder="Tell us what you liked or what we can improve..."
                  className="rounded-xl resize-none min-h-[120px] bg-slate-50 border-border/50 focus-visible:ring-primary/20"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />
              </div>

              <Button
                size="lg"
                className="w-full rounded-xl h-14 text-lg font-bold shadow-lg shadow-primary/25"
                disabled={rating === 0 || updateQueue.isPending}
                onClick={handleSubmit}
              >
                {updateQueue.isPending ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
