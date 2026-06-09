import type { CurrencyCode, Category, Role, SplitMode, GroupType } from '@/lib/constants';

// Profile
export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// Trip
export interface Trip {
  id: string;
  name: string;
  description: string | null;
  currency: CurrencyCode;
  group_type: GroupType;
  cover_url: string | null;
  owner_id: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface TripMember {
  id: string;
  trip_id: string;
  user_id: string;
  role: Role;
  joined_at: string;
  profile?: Profile;
}

export interface TripWithMembers extends Trip {
  members: TripMember[];
  member_count: number;
  expense_count?: number;
}

export interface TripWithBalances extends TripWithMembers {
  expense_count: number;
  totalSpent: number;
  userSpent: number;
  userBalance: number;
  kind: 'owed' | 'owe' | 'settled';
}

// Expense
export interface Expense {
  id: string;
  trip_id: string;
  paid_by: string;
  name: string;
  amount: number;
  category: Category;
  date: string;
  receipt_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  last_edited_by: string | null;
  payer?: Profile;
  splits?: ExpenseSplit[];
}

export interface ExpenseSplit {
  id: string;
  expense_id: string;
  user_id: string;
  amount: number;
  split_type: SplitMode;
  profile?: Profile;
}

// Settlement
export interface Settlement {
  id: string;
  trip_id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number;
  settled_at: string;
  stripe_payment_id: string | null;
  created_by: string;
  from_profile?: Profile;
  to_profile?: Profile;
}

// Balance
export interface Balance {
  user_id: string;
  profile?: Profile;
  net: number; // positive = owed money, negative = owes money
  owed: number; // total others owe this person
  owes: number; // total this person owes others
}

export interface Transaction {
  from_user_id: string;
  to_user_id: string;
  amount: number;
  from_profile?: Profile;
  to_profile?: Profile;
}

// Notification
export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

// Subscription
export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: 'free' | 'pro';
  status: string | null;
  current_period_end: string | null;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}

// Form types
export interface CreateTripInput {
  name: string;
  description?: string;
  currency: CurrencyCode;
  cover_url?: string;
}

export interface CreateExpenseInput {
  trip_id: string;
  name: string;
  amount: number;
  category: Category;
  date: string;
  paid_by: string;
  receipt_url?: string;
  notes?: string;
  splits: {
    user_id: string;
    amount: number;
    split_type: SplitMode;
  }[];
}

export interface CreateSettlementInput {
  trip_id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number;
}

// Invite
export interface Invite {
  id: string;
  trip_id: string;
  token: string;
  expires_at: string;
  created_by: string;
  used: boolean;
  used_by: string | null;
}

// Session
export interface Session {
  user: {
    id: string;
    email: string;
    role: string;
    aud: string;
  };
}
