export interface DailyQuote {
  text: string;
  author: string;
}

export const DAILY_QUOTES: readonly DailyQuote[] = [
  {
    text: "The first rule of compounding: Never interrupt it unnecessarily.",
    author: "Charlie Munger",
  },
  {
    text: "Rule No. 1: Never lose money. Rule No. 2: Never forget Rule No. 1.",
    author: "Warren Buffett",
  },
  {
    text: "The individual investor should act consistently as an investor and not as a speculator.",
    author: "Benjamin Graham",
  },
  {
    text: "Know what you own, and know why you own it.",
    author: "Peter Lynch",
  },
  {
    text: "Don't look for the needle in the haystack. Just buy the haystack.",
    author: "John C. Bogle",
  },
  {
    text: "Wealth is what you don't see.",
    author: "Morgan Housel",
  },
  {
    text: "Spending money to show people how much money you have is the fastest way to have less money.",
    author: "Morgan Housel",
  },
  {
    text: "The stock market is a device for transferring money from the impatient to the patient.",
    author: "Warren Buffett",
  },
  {
    text: "In the short run, the market is a voting machine, but in the long run, it is a weighing machine.",
    author: "Benjamin Graham",
  },
  {
    text: "Risk comes from not knowing what you're doing.",
    author: "Warren Buffett",
  },
  {
    text: "Time in the market beats timing the market.",
    author: "Ken Fisher",
  },
  {
    text: "Do not save what is left after spending, but spend what is left after saving.",
    author: "Warren Buffett",
  },
  {
    text: "An investment in knowledge pays the best interest.",
    author: "Benjamin Franklin",
  },
  {
    text: "A part of all you earn is yours to keep.",
    author: "George S. Clason",
  },
  {
    text: "The four most dangerous words in investing are: 'This time it's different.'",
    author: "Sir John Templeton",
  },
  {
    text: "Be fearful when others are greedy, and greedy when others are fearful.",
    author: "Warren Buffett",
  },
  {
    text: "It's not whether you're right or wrong that's important, but how much money you make when you're right and how much you lose when you're wrong.",
    author: "George Soros",
  },
  {
    text: "Compound interest is the eighth wonder of the world. He who understands it, earns it; he who doesn't, pays it.",
    author: "Albert Einstein",
  },
  {
    text: "Price is what you pay. Value is what you get.",
    author: "Warren Buffett",
  },
  {
    text: "You can't predict. You can prepare.",
    author: "Howard Marks",
  },
  {
    text: "The most important quality for an investor is temperament, not intellect.",
    author: "Warren Buffett",
  },
  {
    text: "Seek wealth, not money or status. Wealth is having assets that earn while you sleep.",
    author: "Naval Ravikant",
  },
  {
    text: "Money is a terrible master but an excellent servant.",
    author: "P.T. Barnum",
  },
  {
    text: "He who lives without discipline dies without honor.",
    author: "Ray Dalio",
  },
  {
    text: "Diversification is protection against ignorance. It makes little sense if you know what you are doing.",
    author: "Warren Buffett",
  },
  {
    text: "The biggest investing errors come not from factors that are informational or analytical, but from those that are psychological.",
    author: "Howard Marks",
  },
  {
    text: "Financial freedom is available to those who learn about it and work for it.",
    author: "Robert Kiyosaki",
  },
  {
    text: "Save like a pessimist, invest like an optimist.",
    author: "Morgan Housel",
  },
  {
    text: "A wise person should have money in their head, but not in their heart.",
    author: "Jonathan Swift",
  },
  {
    text: "How many millionaires do you know who have become wealthy by investing in savings accounts? I rest my case.",
    author: "Robert G. Allen",
  },
];

/**
 * Returns one quote per local calendar day, rotating deterministically through all 30 quotes.
 */
export function getDailyQuote(date: Date = new Date()): DailyQuote {
  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const epochDays = Math.floor(localMidnight.getTime() / 86_400_000);
  const index = ((epochDays % DAILY_QUOTES.length) + DAILY_QUOTES.length) % DAILY_QUOTES.length;
  return DAILY_QUOTES[index];
}
