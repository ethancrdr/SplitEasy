export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'CRC', symbol: '₡', name: 'Costa Rican Colon' },
  { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
  { code: 'COP', symbol: '$', name: 'Colombian Peso' },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]['code'];

export const CATEGORIES = [
  'food',
  'travel',
  'accommodation',
  'entertainment',
  'shopping',
  'utilities',
  'health',
  'other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  food: 'Food & Drinks',
  travel: 'Transport',
  accommodation: 'Stay',
  entertainment: 'Fun',
  shopping: 'Shopping',
  utilities: 'Bills',
  health: 'Health',
  other: 'Other',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  food: '🍽️',
  travel: '✈️',
  accommodation: '🏨',
  entertainment: '🎬',
  shopping: '🛍️',
  utilities: '📄',
  health: '💊',
  other: '📦',
};

// Group kinds — SplitEasy works for more than trips.
export const GROUP_TYPES = ['trip', 'household', 'couple', 'event', 'project', 'other'] as const;

export type GroupType = (typeof GROUP_TYPES)[number];

export const GROUP_TYPE_LABELS: Record<GroupType, string> = {
  trip: 'Trip',
  household: 'Household',
  couple: 'Couple',
  event: 'Event',
  project: 'Project',
  other: 'Other',
};

export const GROUP_TYPE_ICONS: Record<GroupType, string> = {
  trip: '✈️',
  household: '🏠',
  couple: '❤️',
  event: '🎉',
  project: '📊',
  other: '📦',
};

export const GROUP_TYPE_DESCRIPTIONS: Record<GroupType, string> = {
  trip: 'Vacations and getaways',
  household: 'Roommates, rent and bills',
  couple: 'Shared life expenses',
  event: 'Parties, weddings, gatherings',
  project: 'Shared goals and budgets',
  other: 'Anything shared',
};

export const ROLES = ['owner', 'admin', 'member'] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
};

export const SPLIT_MODES = ['equal', 'percentage', 'exact', 'shares'] as const;

export type SplitMode = (typeof SPLIT_MODES)[number];

export const SPLIT_MODE_LABELS: Record<SplitMode, string> = {
  equal: 'Equal',
  percentage: 'By Percentage',
  exact: 'Exact Amounts',
  shares: 'By Shares',
};

export const INVITE_EXPIRY_DAYS = 7;

export const FREE_TIER_LIMITS = {
  maxTrips: 3,
  maxMembersPerTrip: 5,
} as const;

export const PRO_PLAN_PRICE = 4.99;

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
