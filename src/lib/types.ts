export type ChallengeStatus =
  | "active"
  | "in_progress"
  | "completed"
  | "paused"
  | "archived";

export type Priority = "low" | "medium" | "high";

export type TemplateType =
  | "52_week"
  | "daily"
  | "weekly"
  | "monthly"
  | "no_spend"
  | "vacation"
  | "emergency"
  | "custom";

export interface Deposit {
  id: string;
  challengeId: string;
  amount: number;
  note: string;
  date: string; // ISO date
}

export interface Reminder {
  id: string;
  challengeId: string;
  title: string;
  date: string; // ISO date
  done: boolean;
}

export interface Milestone {
  id: string;
  label: string;
  targetPct: number; // 0-100
  achieved: boolean;
  achievedDate?: string;
}

export interface Challenge {
  id: string;
  name: string;
  template: TemplateType;
  goalAmount: number;
  status: ChallengeStatus;
  priority: Priority;
  category: string;
  color: string; // gradient key
  startDate: string;
  targetDate: string;
  note: string;
  createdAt: string;
  milestones: Milestone[];
}

export interface Achievement {
  key: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
  unlockedDate?: string;
}

export interface ActivityItem {
  id: string;
  type:
    | "deposit"
    | "milestone"
    | "goal"
    | "challenge_created"
    | "reminder"
    | "achievement"
    | "status";
  title: string;
  detail: string;
  date: string;
  challengeId?: string;
  amount?: number;
}

export interface AppData {
  version: number;
  onboarded: boolean;
  user: { name: string; tier: string };
  challenges: Challenge[];
  deposits: Deposit[];
  reminders: Reminder[];
  achievements: Achievement[];
  activity: ActivityItem[];
}
