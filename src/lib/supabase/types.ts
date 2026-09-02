export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          avatar_url: string | null;
          currency: string;
          language: 'en' | 'ar';
          theme: 'light' | 'dark' | 'system';
          date_format: string;
          time_format: '12h' | '24h';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          avatar_url?: string | null;
          currency?: string;
          language?: 'en' | 'ar';
          theme?: 'light' | 'dark' | 'system';
          date_format?: string;
          time_format?: '12h' | '24h';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          avatar_url?: string | null;
          currency?: string;
          language?: 'en' | 'ar';
          theme?: 'light' | 'dark' | 'system';
          date_format?: string;
          time_format?: '12h' | '24h';
          updated_at?: string;
        };
      };
      accounts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          institution: string;
          last4: string;
          type: 'checking' | 'savings' | 'credit_card' | 'cash' | 'investment';
          balance: number;
          is_connected: boolean;
          icon: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          institution?: string;
          last4?: string;
          type?: 'checking' | 'savings' | 'credit_card' | 'cash' | 'investment';
          balance?: number;
          is_connected?: boolean;
          icon?: string;
        };
        Update: {
          name?: string;
          institution?: string;
          last4?: string;
          type?: 'checking' | 'savings' | 'credit_card' | 'cash' | 'investment';
          balance?: number;
          is_connected?: boolean;
          icon?: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          account_id: string | null;
          date: string;
          merchant: string;
          merchant_logo: string;
          category: string;
          amount: number;
          direction: 'income' | 'expense';
          payment_method: string;
          payment_icon: string;
          status: 'completed' | 'pending' | 'failed' | 'cancelled';
          notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          account_id?: string | null;
          date?: string;
          merchant: string;
          merchant_logo?: string;
          category?: string;
          amount: number;
          direction: 'income' | 'expense';
          payment_method?: string;
          payment_icon?: string;
          status?: 'completed' | 'pending' | 'failed' | 'cancelled';
          notes?: string;
        };
        Update: {
          account_id?: string | null;
          date?: string;
          merchant?: string;
          merchant_logo?: string;
          category?: string;
          amount?: number;
          direction?: 'income' | 'expense';
          payment_method?: string;
          payment_icon?: string;
          status?: 'completed' | 'pending' | 'failed' | 'cancelled';
          notes?: string;
        };
      };
      budgets: {
        Row: {
          id: string;
          user_id: string;
          category: string;
          monthly_limit: number;
          month: string;
          icon: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category: string;
          monthly_limit: number;
          month: string;
          icon?: string;
        };
        Update: {
          category?: string;
          monthly_limit?: number;
          month?: string;
          icon?: string;
        };
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          icon: string;
          color: string;
          target_amount: number;
          current_amount: number;
          target_date: string | null;
          monthly_contribution: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          icon?: string;
          color?: string;
          target_amount: number;
          current_amount?: number;
          target_date?: string | null;
          monthly_contribution?: number;
        };
        Update: {
          name?: string;
          icon?: string;
          color?: string;
          target_amount?: number;
          current_amount?: number;
          target_date?: string | null;
          monthly_contribution?: number;
        };
      };
      goal_contributions: {
        Row: {
          id: string;
          goal_id: string;
          user_id: string;
          amount: number;
          contributed_at: string;
        };
        Insert: {
          id?: string;
          goal_id: string;
          user_id: string;
          amount: number;
          contributed_at?: string;
        };
        Update: {
          amount?: number;
          contributed_at?: string;
        };
      };
      debts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: 'credit-card' | 'personal-loan' | 'mortgage' | 'auto-loan' | 'student-loan' | 'other';
          creditor: string;
          original_balance: number;
          current_balance: number;
          interest_rate: number;
          minimum_payment: number;
          due_day: number | null;
          start_date: string | null;
          status: 'active' | 'paid_off' | 'delinquent';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          type?: 'credit-card' | 'personal-loan' | 'mortgage' | 'auto-loan' | 'student-loan' | 'other';
          creditor?: string;
          original_balance: number;
          current_balance: number;
          interest_rate?: number;
          minimum_payment?: number;
          due_day?: number | null;
          start_date?: string | null;
          status?: 'active' | 'paid_off' | 'delinquent';
        };
        Update: {
          name?: string;
          type?: 'credit-card' | 'personal-loan' | 'mortgage' | 'auto-loan' | 'student-loan' | 'other';
          creditor?: string;
          original_balance?: number;
          current_balance?: number;
          interest_rate?: number;
          minimum_payment?: number;
          due_day?: number | null;
          start_date?: string | null;
          status?: 'active' | 'paid_off' | 'delinquent';
        };
      };
      debt_payments: {
        Row: {
          id: string;
          debt_id: string;
          user_id: string;
          amount: number;
          paid_at: string;
        };
        Insert: {
          id?: string;
          debt_id: string;
          user_id: string;
          amount: number;
          paid_at?: string;
        };
        Update: {
          amount?: number;
          paid_at?: string;
        };
      };
      monthly_archives: {
        Row: {
          id: string;
          user_id: string;
          month: string;
          total_income: number;
          total_expenses: number;
          net_savings: number;
          savings_rate: number;
          snapshot: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          month: string;
          total_income?: number;
          total_expenses?: number;
          net_savings?: number;
          savings_rate?: number;
          snapshot?: Json;
        };
        Update: {
          total_income?: number;
          total_expenses?: number;
          net_savings?: number;
          savings_rate?: number;
          snapshot?: Json;
        };
      };
      notification_preferences: {
        Row: {
          id: string;
          email_notifications: boolean;
          budget_alerts: boolean;
          spending_alerts: boolean;
          goal_updates: boolean;
          updated_at: string;
        };
        Insert: {
          id: string;
          email_notifications?: boolean;
          budget_alerts?: boolean;
          spending_alerts?: boolean;
          goal_updates?: boolean;
        };
        Update: {
          email_notifications?: boolean;
          budget_alerts?: boolean;
          spending_alerts?: boolean;
          goal_updates?: boolean;
        };
      };
    };
  };
}
