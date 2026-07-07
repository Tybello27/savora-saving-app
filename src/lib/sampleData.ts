import type {
  AppData,
  Achievement,
  ActivityItem,
  Challenge,
  Deposit,
  Reminder,
} from "./types";
import { uid } from "./format";

function daysAgo(n: number): string {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString();
}
function daysAhead(n: number): string {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

const milestones = (goal: number) => [
  { id: uid(), label: "25% saved", targetPct: 25, achieved: false },
  { id: uid(), label: "Halfway there", targetPct: 50, achieved: false },
  { id: uid(), label: "75% saved", targetPct: 75, achieved: false },
  { id: uid(), label: "Goal reached", targetPct: 100, achieved: false },
];

export function buildSampleData(): AppData {
  const c = {
    emergency: "c_emergency",
    vacation: "c_vacation",
    laptop: "c_laptop",
    business: "c_business",
    christmas: "c_christmas",
    rent: "c_rent",
  };

  const challenges: Challenge[] = [
    {
      id: c.emergency,
      name: "Emergency Fund",
      template: "emergency",
      goalAmount: 250000,
      status: "active",
      priority: "high",
      category: "Safety",
      color: "forest",
      startDate: daysAgo(120),
      targetDate: daysAhead(90),
      note: "Build a 3-month safety net.",
      createdAt: daysAgo(120),
      milestones: milestones(250000),
    },
    {
      id: c.vacation,
      name: "Vacation Fund",
      template: "vacation",
      goalAmount: 500000,
      status: "in_progress",
      priority: "medium",
      category: "Goal",
      color: "ocean",
      startDate: daysAgo(90),
      targetDate: daysAhead(150),
      note: "Zanzibar trip this December 🏝️",
      createdAt: daysAgo(90),
      milestones: milestones(500000),
    },
    {
      id: c.laptop,
      name: "New Laptop Fund",
      template: "custom",
      goalAmount: 800000,
      status: "active",
      priority: "medium",
      category: "Custom",
      color: "violet",
      startDate: daysAgo(60),
      targetDate: daysAhead(120),
      note: "MacBook Pro for work.",
      createdAt: daysAgo(60),
      milestones: milestones(800000),
    },
    {
      id: c.business,
      name: "Business Startup Fund",
      template: "monthly",
      goalAmount: 1000000,
      status: "in_progress",
      priority: "high",
      category: "Habit",
      color: "emerald",
      startDate: daysAgo(150),
      targetDate: daysAhead(210),
      note: "Seed capital for the bakery.",
      createdAt: daysAgo(150),
      milestones: milestones(1000000),
    },
    {
      id: c.christmas,
      name: "Christmas Savings",
      template: "weekly",
      goalAmount: 300000,
      status: "active",
      priority: "low",
      category: "Habit",
      color: "gold",
      startDate: daysAgo(45),
      targetDate: daysAhead(70),
      note: "Gifts & celebrations 🎄",
      createdAt: daysAgo(45),
      milestones: milestones(300000),
    },
    {
      id: c.rent,
      name: "Rent Savings",
      template: "monthly",
      goalAmount: 700000,
      status: "paused",
      priority: "medium",
      category: "Habit",
      color: "teal",
      startDate: daysAgo(200),
      targetDate: daysAhead(30),
      note: "Next year's rent.",
      createdAt: daysAgo(200),
      milestones: milestones(700000),
    },
  ];

  const deposits: Deposit[] = [];
  const mk = (challengeId: string, amount: number, day: number, note: string) =>
    deposits.push({ id: uid(), challengeId, amount, note, date: daysAgo(day) });

  // Emergency Fund ~ 172,500 saved
  const emAmts = [
    [50000, 118, "Initial deposit"],
    [20000, 100, "Salary set-aside"],
    [15000, 82, "Freelance income"],
    [20000, 60, "Monthly saving"],
    [12500, 40, "Extra"],
    [20000, 25, "Salary set-aside"],
    [15000, 12, "Side gig"],
    [10000, 3, "Round-up savings"],
    [10000, 0, "Today's deposit"],
  ] as const;
  emAmts.forEach(([a, d, n]) => mk(c.emergency, a as number, d as number, n as string));

  // Vacation Fund ~ 245,000
  const vaAmts = [
    [40000, 88, "Kick-off"],
    [25000, 70, "Weekly saving"],
    [25000, 56, "Weekly saving"],
    [30000, 42, "Bonus"],
    [25000, 28, "Weekly saving"],
    [30000, 14, "Weekly saving"],
    [25000, 7, "Weekly saving"],
    [25000, 1, "Weekly saving"],
    [20000, 0, "Today's deposit"],
  ] as const;
  vaAmts.forEach(([a, d, n]) => mk(c.vacation, a as number, d as number, n as string));

  // Laptop Fund ~ 320,000
  const laAmts = [
    [60000, 58, "Kick-off"],
    [40000, 45, "Saving"],
    [50000, 33, "Freelance"],
    [40000, 22, "Saving"],
    [50000, 11, "Project payment"],
    [40000, 4, "Saving"],
    [40000, 0, "Today's deposit"],
  ] as const;
  laAmts.forEach(([a, d, n]) => mk(c.laptop, a as number, d as number, n as string));

  // Business Fund ~ 620,000
  const buAmts = [
    [120000, 148, "Seed"],
    [80000, 120, "Monthly"],
    [90000, 92, "Monthly"],
    [80000, 63, "Monthly"],
    [100000, 34, "Monthly + bonus"],
    [90000, 6, "Monthly"],
    [60000, 0, "Today's deposit"],
  ] as const;
  buAmts.forEach(([a, d, n]) => mk(c.business, a as number, d as number, n as string));

  // Christmas ~ 165,000
  const chAmts = [
    [30000, 43, "Kick-off"],
    [25000, 30, "Weekly"],
    [25000, 21, "Weekly"],
    [30000, 14, "Weekly"],
    [25000, 7, "Weekly"],
    [30000, 2, "Weekly"],
  ] as const;
  chAmts.forEach(([a, d, n]) => mk(c.christmas, a as number, d as number, n as string));

  // Rent (paused) ~ 380,000
  const reAmts = [
    [80000, 190, "Kick-off"],
    [70000, 150, "Monthly"],
    [80000, 110, "Monthly"],
    [70000, 75, "Monthly"],
    [80000, 40, "Monthly"],
  ] as const;
  reAmts.forEach(([a, d, n]) => mk(c.rent, a as number, d as number, n as string));

  const reminders: Reminder[] = [
    { id: uid(), challengeId: c.emergency, title: "Emergency Fund deposit", date: daysAhead(1), done: false },
    { id: uid(), challengeId: c.vacation, title: "Weekly vacation saving", date: daysAhead(3), done: false },
    { id: uid(), challengeId: c.business, title: "Monthly business deposit", date: daysAhead(6), done: false },
    { id: uid(), challengeId: c.christmas, title: "Christmas weekly saving", date: daysAhead(2), done: false },
    { id: uid(), challengeId: c.laptop, title: "Laptop fund top-up", date: daysAhead(9), done: false },
  ];

  const achievements: Achievement[] = [
    { key: "first_deposit", title: "First Deposit", description: "Make your first deposit", emoji: "🌱", unlocked: true, unlockedDate: daysAgo(190) },
    { key: "streak_7", title: "7-Day Streak", description: "Save 7 days in a row", emoji: "🔥", unlocked: true, unlockedDate: daysAgo(30) },
    { key: "streak_30", title: "30-Day Streak", description: "Save 30 days in a row", emoji: "⚡", unlocked: false },
    { key: "goal_completed", title: "Goal Completed", description: "Complete a savings goal", emoji: "🏆", unlocked: false },
    { key: "saved_100k", title: "₦100,000 Saved", description: "Save ₦100,000 total", emoji: "💰", unlocked: true, unlockedDate: daysAgo(70) },
    { key: "challenge_master", title: "Challenge Master", description: "Run 5+ challenges", emoji: "🎯", unlocked: true, unlockedDate: daysAgo(45) },
    { key: "super_saver", title: "Super Saver", description: "Save ₦1,000,000 total", emoji: "👑", unlocked: true, unlockedDate: daysAgo(6) },
  ];

  const activity: ActivityItem[] = [
    { id: uid(), type: "deposit", title: "Deposit to Emergency Fund", detail: "₦10,000 · Today's deposit", date: daysAgo(0), challengeId: c.emergency, amount: 10000 },
    { id: uid(), type: "deposit", title: "Deposit to Vacation Fund", detail: "₦20,000 · Today's deposit", date: daysAgo(0), challengeId: c.vacation, amount: 20000 },
    { id: uid(), type: "achievement", title: "Achievement unlocked", detail: "Super Saver 👑", date: daysAgo(6) },
    { id: uid(), type: "milestone", title: "Milestone reached", detail: "Business Fund passed 50%", date: daysAgo(6), challengeId: c.business },
    { id: uid(), type: "deposit", title: "Deposit to Business Startup Fund", detail: "₦90,000 · Monthly", date: daysAgo(6), challengeId: c.business, amount: 90000 },
    { id: uid(), type: "reminder", title: "Reminder due soon", detail: "Emergency Fund deposit tomorrow", date: daysAgo(1) },
    { id: uid(), type: "challenge_created", title: "New challenge", detail: "Christmas Savings created", date: daysAgo(45), challengeId: c.christmas },
  ];

  return {
    version: 1,
    onboarded: false,
    user: { name: "Toyyibah", tier: "Premium User" },
    challenges,
    deposits: deposits.sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    reminders,
    achievements,
    activity,
  };
}
