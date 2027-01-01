import { TraitQuestion } from '../types';

/**
 * 36 balanced everyday questions: 12 Zodiac signs × 3 trait types per sign
 * (Action, Mindset, Social). Polarity is balanced so every sign has 17–18
 * Option A traits (47.2%–50.0%). Minimum pairwise Hamming distance is 5.
 */
export const QUESTIONS: TraitQuestion[] = [
  { id: 1,  title: "When starting something new", optionA: "Take your time to plan and observe first", optionB: "Dive right in and figure it out as you go", archetypeKey: 0, targetSign: "Aries", traitType: "Action" },
  { id: 2,  title: "Sharing your thoughts", optionA: "Choose words carefully to keep things smooth", optionB: "Say what is on your mind directly", archetypeKey: 1, targetSign: "Libra", traitType: "Action" },
  { id: 3,  title: "Making big decisions", optionA: "Rely mostly on facts and logic", optionB: "Trust your gut feeling and heart", archetypeKey: 2, targetSign: "Aquarius", traitType: "Mindset" },
  { id: 4,  title: "Recharging your energy", optionA: "Spending quiet downtime by yourself", optionB: "Going out and being around energetic people", archetypeKey: 3, targetSign: "Scorpio", traitType: "Social" },
  { id: 5,  title: "Weekend plans", optionA: "Have a clear schedule and know what to expect", optionB: "Leave it open for spontaneous adventures", archetypeKey: 4, targetSign: "Taurus", traitType: "Action" },
  { id: 6,  title: "Looking at problems", optionA: "Focus on specific details and practical steps", optionB: "Focus on the big picture and possibilities", archetypeKey: 5, targetSign: "Virgo", traitType: "Action" },
  { id: 7,  title: "When disagreements happen", optionA: "Address it head-on right away", optionB: "Stay calm and look for a peaceful compromise", archetypeKey: 6, targetSign: "Aries", traitType: "Mindset" },
  { id: 8,  title: "Trying new opportunities", optionA: "Excited to take bold risks for big payoffs", optionB: "Prefer safe, tested, and reliable paths", archetypeKey: 7, targetSign: "Sagittarius", traitType: "Action" },
  { id: 9,  title: "Showing your feelings", optionA: "Wear feelings openly and speak with passion", optionB: "Keep emotions composed and steady", archetypeKey: 8, targetSign: "Leo", traitType: "Social" },
  { id: 10, title: "Working on projects", optionA: "Lock in on one single task until it is done", optionB: "Juggle several different things at once", archetypeKey: 9, targetSign: "Gemini", traitType: "Action" },
  { id: 11, title: "What drives you forward", optionA: "Making a visible impact and receiving appreciation", optionB: "Quiet personal satisfaction and doing quality work", archetypeKey: 10, targetSign: "Leo", traitType: "Action" },
  { id: 12, title: "Approach to rules & norms", optionA: "Happy to question rules and do things your own way", optionB: "Value traditions, order, and proven guidelines", archetypeKey: 11, targetSign: "Aquarius", traitType: "Action" },
  { id: 13, title: "Working style", optionA: "Collaborate closely with a trusted team", optionB: "Work independently with full freedom", archetypeKey: 12, targetSign: "Capricorn", traitType: "Social" },
  { id: 14, title: "Patience with results", optionA: "Prefer fast action and immediate results", optionB: "Comfortable waiting and building for the long run", archetypeKey: 13, targetSign: "Aries", traitType: "Social" },
  { id: 15, title: "Appreciating surroundings", optionA: "Focus first on usefulness and practicality", optionB: "Focus first on beauty, comfort, and cozy atmosphere", archetypeKey: 14, targetSign: "Taurus", traitType: "Mindset" },
  { id: 16, title: "In group settings", optionA: "Listen, support, and help everyone get along", optionB: "Naturally take the lead and guide the direction", archetypeKey: 15, targetSign: "Libra", traitType: "Mindset" },
  { id: 17, title: "When dealing with stress", optionA: "Retreat to a quiet space to process privately", optionB: "Vent, move around, or talk it through", archetypeKey: 16, targetSign: "Cancer", traitType: "Action" },
  { id: 18, title: "Everyday habits", optionA: "Love familiar routines, favorite spots, and comfort", optionB: "Always looking for something new and different", archetypeKey: 17, targetSign: "Capricorn", traitType: "Action" },
  { id: 19, title: "Giving advice to friends", optionA: "Give straight, honest feedback without sugarcoating", optionB: "Give gentle, encouraging, and supportive feedback", archetypeKey: 18, targetSign: "Pisces", traitType: "Action" },
  { id: 20, title: "When plans change unexpectedly", optionA: "Pivot easily and enjoy the surprise", optionB: "Feel thrown off and prefer sticking to the plan", archetypeKey: 19, targetSign: "Gemini", traitType: "Mindset" },
  { id: 21, title: "Looking at the future", optionA: "Naturally optimistic that things will work out great", optionB: "Careful and grounded, prepared for what could go wrong", archetypeKey: 20, targetSign: "Sagittarius", traitType: "Mindset" },
  { id: 22, title: "Friendship circles", optionA: "Keep a small, tightly-knit inner circle", optionB: "Easy to talk with anyone and make friends everywhere", archetypeKey: 21, targetSign: "Scorpio", traitType: "Action" },
  { id: 23, title: "Deep vs. practical talks", optionA: "Deep discussions about ideas, dreams, and philosophies", optionB: "Practical discussions about real events, tools, and actions", archetypeKey: 22, targetSign: "Pisces", traitType: "Mindset" },
  { id: 24, title: "Celebrating achievements", optionA: "Enjoy being celebrated and recognized by others", optionB: "Prefer quiet appreciation without being the center of attention", archetypeKey: 23, targetSign: "Leo", traitType: "Mindset" },
  { id: 25, title: "Letting go of the past", optionA: "Brush it off and move forward quickly", optionB: "Reflect on it deeply and hold onto memories", archetypeKey: 24, targetSign: "Cancer", traitType: "Mindset" },
  { id: 26, title: "Handling a busy schedule", optionA: "Make lists and tackle priorities step by step", optionB: "Go with the flow and handle what comes up first", archetypeKey: 25, targetSign: "Virgo", traitType: "Mindset" },
  { id: 27, title: "Listening to friends", optionA: "Just listen warmly and validate how they feel", optionB: "Offer practical ideas to fix the situation", archetypeKey: 26, targetSign: "Libra", traitType: "Social" },
  { id: 28, title: "Choosing a vacation", optionA: "Packed itinerary with new sights every day", optionB: "Slow, restful stay in one cozy place", archetypeKey: 27, targetSign: "Sagittarius", traitType: "Social" },
  { id: 29, title: "When something minor goes wrong", optionA: "Laugh it off and adapt quickly", optionB: "Pause, inspect why, and prevent it next time", archetypeKey: 28, targetSign: "Virgo", traitType: "Social" },
  { id: 30, title: "Making weekend purchases", optionA: "Save up for timeless, lasting quality", optionB: "Spend on fun experiences and spontaneous treats", archetypeKey: 29, targetSign: "Taurus", traitType: "Social" },
  { id: 31, title: "Tackling a tough chore", optionA: "Knock it out first thing to get it over with", optionB: "Build up to it when the mood feels right", archetypeKey: 30, targetSign: "Capricorn", traitType: "Mindset" },
  { id: 32, title: "Picking a favorite cafe", optionA: "A cozy spot with familiar regulars and warm lighting", optionB: "A sleek new place with bold flavors and buzz", archetypeKey: 31, targetSign: "Cancer", traitType: "Social" },
  { id: 33, title: "Favorite kind of banter", optionA: "Quick banter, playful teasing, and wordplay", optionB: "Heartfelt stories and unhurried check-ins", archetypeKey: 32, targetSign: "Gemini", traitType: "Social" },
  { id: 34, title: "When someone lets you down", optionA: "Give them space and watch actions before trusting again", optionB: "Talk it out openly right away to clear the air", archetypeKey: 33, targetSign: "Scorpio", traitType: "Mindset" },
  { id: 35, title: "Learning a brand-new skill", optionA: "Experiment freely and invent your own shortcuts", optionB: "Follow a step-by-step guide until you master the basics", archetypeKey: 34, targetSign: "Aquarius", traitType: "Social" },
  { id: 36, title: "Decompressing after a long week", optionA: "Music, daydreaming, or a quiet escape near water", optionB: "Checking things off your list and resetting your space", archetypeKey: 35, targetSign: "Pisces", traitType: "Social" }
];

