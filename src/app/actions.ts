"use server";

import { filterInspirationalQuotes } from "@/ai/flows/filter-inspirational-quotes";
import { quotes, type Quote } from "@/lib/quotes";

const MAX_RETRIES_PER_QUOTE = 10;
const BATCH_SIZE = 5;

// This function will attempt to get a single valid inspirational quote.
async function getSingleInspirationalQuote(): Promise<Quote | null> {
  let retries = 0;
  while (retries < MAX_RETRIES_PER_QUOTE) {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    try {
      const result = await filterInspirationalQuotes({ quote: randomQuote.quote });
      if (result.isValid) {
        return randomQuote;
      }
    } catch (error) {
      console.error("Error filtering quote:", error);
      // If AI fails, we can try another quote.
    }
    retries++;
  }
  return null;
}

export async function getInspirationalQuotes(): Promise<Quote[]> {
  const inspirationalQuotes: Quote[] = [];
  const promises: Promise<Quote | null>[] = [];

  // Start fetching multiple quotes in parallel to speed things up.
  for (let i = 0; i < BATCH_SIZE; i++) {
    promises.push(getSingleInspirationalQuote());
  }

  const results = await Promise.all(promises);

  for (const quote of results) {
    if (quote) {
      inspirationalQuotes.push(quote);
    }
  }

  // If we couldn't find enough, we'll return what we have.
  // The client can decide if it needs to fetch more.
  return inspirationalQuotes;
}

// Keep a single-quote getter for initial load if needed, but it now uses the plural getter.
export async function getInspirationalQuote(): Promise<Quote> {
  const quotes = await getInspirationalQuotes();
  return quotes[0] ?? {
    quote: "The only thing we have to fear is fear itself.",
    author: "Franklin D. Roosevelt",
  };
}