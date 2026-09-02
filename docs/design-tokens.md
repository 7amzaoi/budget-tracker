# Budget Tracker — Design Token System
> Extracted from 7 reference screens: Dashboard (light), Dashboard (dark), Transactions, Budgets, Analytics, Financial Goals, Settings

---

## 1. COLOR PALETTE

### Primary Brand
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--primary` | `#6C5CE7` | `#7C6CF0` | Buttons, active nav, links, accent rings |
| `--primary-hover` | `#5A4BD6` | `#8D7DF5` | Button hover |
| `--primary-light` | `#EDE9FE` | `#1E1A3A` | Active nav background tint, badge bg |
| `--primary-foreground` | `#FFFFFF` | `#FFFFFF` | Text on primary bg |

### Semantic Colors
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--income` / `--positive` | `#00B894` | `#00D9A5` | Income amounts, positive % change, income badges |
| `--income-bg` | `#E6F9F3` | `#0A2E24` | Income icon circle bg |
| `--expense` / `--negative` | `#E74C3C` | `#FF6B6B` | Expense amounts, negative % change, expense badges |
| `--expense-bg` | `#FDE8E6` | `#2E0A0A` | Expense icon circle bg |
| `--warning` | `#F59E0B` | `#FBBF24` | "Almost Reached" pills, warning states |
| `--warning-bg` | `#FEF3C7` | `#2E2A0A` | Warning badge bg |
| `--info` | `#3B82F6` | `#60A5FA` | Info icons, net balance icon |
| `--info-bg` | `#EBF2FE` | `#0A1A2E` | Info icon circle bg |

### Surface / Background
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--bg-page` | `#F5F5FA` | `#0B0B12` | Page background |
| `--bg-card` | `#FFFFFF` | `#13131F` | Card surfaces |
| `--bg-card-hover` | `#FAFAFD` | `#1A1A2E` | Card hover state |
| `--bg-sidebar` | `#FFFFFF` | `#0F0F1A` | Sidebar bg |
| `--bg-input` | `#FFFFFF` | `#1A1A2E` | Input field bg |
| `--bg-elevated` | `#FFFFFF` | `#1E1E30` | Dropdowns, popovers |

### Text
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--text-primary` | `#111827` | `#F1F1F6` | Headings, primary content |
| `--text-secondary` | `#6B7280` | `#8B8BA3` | Subtitles, labels, descriptions |
| `--text-muted` | `#9CA3AF` | `#5A5A72` | Placeholders, timestamps, captions |
| `--text-on-primary` | `#FFFFFF` | `#FFFFFF` | Text on purple buttons |

### Border / Divider
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--border` | `#E5E7EB` | `#1E1E30` | Card borders, dividers |
| `--border-light` | `#F0F0F5` | `#16162A` | Subtle dividers |
| `--ring` | `#6C5CE7` | `#7C6CF0` | Focus ring color |

---

## 2. CHART CATEGORICAL PALETTE
Used consistently across donut, bar, line charts (in this order):

| Index | Color | Category Assignment |
|-------|-------|---------------------|
| 0 | `#6C5CE7` | Food & Dining |
| 1 | `#3B82F6` | Transportation |
| 2 | `#00B894` | Shopping |
| 3 | `#F59E0B` | Bills & Utilities |
| 4 | `#E74C3C` | Entertainment |
| 5 | `#06B6D4` | Health & Fitness |
| 6 | `#9CA3AF` | Others |

### Goal Progress Colors
| Color | Usage |
|-------|-------|
| `#3B82F6` | Emergency Fund, Dream Vacation, Education |
| `#00B894` | New Laptop |
| `#F59E0B` | New Car |
| `#E74C3C` | Home Down Payment (behind/low %) |

### Chart-Specific Tokens
| Token | Value | Usage |
|-------|-------|-------|
| `--chart-grid` | Light: `#F0F0F5` / Dark: `#1E1E30` | Grid lines |
| `--chart-axis-text` | Light: `#9CA3AF` / Dark: `#5A5A72` | Axis labels |
| `--chart-tooltip-bg` | Light: `#FFFFFF` / Dark: `#1E1E30` | Tooltip background |
| `--chart-tooltip-border` | Light: `#E5E7EB` / Dark: `#2A2A3E` | Tooltip border |
| `--chart-area-income` | `rgba(0,184,148,0.15)` | Income area fill |
| `--chart-area-expense` | `rgba(231,76,60,0.15)` | Expense area fill |

