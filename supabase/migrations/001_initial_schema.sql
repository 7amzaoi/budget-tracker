-- ============================================================
-- BUDGET TRACKER — Initial Schema
-- All tables use RLS with user_id = auth.uid() policies
-- ============================================================

-- ── 1. PROFILES ─────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  avatar_url text,
  currency text not null default 'USD',
  language text not null default 'en' check (language in ('en', 'ar')),
  theme text not null default 'light' check (theme in ('light', 'dark', 'system')),
  date_format text not null default 'MMM dd, yyyy',
  time_format text not null default '12h' check (time_format in ('12h', '24h')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── 2. ACCOUNTS ─────────────────────────────────────────────
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  institution text not null default '',
  last4 text default '',
  type text not null default 'checking' check (type in ('checking', 'savings', 'credit_card', 'cash', 'investment')),
  balance numeric(12,2) not null default 0,
  is_connected boolean not null default false,
  icon text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.accounts enable row level security;

create policy "accounts_select" on public.accounts for select using (auth.uid() = user_id);
create policy "accounts_insert" on public.accounts for insert with check (auth.uid() = user_id);
create policy "accounts_update" on public.accounts for update using (auth.uid() = user_id);
create policy "accounts_delete" on public.accounts for delete using (auth.uid() = user_id);

-- ── 3. TRANSACTIONS ─────────────────────────────────────────
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  account_id uuid references public.accounts on delete set null,
  date timestamptz not null default now(),
  merchant text not null,
  merchant_logo text default '',
  category text not null default 'others',
  amount numeric(12,2) not null,
  direction text not null check (direction in ('income', 'expense')),
  payment_method text default '',
  payment_icon text default '',
  status text not null default 'completed' check (status in ('completed', 'pending', 'failed', 'cancelled')),
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.transactions enable row level security;

create policy "transactions_select" on public.transactions for select using (auth.uid() = user_id);
create policy "transactions_insert" on public.transactions for insert with check (auth.uid() = user_id);
create policy "transactions_update" on public.transactions for update using (auth.uid() = user_id);
create policy "transactions_delete" on public.transactions for delete using (auth.uid() = user_id);

create index idx_transactions_user_date on public.transactions (user_id, date desc);
create index idx_transactions_category on public.transactions (user_id, category);

-- ── 4. BUDGETS ──────────────────────────────────────────────
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  category text not null,
  monthly_limit numeric(12,2) not null,
  month text not null, -- format: 'YYYY-MM'
  icon text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, category, month)
);

alter table public.budgets enable row level security;

create policy "budgets_select" on public.budgets for select using (auth.uid() = user_id);
create policy "budgets_insert" on public.budgets for insert with check (auth.uid() = user_id);
create policy "budgets_update" on public.budgets for update using (auth.uid() = user_id);
create policy "budgets_delete" on public.budgets for delete using (auth.uid() = user_id);

-- ── 5. GOALS ────────────────────────────────────────────────
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  icon text default 'Target',
  color text default '#3B82F6',
  target_amount numeric(12,2) not null,
  current_amount numeric(12,2) not null default 0,
  target_date date,
  monthly_contribution numeric(12,2) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.goals enable row level security;

create policy "goals_select" on public.goals for select using (auth.uid() = user_id);
create policy "goals_insert" on public.goals for insert with check (auth.uid() = user_id);
create policy "goals_update" on public.goals for update using (auth.uid() = user_id);
create policy "goals_delete" on public.goals for delete using (auth.uid() = user_id);

-- ── 6. GOAL CONTRIBUTIONS ───────────────────────────────────
create table if not exists public.goal_contributions (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  amount numeric(12,2) not null,
  contributed_at timestamptz not null default now()
);

alter table public.goal_contributions enable row level security;

create policy "goal_contributions_select" on public.goal_contributions for select using (auth.uid() = user_id);
create policy "goal_contributions_insert" on public.goal_contributions for insert with check (auth.uid() = user_id);
create policy "goal_contributions_delete" on public.goal_contributions for delete using (auth.uid() = user_id);

-- ── 7. DEBTS ────────────────────────────────────────────────
create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  type text not null default 'other' check (type in ('credit-card', 'personal-loan', 'mortgage', 'auto-loan', 'student-loan', 'other')),
  creditor text default '',
  original_balance numeric(12,2) not null,
  current_balance numeric(12,2) not null,
  interest_rate numeric(5,2) not null default 0,
  minimum_payment numeric(12,2) not null default 0,
  due_day integer check (due_day >= 1 and due_day <= 31),
  start_date date,
  status text not null default 'active' check (status in ('active', 'paid_off', 'delinquent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.debts enable row level security;

create policy "debts_select" on public.debts for select using (auth.uid() = user_id);
create policy "debts_insert" on public.debts for insert with check (auth.uid() = user_id);
create policy "debts_update" on public.debts for update using (auth.uid() = user_id);
create policy "debts_delete" on public.debts for delete using (auth.uid() = user_id);

-- ── 8. DEBT PAYMENTS ────────────────────────────────────────
create table if not exists public.debt_payments (
  id uuid primary key default gen_random_uuid(),
  debt_id uuid not null references public.debts on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  amount numeric(12,2) not null,
  paid_at timestamptz not null default now()
);

alter table public.debt_payments enable row level security;

create policy "debt_payments_select" on public.debt_payments for select using (auth.uid() = user_id);
create policy "debt_payments_insert" on public.debt_payments for insert with check (auth.uid() = user_id);
create policy "debt_payments_delete" on public.debt_payments for delete using (auth.uid() = user_id);

-- ── 9. MONTHLY ARCHIVE ─────────────────────────────────────
create table if not exists public.monthly_archives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  month text not null, -- format: 'YYYY-MM'
  total_income numeric(12,2) not null default 0,
  total_expenses numeric(12,2) not null default 0,
  net_savings numeric(12,2) not null default 0,
  savings_rate numeric(5,2) not null default 0,
  snapshot jsonb default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, month)
);

alter table public.monthly_archives enable row level security;

create policy "archives_select" on public.monthly_archives for select using (auth.uid() = user_id);
create policy "archives_insert" on public.monthly_archives for insert with check (auth.uid() = user_id);
create policy "archives_update" on public.monthly_archives for update using (auth.uid() = user_id);
create policy "archives_delete" on public.monthly_archives for delete using (auth.uid() = user_id);

-- ── 10. NOTIFICATION PREFERENCES ────────────────────────────
create table if not exists public.notification_preferences (
  id uuid primary key references auth.users on delete cascade,
  email_notifications boolean not null default true,
  budget_alerts boolean not null default true,
  spending_alerts boolean not null default true,
  goal_updates boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.notification_preferences enable row level security;

create policy "notif_prefs_select" on public.notification_preferences for select using (auth.uid() = id);
create policy "notif_prefs_insert" on public.notification_preferences for insert with check (auth.uid() = id);
create policy "notif_prefs_update" on public.notification_preferences for update using (auth.uid() = id);

-- ── HELPER: updated_at trigger ──────────────────────────────
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply to all tables with updated_at
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_accounts_updated_at before update on public.accounts for each row execute function public.set_updated_at();
create trigger set_budgets_updated_at before update on public.budgets for each row execute function public.set_updated_at();
create trigger set_goals_updated_at before update on public.goals for each row execute function public.set_updated_at();
create trigger set_debts_updated_at before update on public.debts for each row execute function public.set_updated_at();
create trigger set_notif_prefs_updated_at before update on public.notification_preferences for each row execute function public.set_updated_at();
