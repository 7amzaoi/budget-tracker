import { createClient } from "@/lib/supabase/client";

/**
 * Seeds demo data for a new user. Called once on first login when no transactions exist.
 */
export async function seedDemoData(userId: string) {
  const supabase = createClient();

  // Check if user already has data
  const { count } = await supabase
    .from("transactions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (count && count > 0) return; // Already seeded

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  // ── Accounts ──
  const { data: accounts } = await supabase
    .from("accounts")
    .insert([
      { user_id: userId, name: "Chase Checking", institution: "Chase", last4: "4587", type: "checking", balance: 24810.5, is_connected: true },
      { user_id: userId, name: "Bank of America", institution: "Bank of America", last4: "1234", type: "savings", balance: 15000.0, is_connected: true },
      { user_id: userId, name: "Wells Fargo", institution: "Wells Fargo", last4: "5678", type: "credit_card", balance: -2500.0, is_connected: true },
    ])
    .select();

  const accountId = accounts?.[0]?.id;

  // ── Transactions (last 30 days) ──
  const txns = [
    { merchant: "Salary", category: "income", amount: 3800, direction: "income" as const, payment_method: "Direct Deposit", daysAgo: 1 },
    { merchant: "Amazon", category: "shopping", amount: 79.99, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 2 },
    { merchant: "Starbucks", category: "cafe-restaurants", amount: 5.45, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 3 },
    { merchant: "Uber Ride", category: "transportation", amount: 18.75, direction: "expense" as const, payment_method: "Mastercard .... 3344", daysAgo: 4 },
    { merchant: "Netflix", category: "entertainment", amount: 15.99, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 5 },
    { merchant: "Carrefour", category: "food-dining", amount: 64.3, direction: "expense" as const, payment_method: "Mastercard .... 3344", daysAgo: 6 },
    { merchant: "Rent Payment", category: "bills-utilities", amount: 1200, direction: "expense" as const, payment_method: "Online Transfer", daysAgo: 7 },
    { merchant: "Electricity Bill", category: "bills-utilities", amount: 85.4, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 8 },
    { merchant: "Apple", category: "shopping", amount: 3.99, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 9 },
    { merchant: "The Italian Kitchen", category: "cafe-restaurants", amount: 42.8, direction: "expense" as const, payment_method: "Mastercard .... 3344", daysAgo: 10 },
    { merchant: "Gym Membership", category: "health-fitness", amount: 45.0, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 11 },
    { merchant: "Spotify", category: "entertainment", amount: 9.99, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 12 },
    { merchant: "Gas Station", category: "transportation", amount: 55.0, direction: "expense" as const, payment_method: "Mastercard .... 3344", daysAgo: 13 },
    { merchant: "Freelance Work", category: "income", amount: 1500, direction: "income" as const, payment_method: "Bank Transfer", daysAgo: 14 },
    { merchant: "Whole Foods", category: "food-dining", amount: 92.15, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 15 },
    { merchant: "Phone Bill", category: "bills-utilities", amount: 75.0, direction: "expense" as const, payment_method: "Online Transfer", daysAgo: 16 },
    { merchant: "Clothing Store", category: "shopping", amount: 120.5, direction: "expense" as const, payment_method: "Mastercard .... 3344", daysAgo: 17 },
    { merchant: "Uber Eats", category: "food-dining", amount: 28.9, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 18 },
    { merchant: "Movie Tickets", category: "entertainment", amount: 24.0, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 20 },
    { merchant: "Pharmacy", category: "health-fitness", amount: 18.5, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 22 },
    { merchant: "Internet Bill", category: "bills-utilities", amount: 59.99, direction: "expense" as const, payment_method: "Online Transfer", daysAgo: 23 },
    { merchant: "Grocery Store", category: "food-dining", amount: 156.2, direction: "expense" as const, payment_method: "Mastercard .... 3344", daysAgo: 25 },
    { merchant: "Parking", category: "transportation", amount: 12.0, direction: "expense" as const, payment_method: "Cash", daysAgo: 26 },
    { merchant: "Coffee Shop", category: "cafe-restaurants", amount: 8.75, direction: "expense" as const, payment_method: "Visa .... 2256", daysAgo: 27 },
    { merchant: "Side Project", category: "income", amount: 750, direction: "income" as const, payment_method: "PayPal", daysAgo: 28 },
  ];

  await supabase.from("transactions").insert(
    txns.map((t) => {
      const date = new Date();
      date.setDate(date.getDate() - t.daysAgo);
      return {
        user_id: userId,
        account_id: accountId,
        date: date.toISOString(),
        merchant: t.merchant,
        category: t.category,
        amount: t.amount,
        direction: t.direction,
        payment_method: t.payment_method,
        status: "completed" as const,
      };
    })
  );

  // ── Budgets ──
  await supabase.from("budgets").insert([
    { user_id: userId, category: "food-dining", monthly_limit: 600, month: currentMonth },
    { user_id: userId, category: "cafe-restaurants", monthly_limit: 300, month: currentMonth },
    { user_id: userId, category: "transportation", monthly_limit: 300, month: currentMonth },
    { user_id: userId, category: "shopping", monthly_limit: 1000, month: currentMonth },
    { user_id: userId, category: "bills-utilities", monthly_limit: 820, month: currentMonth },
    { user_id: userId, category: "entertainment", monthly_limit: 200, month: currentMonth },
    { user_id: userId, category: "health-fitness", monthly_limit: 250, month: currentMonth },
    { user_id: userId, category: "travel", monthly_limit: 1000, month: currentMonth },
    { user_id: userId, category: "investments", monthly_limit: 1500, month: currentMonth },
  ]);

  // ── Goals ──
  await supabase.from("goals").insert([
    { user_id: userId, name: "Emergency Fund", icon: "Shield", color: "#3B82F6", target_amount: 10000, current_amount: 6250, target_date: "2025-12-31", monthly_contribution: 250 },
    { user_id: userId, name: "Dream Vacation", icon: "Plane", color: "#3B82F6", target_amount: 8000, current_amount: 3450, target_date: "2026-08-15", monthly_contribution: 300 },
    { user_id: userId, name: "New Laptop", icon: "Laptop", color: "#00B894", target_amount: 2500, current_amount: 1200, target_date: "2025-05-30", monthly_contribution: 150 },
    { user_id: userId, name: "New Car", icon: "Car", color: "#F59E0B", target_amount: 25000, current_amount: 8750, target_date: "2027-03-01", monthly_contribution: 500 },
    { user_id: userId, name: "Education", icon: "GraduationCap", color: "#3B82F6", target_amount: 15000, current_amount: 5000, target_date: "2027-09-01", monthly_contribution: 400 },
    { user_id: userId, name: "Home Down Payment", icon: "Home", color: "#E74C3C", target_amount: 36100, current_amount: 3800, target_date: "2028-06-01", monthly_contribution: 600 },
  ]);

  // ── Debts ──
  await supabase.from("debts").insert([
    { user_id: userId, name: "Chase Visa", type: "credit-card", creditor: "Chase", original_balance: 5000, current_balance: 2850, interest_rate: 19.99, minimum_payment: 85, due_day: 15 },
    { user_id: userId, name: "Student Loan", type: "student-loan", creditor: "Federal", original_balance: 35000, current_balance: 28500, interest_rate: 4.5, minimum_payment: 350, due_day: 1 },
    { user_id: userId, name: "Car Loan", type: "auto-loan", creditor: "Capital One", original_balance: 22000, current_balance: 15200, interest_rate: 6.25, minimum_payment: 420, due_day: 20 },
    { user_id: userId, name: "Personal Loan", type: "personal-loan", creditor: "SoFi", original_balance: 8000, current_balance: 4100, interest_rate: 8.99, minimum_payment: 200, due_day: 10 },
  ]);
}