// Mathematically balanced 36-trait profiles: every sign has 17–18 ones (47.2%–50.0%), min Hamming distance = 5.
export const ZODIAC_PROFILES: Record<string, number[]> = {
  "Aries":       [0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0],
  "Taurus":      [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0],
  "Gemini":      [0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1],
  "Cancer":      [1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1],
  "Leo":         [0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0],
  "Virgo":       [1, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0],
  "Libra":       [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1],
  "Scorpio":     [1, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0],
  "Sagittarius": [0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1],
  "Capricorn":   [1, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1],
  "Aquarius":    [0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1, 0],
  "Pisces":      [1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1]
};

export interface ZodiacSignMeta {
  name: string;
  symbol: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  dates: string;
  ruler: string;
  color: string;
  elementHex: string;
  tagline: string;
  traits: string[];
}

export const ZODIAC_META: Record<string, ZodiacSignMeta> = {
  "Aries":       { name: "Aries", symbol: "♈", element: "Fire", dates: "Mar 21 – Apr 19", ruler: "Mars", color: "text-rose-400", elementHex: "#fb7185", tagline: "First to act, candid by nature, energized by momentum.", traits: ["Decisive", "Direct", "Bold"] },
  "Taurus":      { name: "Taurus", symbol: "♉", element: "Earth", dates: "Apr 20 – May 20", ruler: "Venus", color: "text-emerald-400", elementHex: "#34d399", tagline: "Grounded, steady, and deeply attuned to comfort and craft.", traits: ["Patient", "Grounded", "Loyal"] },
  "Gemini":      { name: "Gemini", symbol: "♊", element: "Air", dates: "May 21 – Jun 20", ruler: "Mercury", color: "text-amber-400", elementHex: "#fbbf24", tagline: "Curious, quick-pivoting, and energized by lively exchange.", traits: ["Adaptable", "Curious", "Social"] },
  "Cancer":      { name: "Cancer", symbol: "♋", element: "Water", dates: "Jun 21 – Jul 22", ruler: "Moon", color: "text-cyan-400", elementHex: "#22d3ee", tagline: "Intuitive, fiercely protective, and anchored by deep memory.", traits: ["Empathetic", "Reflective", "Devoted"] },
  "Leo":         { name: "Leo", symbol: "♌", element: "Fire", dates: "Jul 23 – Aug 22", ruler: "Sun", color: "text-amber-300", elementHex: "#fcd34d", tagline: "Warm-hearted leader who values loyalty and visible joy.", traits: ["Expressive", "Warm", "Confident"] },
  "Virgo":       { name: "Virgo", symbol: "♍", element: "Earth", dates: "Aug 23 – Sep 22", ruler: "Mercury", color: "text-teal-400", elementHex: "#2dd4bf", tagline: "Detail-minded problem solver with a calm, practical touch.", traits: ["Analytical", "Helpful", "Precise"] },
  "Libra":       { name: "Libra", symbol: "♎", element: "Air", dates: "Sep 23 – Oct 22", ruler: "Venus", color: "text-indigo-400", elementHex: "#818cf8", tagline: "Drawn to harmony, thoughtful dialogue, and aesthetic balance.", traits: ["Diplomatic", "Fair", "Charming"] },
  "Scorpio":     { name: "Scorpio", symbol: "♏", element: "Water", dates: "Oct 23 – Nov 21", ruler: "Pluto & Mars", color: "text-purple-400", elementHex: "#c084fc", tagline: "Private, unflinching, and drawn beneath the surface of things.", traits: ["Focused", "Fearless", "Deep"] },
  "Sagittarius": { name: "Sagittarius", symbol: "♐", element: "Fire", dates: "Nov 22 – Dec 21", ruler: "Jupiter", color: "text-orange-400", elementHex: "#fb923c", tagline: "Optimistic wanderer fueled by candor, ideas, and open horizons.", traits: ["Optimistic", "Candid", "Free-spirited"] },
  "Capricorn":   { name: "Capricorn", symbol: "♑", element: "Earth", dates: "Dec 22 – Jan 19", ruler: "Saturn", color: "text-stone-300", elementHex: "#cbd5e1", tagline: "Disciplined builder playing the long game with quiet resolve.", traits: ["Steady", "Ambitious", "Pragmatic"] },
  "Aquarius":    { name: "Aquarius", symbol: "♒", element: "Air", dates: "Jan 20 – Feb 18", ruler: "Uranus", color: "text-sky-400", elementHex: "#38bdf8", tagline: "Independent thinker happiest questioning convention with calm logic.", traits: ["Independent", "Original", "Observant"] },
  "Pisces":      { name: "Pisces", symbol: "♓", element: "Water", dates: "Feb 19 – Mar 20", ruler: "Neptune", color: "text-blue-400", elementHex: "#60a5fa", tagline: "Fluid, imaginative, and guided by empathy and quiet wonder.", traits: ["Intuitive", "Gentle", "Imaginative"] }
};

export function getZodiacSign(month: number, day: number): string | null {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Scorpio";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Sagittarius";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Capricorn";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquarius";
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "Pisces";
  return null;
}

export function parseDateToSign(dateStr: string): string | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-');
  if (parts.length < 3) return null;
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  if (isNaN(month) || isNaN(day)) return null;
  return getZodiacSign(month, day);
}
