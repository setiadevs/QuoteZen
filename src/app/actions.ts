"use server";

import { filterInspirationalQuotes } from "@/ai/flows/filter-inspirational-quotes";
import { quotes, type Quote } from "@/lib/quotes";

const MAX_RETRIES = 10;
const defaultQuote: Quote = {
  quote: "The only thing we have to fear is fear itself.",
  author: "Franklin D. Roosevelt",
};

export async function getInspirationalQuote(): Promise<Quote> {
  let retries = 0;
  while (retries < MAX_RETRIES) {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

    try {
      const result = await filterInspirationalQuotes({ quote: randomQuote.quote });
      if (result.isValid) {
        return randomQuote;
      }
    } catch (error) {
      console.error("Error filtering quote:", error);
      // If AI fails, return the randomly picked quote to avoid a crash.
      return randomQuote;
    }

    retries++;
  }

  // Fallback to a default quote if no inspirational one is found.
  return defaultQuote;
}