---

## 3. TYPOGRAPHY SCALE

| Token | Size | Weight | Line-height | Usage |
|-------|------|--------|-------------|-------|
| `--text-page-title` | 28px (1.75rem) | 700 (bold) | 1.2 | "Dashboard", "Transactions", "Analytics" |
| `--text-section-title` | 18px (1.125rem) | 600 (semibold) | 1.3 | "Spending Overview", "Budget Categories" |
| `--text-card-title` | 14px (0.875rem) | 500 (medium) | 1.4 | "Total Balance", "Monthly Income" |
| `--text-kpi-number` | 28px (1.75rem) | 700 (bold) | 1.1 | "$28,745.60", "$6,540.00" |
| `--text-kpi-number-lg` | 36px (2.25rem) | 700 (bold) | 1.1 | Large donut center numbers |
| `--text-body` | 14px (0.875rem) | 400 (regular) | 1.5 | General body text, descriptions |
| `--text-label` | 13px (0.8125rem) | 500 (medium) | 1.4 | Form labels, table headers |
| `--text-caption` | 12px (0.75rem) | 400 (regular) | 1.4 | Timestamps, "vs last month", % change |
| `--text-badge` | 12px (0.75rem) | 500 (medium) | 1 | "On Track", "Almost Reached", "Completed" |
| `--text-nav` | 14px (0.875rem) | 500 (medium) | 1.4 | Sidebar nav items |
| `--text-subtitle` | 14px (0.875rem) | 400 (regular) | 1.5 | Page subtitles ("Here's what's happening...") |

### Font Families
| Token | Value | Usage |
|-------|-------|-------|
| `--font-en` | `'Inter', system-ui, sans-serif` | All English text |
| `--font-ar` | `'IBM Plex Sans Arabic', system-ui, sans-serif` | All Arabic text |
| `--font-mono` | `'JetBrains Mono', monospace` | Code/number tabular (if needed) |

---

## 4. SPACING & LAYOUT

### Spacing Scale
| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Tight inline gaps |
| `--space-2` | 8px | Icon-to-text gap, small padding |
| `--space-3` | 12px | Compact card padding |
| `--space-4` | 16px | Standard inner padding |
| `--space-5` | 20px | Card padding (common) |
| `--space-6` | 24px | Card grid gap, section padding |
| `--space-8` | 32px | Section gap, large padding |
| `--space-10` | 40px | Page-level section spacing |

### Layout Dimensions
| Token | Value | Usage |
|-------|-------|-------|
| `--sidebar-width` | 220px | Sidebar width |
| `--sidebar-collapsed` | 72px | Sidebar collapsed (if implemented) |
| `--topbar-height` | 64px | Top bar height |
| `--content-max-width` | 1440px | Max content width |
| `--card-grid-gap` | 24px | Gap between cards in grids |
| `--kpi-card-height` | ~110px | KPI stat cards |

---

## 5. BORDER RADIUS SCALE

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 8px | Buttons, input fields, badges, small elements |
| `--radius-md` | 12px | Cards, dialogs, dropdowns |
| `--radius-lg` | 16px | Large cards, hero sections |
| `--radius-xl` | 20px | Main content cards on Dashboard |
| `--radius-full` | 9999px | Avatars, pills, fully-rounded badges, progress rings |

---

