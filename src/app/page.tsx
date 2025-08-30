"use client";

import { useEffect, useState, useTransition } from "react";
import { Copy, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getInspirationalQuotes } from "@/app/actions";
import { type Quote } from "@/lib/quotes";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [cachedQuotes, setCachedQuotes] = useState<Quote[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const fetchQuote = () => {
    if (cachedQuotes.length > 0) {
      const [nextQuote, ...remainingQuotes] = cachedQuotes;
      setQuote(nextQuote);
      setCachedQuotes(remainingQuotes);
      // If we are running low on quotes, fetch more in the background.
      if (remainingQuotes.length < 2) {
        startTransition(async () => {
          const newQuotes = await getInspirationalQuotes();
          setCachedQuotes((prev) => [...prev, ...newQuotes]);
        });
      }
    } else {
      startTransition(async () => {
        const newQuotes = await getInspirationalQuotes();
        if (newQuotes.length > 0) {
          const [nextQuote, ...remainingQuotes] = newQuotes;
          setQuote(nextQuote);
          setCachedQuotes(remainingQuotes);
        } else {
          // Handle case where API returns no quotes
          setQuote({ quote: "Could not fetch an inspirational quote. Please try again.", author: "System" });
        }
      });
    }
  };

  useEffect(() => {
    fetchQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = () => {
    if (!quote) return;
    navigator.clipboard.writeText(`"${quote.quote}" - ${quote.author}`);
    toast({
      title: "Copied to clipboard!",
      description: "You can now share the inspiration.",
    });
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-4xl">QuoteZen</CardTitle>
          <CardDescription>Your daily dose of inspiration</CardDescription>
        </CardHeader>
        <CardContent className="flex min-h-[200px] items-center justify-center">
          {isPending && !quote ? (
            <div className="w-full space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="mt-2 h-6 w-1/4" />
            </div>
          ) : (
            quote && (
              <div
                key={quote.quote}
                className="animate-in fade-in-50 space-y-4 text-center duration-1000"
              >
                <blockquote className="font-headline text-2xl leading-relaxed">
                  &ldquo;{quote.quote}&rdquo;
                </blockquote>
                <cite className="not-italic block text-right text-muted-foreground">
                  &mdash; {quote.author}
                </cite>
              </div>
            )
          )}
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleCopy}
            disabled={isPending || !quote}
            aria-label="Copy quote"
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            onClick={fetchQuote}
            disabled={isPending && cachedQuotes.length === 0}
            aria-label="Get new quote"
          >
            {isPending && cachedQuotes.length === 0 ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}