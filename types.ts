
export enum Tab {
  EXPENSE = 'EXPENSE',
  OVERVIEW = 'OVERVIEW',
  PROFILE = 'PROFILE'
}

export enum Theme {
  DARK = 'DARK',
  LIGHT = 'LIGHT'
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  category: string;
  subCategory: string;
  amount: number;
  comments?: string;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  avatarUrl: string;
  monthlyBudget: number;
  currency: string;
}

export type ImageSize = '1K' | '2K' | '4K';

export interface GeneratedImage {
  url: string;
  prompt: string;
  timestamp: number;
}