## 6. SHADOW / ELEVATION

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--shadow-card` | `0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)` | `0 1px 3px rgba(0,0,0,0.3)` | Default card shadow |
| `--shadow-card-hover` | `0 4px 12px rgba(0,0,0,0.08)` | `0 4px 12px rgba(0,0,0,0.4)` | Card hover state |
| `--shadow-dropdown` | `0 8px 24px rgba(0,0,0,0.12)` | `0 8px 24px rgba(0,0,0,0.5)` | Dropdowns, popovers |
| `--shadow-sidebar` | `1px 0 3px rgba(0,0,0,0.04)` | `1px 0 3px rgba(0,0,0,0.3)` | Sidebar right edge |

*Note: Dark mode cards rely more on border (`--border`) than shadow for separation.*

---

## 7. ICON SYSTEM

### Base Set: lucide-react
All icons wrapped in `<AnimatedIcon>` component for consistent hover/tap micro-animation.

### Icon-to-Category Mapping (from reference screens)
| Category | Lucide Icon | Icon BG Color |
|----------|-------------|---------------|
| Food & Dining | `Utensils` | `#6C5CE7` bg circle |
| Transportation | `Car` | `#3B82F6` bg circle |
| Shopping | `ShoppingBag` | `#00B894` bg circle |
| Bills & Utilities | `Zap` | `#F59E0B` bg circle |
| Entertainment | `Music` | `#E74C3C` bg circle |
| Health & Fitness | `Heart` | `#06B6D4` bg circle |
| Cafe & Restaurants | `Coffee` | `#E74C3C` bg circle |
| Travel | `Plane` | `#3B82F6` bg circle |
| Investments | `TrendingUp` | `#00B894` bg circle |

### KPI Card Icons
| KPI | Icon | Circle BG |
|-----|------|-----------|
| Total Balance | `Wallet` | `#6C5CE7` (primary purple) |
| Monthly Income | `ArrowDownCircle` | `#00B894` (green) |
| Monthly Expenses | `ArrowUpCircle` | `#E74C3C` (red) |
| Net Balance | `TrendingUp` | `#3B82F6` (blue) |
| Transactions Count | `FileText` | `#6C5CE7` (purple) |
| Savings Rate | `PieChart` | `#6C5CE7` (purple) |

### Icon Circle Pattern
```
Size: 40×40px (KPI cards), 36×36px (list items), 32×32px (small)
Border-radius: full (circle)
Background: category color at 15% opacity (light) / 20% opacity (dark)
Icon color: category color at full saturation
Icon stroke-width: 1.75
```

---

## 8. STATUS PILLS / BADGES

| State | BG (Light) | Text (Light) | BG (Dark) | Text (Dark) |
|-------|------------|--------------|-----------|-------------|
| On Track | `#E6F9F3` | `#00B894` | `#0A2E24` | `#00D9A5` |
| Almost Reached | `#FEF3C7` | `#F59E0B` | `#2E2A0A` | `#FBBF24` |
| Over Budget | `#FDE8E6` | `#E74C3C` | `#2E0A0A` | `#FF6B6B` |
| Completed | `#E6F9F3` | `#00B894` | `#0A2E24` | `#00D9A5` |
| Income (badge) | `#E6F9F3` | `#00B894` | `#0A2E24` | `#00D9A5` |
| Expense (badge) | `#FDE8E6` | `#E74C3C` | `#2E0A0A` | `#FF6B6B` |
| Connected | `#E6F9F3` | `#00B894` | `#0A2E24` | `#00D9A5` |
| Enabled | `#EDE9FE` | `#6C5CE7` | `#1E1A3A` | `#7C6CF0` |
| Premium Plan | `#EDE9FE` | `#6C5CE7` | `#1E1A3A` | `#7C6CF0` |

```
Pill padding: 4px 10px
Border-radius: 9999px (fully rounded)
Font: 12px / 500 weight
```

---

## 9. COMPONENT INVENTORY

### A. KPI Stat Card
- White card, rounded-xl (16–20px)
- Left: colored icon circle (40px)
- Right: label (text-card-title), value (text-kpi-number), % change (text-caption, green/red arrow), optional sparkline at bottom
- Grid: 4 across on desktop, 2 on tablet, 1 on mobile

### B. Donut/Pie Chart Card
- Card with title + optional date selector dropdown
- Recharts `<PieChart>` with center label (total amount + "Total Expenses/Spending")
- Legend to the right: color dot + category + amount + percentage
- Tooltip on hover with amount

### C. Line/Area Chart Card
- Card with title + time-range dropdown (Daily/Weekly/Monthly)
- Dual-line (income green, expenses red) with subtle area fills
- Grid lines at regular intervals, axis labels in muted text
- Tooltip card on hover showing date + values

