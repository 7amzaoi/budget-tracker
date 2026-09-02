/**
 * Budget Tracker — Design Tokens (TypeScript)
 * Used by Recharts, GSAP, and components that need token values in JS.
 */

export const colors = {
  primary: { DEFAULT: '#6C5CE7', hover: '#5A4BD6', light: '#EDE9FE', foreground: '#FFFFFF' },
  income: { DEFAULT: '#00B894', bg: '#E6F9F3' },
  expense: { DEFAULT: '#E74C3C', bg: '#FDE8E6' },
  warning: { DEFAULT: '#F59E0B', bg: '#FEF3C7' },
  info: { DEFAULT: '#3B82F6', bg: '#EBF2FE' },
} as const;

export const chartPalette = [
  '#6C5CE7', '#3B82F6', '#00B894', '#F59E0B', '#E74C3C', '#06B6D4', '#9CA3AF',
] as const;

export type CategoryKey =
  | 'food-dining' | 'transportation' | 'shopping' | 'bills-utilities'
  | 'entertainment' | 'health-fitness' | 'cafe-restaurants' | 'travel'
  | 'investments' | 'income' | 'others';

export interface CategoryConfig {
  label: string; labelAr: string; icon: string; color: string;
}

export const categories: Record<CategoryKey, CategoryConfig> = {
  'food-dining':      { label: 'Food & Dining',      labelAr: 'طعام ومطاعم',    icon: 'Utensils',       color: '#6C5CE7' },
  'transportation':   { label: 'Transportation',      labelAr: 'مواصلات',         icon: 'Car',            color: '#3B82F6' },
  'shopping':         { label: 'Shopping',             labelAr: 'تسوق',            icon: 'ShoppingBag',    color: '#00B894' },
  'bills-utilities':  { label: 'Bills & Utilities',   labelAr: 'فواتير وخدمات',   icon: 'Zap',            color: '#F59E0B' },
  'entertainment':    { label: 'Entertainment',        labelAr: 'ترفيه',           icon: 'Music',          color: '#E74C3C' },
  'health-fitness':   { label: 'Health & Fitness',    labelAr: 'صحة ولياقة',      icon: 'Heart',          color: '#06B6D4' },
  'cafe-restaurants': { label: 'Cafe & Restaurants',  labelAr: 'مقاهي ومطاعم',    icon: 'Coffee',         color: '#E74C3C' },
  'travel':           { label: 'Travel',               labelAr: 'سفر',             icon: 'Plane',          color: '#3B82F6' },
  'investments':      { label: 'Investments',          labelAr: 'استثمارات',       icon: 'TrendingUp',     color: '#00B894' },
  'income':           { label: 'Income',               labelAr: 'دخل',             icon: 'DollarSign',     color: '#00B894' },
  'others':           { label: 'Others',               labelAr: 'أخرى',            icon: 'MoreHorizontal', color: '#9CA3AF' },
};

export type DebtType = 'credit-card' | 'personal-loan' | 'mortgage' | 'auto-loan' | 'student-loan' | 'other';

export const debtTypes: Record<DebtType, { label: string; labelAr: string; icon: string; color: string }> = {
  'credit-card':   { label: 'Credit Card',   labelAr: 'بطاقة ائتمان', icon: 'CreditCard',    color: '#E74C3C' },
  'personal-loan': { label: 'Personal Loan', labelAr: 'قرض شخصي',     icon: 'Banknote',      color: '#3B82F6' },
  'mortgage':      { label: 'Mortgage',       labelAr: 'رهن عقاري',    icon: 'Home',          color: '#6C5CE7' },
  'auto-loan':     { label: 'Auto Loan',      labelAr: 'قرض سيارة',    icon: 'Car',           color: '#F59E0B' },
  'student-loan':  { label: 'Student Loan',   labelAr: 'قرض تعليمي',   icon: 'GraduationCap', color: '#06B6D4' },
  'other':         { label: 'Other',           labelAr: 'أخرى',         icon: 'FileText',      color: '#9CA3AF' },
};

export const goalColors = ['#3B82F6', '#00B894', '#F59E0B', '#6C5CE7', '#E74C3C', '#06B6D4'] as const;

export const motion = {
  enterDuration: 0.6,
  staggerDelay: 0.08,
  counterDuration: 1.2,
  chartDrawDuration: 1.0,
  ease: 'power2.out',
  hoverEase: 'power3.out',
} as const;