### D. Bar Chart Card
- Card with title + time-range dropdown
- Grouped or stacked bars with rounded tops (border-radius ~4px on top)
- Highlighted current month bar
- Tooltip on hover

### E. Circular Progress Ring
- SVG circle, ~80px diameter for budget cards, ~140px for main donut
- Track: `--border-light` color
- Fill: `--primary` (purple) stroke with `stroke-linecap: round`
- Center: percentage text (bold)
- Animation: stroke-dashoffset draw-in on mount

### F. Budget Category Card
- Card with icon + name + status pill + edit icon
- Circular progress ring (left)
- Stats column: Spent / Budget / Remaining
- Remaining in green text
- Grid: 3 across on desktop

### G. Transaction List Row
- Date + time (left), Merchant logo circle + name + subtitle, Category with icon, Account, Payment method with card brand, Amount (colored), Status pill, Actions (⋯ menu)
- Alternating or clean white rows with subtle hover

### H. Financial Goal Card
- Icon circle + name + kebab menu
- Large current amount + "of $X" target
- Horizontal progress bar (colored per goal)
- Percentage label (right)
- Target date + Monthly contribution row
- "+ Add Money" button at bottom (text-primary style)

### I. Insight/Tip Callout Card
- Light-icon circle (left) + bold title line + body text
- Sometimes has an arrow/link ("View details →", "Review Budget →")
- Used in Budget Insights, Financial Insights panels

### J. Sidebar Navigation
- Logo block: "B" icon (rounded purple square) + "Budget Tracker" text
- Nav items: icon + label, 14px medium weight
- Active: purple text, purple left border (3px), light purple bg tint
- Inactive: gray text, transparent bg
- Hover: subtle bg tint
- Bottom section: Settings, Help & Support (separated by divider)
- User footer: avatar (36px circle) + name + email + chevron dropdown

### K. Top Bar
- Search input: icon + "Search anything..." + ⌘K badge
- Notification bell with count badge (red circle)
- User avatar
- "+ Add Transaction" primary CTA button (purple, rounded)

### L. Filter/Sort Bar (Transactions, Budgets)
- Search input, date range picker, category dropdown, account dropdown, type toggle, more filters button
- All with consistent border/radius styling
- Export button (outline style), Sort button

### M. Pagination
- "Showing X to Y of Z" text
- Page number buttons (active: purple bg, inactive: outlined)
- Prev/Next arrows
- "10 per page" dropdown

### N. Settings Sub-Navigation
- Vertical nav within settings page
- Active: purple text + purple bg tint + left border
- Icons + label + description

### O. Form Elements
- Input: border, rounded-sm, focus ring in primary
- Select dropdown: same styling
- Toggle/Switch: primary purple when active
- Save button: primary purple CTA

---

## 10. SIDEBAR STRUCTURE (exact order from references)

```
[Logo] Budget Tracker

Dashboard
Transactions
Wallet
Budgets
Goals
Analytics
Reports

--- (divider, near bottom) ---

Settings
Help & Support

--- (user block) ---
[Avatar] Alex Johnson
alex.johnson@mail.com [chevron]
```

---

## 11. RESPONSIVE BREAKPOINTS

| Name | Min-width | Notes |
|------|-----------|-------|
| `mobile` | 0 | Stack everything, hide sidebar (sheet drawer) |
| `tablet` | 768px | 2-col grids, collapsible sidebar |
| `desktop` | 1024px | Full layout as per reference |
| `wide` | 1440px | Max content width reached |

---

## 12. RTL CONSIDERATIONS

- Sidebar flips to right side
- All `margin-left` / `padding-left` → use Tailwind logical properties (`ms-`, `me-`, `ps-`, `pe-`)
- Directional icons (arrows, chevrons) flip via `[dir="rtl"] .icon-directional { transform: scaleX(-1) }`
- Non-directional icons (chart, wallet, settings) do NOT flip
- Currency numbers remain LTR (`direction: ltr; unicode-bidi: embed`) even in Arabic
- Text alignment follows `text-start` / `text-end` (not `text-left` / `text-right`)
- Progress bars fill direction mirrors
