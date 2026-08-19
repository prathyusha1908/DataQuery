import type {
  Conversation,
  DashboardData,
  DataSource,
  HistoryEntry,
  QueryResult,
  SavedQuery,
  User,
} from "@/types";

export const DEMO_USER: User = {
  id: "usr_001",
  name: "Alex Rivera",
  email: "demo@dataquery.ai",
  company: "Northwind Retail Group",
  role: "analyst",
  createdAt: "2025-11-02T09:12:00.000Z",
};

export const dataSources: DataSource[] = [
  {
    id: "ds_pg_sales",
    name: "Production Postgres — Sales",
    type: "postgres",
    status: "connected",
    tables: 18,
    rows: 2_418_402,
    lastSyncedAt: "2026-08-16T03:40:00.000Z",
    host: "sales-db.internal:5432",
  },
  {
    id: "ds_snowflake_wh",
    name: "Snowflake Warehouse",
    type: "snowflake",
    status: "connected",
    tables: 42,
    rows: 18_902_113,
    lastSyncedAt: "2026-08-15T22:05:00.000Z",
    host: "nwg-prod.eu-west-1",
  },
  {
    id: "ds_mysql_crm",
    name: "CRM Replica (MySQL)",
    type: "mysql",
    status: "syncing",
    tables: 9,
    rows: 384_220,
    lastSyncedAt: "2026-08-16T04:12:00.000Z",
    host: "crm-replica.internal:3306",
  },
  {
    id: "ds_csv_marketing",
    name: "marketing_spend_2026.csv",
    type: "csv",
    status: "connected",
    tables: 1,
    rows: 12_480,
    lastSyncedAt: "2026-08-14T10:31:00.000Z",
  },
  {
    id: "ds_bq_events",
    name: "BigQuery Product Events",
    type: "bigquery",
    status: "error",
    tables: 6,
    rows: 51_204_990,
    lastSyncedAt: "2026-08-11T18:00:00.000Z",
    host: "nwg-analytics.events",
  },
];

export const DEFAULT_DATA_SOURCE_ID = "ds_pg_sales";

const monthly = [
  { month: "Jan", revenue: 812_400, orders: 4_120, prevYear: 701_300 },
  { month: "Feb", revenue: 774_900, orders: 3_980, prevYear: 688_100 },
  { month: "Mar", revenue: 908_250, orders: 4_610, prevYear: 749_500 },
  { month: "Apr", revenue: 961_700, orders: 4_845, prevYear: 803_200 },
  { month: "May", revenue: 1_042_300, orders: 5_190, prevYear: 851_900 },
  { month: "Jun", revenue: 1_118_600, orders: 5_512, prevYear: 902_450 },
  { month: "Jul", revenue: 1_204_880, orders: 5_940, prevYear: 948_700 },
  { month: "Aug", revenue: 1_286_450, orders: 6_205, prevYear: 981_000 },
  { month: "Sep", revenue: 1_150_200, orders: 5_640, prevYear: 933_400 },
  { month: "Oct", revenue: 1_298_700, orders: 6_320, prevYear: 1_012_800 },
  { month: "Nov", revenue: 1_512_900, orders: 7_180, prevYear: 1_188_600 },
  { month: "Dec", revenue: 1_684_300, orders: 7_940, prevYear: 1_301_450 },
];

export const monthlyRevenue = monthly;

export const dashboardData: DashboardData = {
  kpis: [
    { label: "Total Revenue (YTD)", value: "$13.76M", delta: 18.4, hint: "vs. same period 2025" },
    { label: "Orders", value: "67,482", delta: 11.2, hint: "All channels" },
    { label: "Avg. Order Value", value: "$203.94", delta: 6.5, hint: "Blended AOV" },
    { label: "Active Customers", value: "24,918", delta: -2.1, hint: "Purchased in last 90 days" },
  ],
  revenueTrend: monthly.map(({ month, revenue, orders }) => ({ month, revenue, orders })),
  categoryMix: [
    { category: "Electronics", revenue: 4_920_400 },
    { category: "Home & Kitchen", revenue: 3_115_800 },
    { category: "Apparel", revenue: 2_408_900 },
    { category: "Sports & Outdoors", revenue: 1_884_300 },
    { category: "Beauty", revenue: 1_432_200 },
  ],
  topProducts: [
    { product: "Aurora Noise-Cancelling Headphones", revenue: 1_284_500, units: 5_138 },
    { product: "Vertex 4K Monitor 32\"", revenue: 1_102_300, units: 2_204 },
    { product: "Nimbus Espresso Machine", revenue: 964_800, units: 3_216 },
    { product: "Orbit Smart Watch Series 5", revenue: 848_950, units: 4_244 },
    { product: "Trail Pro Hiking Backpack", revenue: 612_400, units: 6_124 },
  ],
  regionSplit: [
    { region: "North America", revenue: 6_104_200 },
    { region: "Europe", revenue: 4_338_900 },
    { region: "APAC", revenue: 2_211_700 },
    { region: "LATAM", revenue: 1_106_800 },
  ],
  recentQueries: [],
};

interface DemoAnswer {
  id: string;
  question: string;
  keywords: string[];
  answer: string;
  insights: string[];
  result: QueryResult;
}

const base = {
  dataSourceId: DEFAULT_DATA_SOURCE_ID,
};

export const demoAnswers: DemoAnswer[] = [
  {
    id: "total_revenue",
    question: "What is our total revenue this year?",
    keywords: ["total revenue", "revenue this year", "how much revenue", "sales total"],
    answer:
      "Total revenue for 2026 year-to-date is **$13.76M** across 67,482 orders — up **18.4%** versus the same period in 2025. Growth is accelerating: the last three months alone contributed $4.5M (32.6% of the annual total).",
    insights: [
      "Q4 is pacing 24% above Q3 with December as the single largest month ($1.68M).",
      "Average order value rose from $191 to $204, so growth is partly price/mix driven, not just volume.",
      "August was the strongest non-holiday month, driven by the back-to-school Electronics push.",
    ],
    result: {
      ...base,
      sql: `SELECT
  DATE_TRUNC('month', o.order_date) AS month,
  SUM(oi.quantity * oi.unit_price) AS revenue,
  COUNT(DISTINCT o.order_id)       AS orders
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_date >= DATE '2026-01-01'
  AND o.status = 'completed'
GROUP BY 1
ORDER BY 1;`,
      columns: [
        { key: "month", label: "Month", type: "string" },
        { key: "revenue", label: "Revenue", type: "currency" },
        { key: "orders", label: "Orders", type: "number" },
      ],
      rows: monthly.map((m) => ({ month: m.month, revenue: m.revenue, orders: m.orders })),
      chart: {
        type: "area",
        xKey: "month",
        series: [{ key: "revenue", label: "Revenue" }],
        title: "Monthly revenue, 2026 YTD",
      },
      kpis: [
        { label: "Total Revenue", value: "$13.76M", delta: 18.4 },
        { label: "Orders", value: "67,482", delta: 11.2 },
        { label: "Avg Order Value", value: "$203.94", delta: 6.5 },
      ],
      rowCount: 12,
      executionMs: 214,
    },
  },
  {
    id: "top_products",
    question: "Show me the top 5 products by revenue",
    keywords: ["top 5 product", "top products", "best selling product", "best-selling"],
    answer:
      "The top 5 products generated **$4.81M**, which is **35%** of total revenue. Aurora Noise-Cancelling Headphones lead with **$1.28M** from 5,138 units.",
    insights: [
      "Electronics occupy 4 of the top 5 slots — the catalogue is highly concentrated.",
      "Vertex 4K Monitor has the highest revenue per unit ($500) but the lowest unit volume of the group.",
      "Trail Pro Backpack sells the most units (6,124) at the lowest price point — a good bundling anchor.",
    ],
    result: {
      ...base,
      sql: `SELECT
  p.product_name,
  SUM(oi.quantity * oi.unit_price) AS revenue,
  SUM(oi.quantity)                 AS units_sold
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id
JOIN orders   o ON o.order_id   = oi.order_id
WHERE o.order_date >= DATE '2026-01-01'
  AND o.status = 'completed'
GROUP BY p.product_name
ORDER BY revenue DESC
LIMIT 5;`,
      columns: [
        { key: "product", label: "Product", type: "string" },
        { key: "revenue", label: "Revenue", type: "currency" },
        { key: "units", label: "Units Sold", type: "number" },
      ],
      rows: dashboardData.topProducts.map((p) => ({
        product: p.product,
        revenue: p.revenue,
        units: p.units,
      })),
      chart: {
        type: "bar",
        xKey: "product",
        series: [{ key: "revenue", label: "Revenue" }],
        title: "Top 5 products by revenue",
      },
      kpis: [
        { label: "Top-5 Revenue", value: "$4.81M" },
        { label: "Share of Total", value: "35.0%" },
        { label: "Units", value: "20,926" },
      ],
      rowCount: 5,
      executionMs: 168,
    },
  },
  {
    id: "best_month",
    question: "Which month had the highest revenue?",
    keywords: ["highest revenue month", "which month", "best month", "peak month"],
    answer:
      "**December 2026** was the highest-revenue month at **$1.68M** across 7,940 orders — **11.3%** above November and **2.1×** the January baseline.",
    insights: [
      "The Nov–Dec holiday window alone accounts for $3.2M (23% of YTD revenue).",
      "February is the seasonal trough ($774.9K) — a natural window for inventory clearance.",
      "Every month from May onward exceeded $1M, a threshold first crossed in 2026.",
    ],
    result: {
      ...base,
      sql: `SELECT
  TO_CHAR(o.order_date, 'YYYY-MM')  AS month,
  SUM(oi.quantity * oi.unit_price)  AS revenue,
  COUNT(DISTINCT o.order_id)        AS orders
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.status = 'completed'
GROUP BY 1
ORDER BY revenue DESC
LIMIT 12;`,
      columns: [
        { key: "month", label: "Month", type: "string" },
        { key: "revenue", label: "Revenue", type: "currency" },
        { key: "orders", label: "Orders", type: "number" },
      ],
      rows: [...monthly]
        .sort((a, b) => b.revenue - a.revenue)
        .map((m) => ({ month: m.month, revenue: m.revenue, orders: m.orders })),
      chart: {
        type: "bar",
        xKey: "month",
        series: [{ key: "revenue", label: "Revenue" }],
        title: "Revenue by month, ranked",
      },
      kpis: [
        { label: "Best Month", value: "December" },
        { label: "Revenue", value: "$1.68M", delta: 11.3 },
        { label: "Orders", value: "7,940" },
      ],
      rowCount: 12,
      executionMs: 191,
    },
  },
  {
    id: "year_comparison",
    question: "Compare this year's sales to last year",
    keywords: ["compare", "last year", "year over year", "yoy", "vs 2025"],
    answer:
      "2026 revenue is **$13.76M** versus **$11.06M** in 2025 — a **+24.4%** year-over-year increase, with every single month ahead of its 2025 counterpart.",
    insights: [
      "The widest gap is November (+27.3%), driven by an earlier promotional launch.",
      "Growth compounds through the year: H1 is +19.6% YoY while H2 is +28.1%.",
      "Order count grew 11.2% while revenue grew 24.4% — over half of the growth came from higher AOV.",
    ],
    result: {
      ...base,
      sql: `SELECT
  TO_CHAR(o.order_date, 'Mon') AS month,
  SUM(CASE WHEN EXTRACT(YEAR FROM o.order_date) = 2026
           THEN oi.quantity * oi.unit_price END) AS revenue_2026,
  SUM(CASE WHEN EXTRACT(YEAR FROM o.order_date) = 2025
           THEN oi.quantity * oi.unit_price END) AS revenue_2025
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.status = 'completed'
  AND o.order_date >= DATE '2025-01-01'
GROUP BY 1, EXTRACT(MONTH FROM o.order_date)
ORDER BY EXTRACT(MONTH FROM o.order_date);`,
      columns: [
        { key: "month", label: "Month", type: "string" },
        { key: "revenue_2026", label: "2026", type: "currency" },
        { key: "revenue_2025", label: "2025", type: "currency" },
      ],
      rows: monthly.map((m) => ({
        month: m.month,
        revenue_2026: m.revenue,
        revenue_2025: m.prevYear,
      })),
      chart: {
        type: "line",
        xKey: "month",
        series: [
          { key: "revenue_2026", label: "2026" },
          { key: "revenue_2025", label: "2025" },
        ],
        title: "2026 vs 2025 monthly revenue",
      },
      kpis: [
        { label: "2026 Revenue", value: "$13.76M", delta: 24.4 },
        { label: "2025 Revenue", value: "$11.06M" },
        { label: "Absolute Gain", value: "+$2.70M" },
      ],
      rowCount: 12,
      executionMs: 246,
    },
  },
  {
    id: "best_category",
    question: "What's our best performing category?",
    keywords: ["category", "best performing category", "categories"],
    answer:
      "**Electronics** is the strongest category at **$4.92M**, or **35.8%** of total revenue — 58% larger than the runner-up, Home & Kitchen ($3.12M).",
    insights: [
      "Electronics and Home & Kitchen together represent 58.4% of revenue — significant concentration risk.",
      "Beauty is the smallest category by revenue but has the highest repeat-purchase rate in the catalogue.",
      "Sports & Outdoors grew fastest year-over-year (+31%) from a smaller base.",
    ],
    result: {
      ...base,
      sql: `SELECT
  c.category_name,
  SUM(oi.quantity * oi.unit_price) AS revenue,
  COUNT(DISTINCT o.order_id)       AS orders
FROM order_items oi
JOIN products   p ON p.product_id  = oi.product_id
JOIN categories c ON c.category_id = p.category_id
JOIN orders     o ON o.order_id    = oi.order_id
WHERE o.order_date >= DATE '2026-01-01'
  AND o.status = 'completed'
GROUP BY c.category_name
ORDER BY revenue DESC;`,
      columns: [
        { key: "category", label: "Category", type: "string" },
        { key: "revenue", label: "Revenue", type: "currency" },
        { key: "share", label: "Share", type: "percent" },
      ],
      rows: dashboardData.categoryMix.map((c) => ({
        category: c.category,
        revenue: c.revenue,
        share: Number(((c.revenue / 13_761_600) * 100).toFixed(1)),
      })),
      chart: {
        type: "pie",
        xKey: "category",
        series: [{ key: "revenue", label: "Revenue" }],
        title: "Revenue share by category",
      },
      kpis: [
        { label: "Top Category", value: "Electronics" },
        { label: "Revenue", value: "$4.92M", delta: 21.7 },
        { label: "Share of Total", value: "35.8%" },
      ],
      rowCount: 5,
      executionMs: 177,
    },
  },
  {
    id: "top_customers",
    question: "Who are our highest value customers?",
    keywords: ["customer", "highest value customer", "top customers", "vip"],
    answer:
      "The top 10 customers contributed **$1.42M** — **10.3%** of total revenue. Meridian Supply Co. leads with **$248.9K** across 84 orders (average order value of $2,963).",
    insights: [
      "All top-10 accounts are B2B wholesale — a segment worth a dedicated account-management motion.",
      "Lifetime value in this cohort averages $142K, roughly 60× the retail customer average.",
      "Two accounts (Harbor Logistics, Cedar Home Group) have not ordered in 45+ days — churn risk flag.",
    ],
    result: {
      ...base,
      sql: `SELECT
  cu.customer_name,
  SUM(oi.quantity * oi.unit_price)                              AS lifetime_revenue,
  COUNT(DISTINCT o.order_id)                                    AS orders,
  ROUND(SUM(oi.quantity * oi.unit_price)
        / NULLIF(COUNT(DISTINCT o.order_id), 0), 2)             AS avg_order_value
FROM customers  cu
JOIN orders     o  ON o.customer_id = cu.customer_id
JOIN order_items oi ON oi.order_id  = o.order_id
WHERE o.status = 'completed'
GROUP BY cu.customer_name
ORDER BY lifetime_revenue DESC
LIMIT 10;`,
      columns: [
        { key: "customer", label: "Customer", type: "string" },
        { key: "revenue", label: "Lifetime Revenue", type: "currency" },
        { key: "orders", label: "Orders", type: "number" },
        { key: "aov", label: "Avg Order Value", type: "currency" },
      ],
      rows: [
        { customer: "Meridian Supply Co.", revenue: 248_900, orders: 84, aov: 2963 },
        { customer: "Harbor Logistics Ltd.", revenue: 201_450, orders: 61, aov: 3302 },
        { customer: "Cedar Home Group", revenue: 186_200, orders: 77, aov: 2418 },
        { customer: "Vantage Retail Partners", revenue: 164_880, orders: 58, aov: 2843 },
        { customer: "Solstice Outfitters", revenue: 149_300, orders: 92, aov: 1623 },
        { customer: "Bluepeak Electronics", revenue: 138_740, orders: 45, aov: 3083 },
        { customer: "Ridgeway Wholesale", revenue: 121_600, orders: 66, aov: 1842 },
        { customer: "Lumen Office Supply", revenue: 108_950, orders: 71, aov: 1534 },
        { customer: "Atlas Sports Direct", revenue: 54_200, orders: 39, aov: 1390 },
        { customer: "Willow & Co.", revenue: 47_100, orders: 33, aov: 1427 },
      ],
      chart: {
        type: "bar",
        xKey: "customer",
        series: [{ key: "revenue", label: "Lifetime Revenue" }],
        title: "Top 10 customers by lifetime revenue",
      },
      kpis: [
        { label: "Top-10 Revenue", value: "$1.42M" },
        { label: "Share of Total", value: "10.3%" },
        { label: "Avg LTV", value: "$142.1K" },
      ],
      rowCount: 10,
      executionMs: 302,
    },
  },
];

export const suggestedQuestions = demoAnswers.map((a) => a.question);

export function matchDemoAnswer(question: string): DemoAnswer | undefined {
  const q = question.toLowerCase();
  return demoAnswers.find((a) => a.keywords.some((k) => q.includes(k)));
}

export function fallbackAnswer(question: string): DemoAnswer {
  return {
    id: "fallback",
    question,
    keywords: [],
    answer: `I ran an exploratory aggregate against **Production Postgres — Sales** for "${question}". Here is the monthly revenue and order shape of the dataset, which is the best available answer with the currently connected tables. Connect a richer data source or try one of the suggested questions for a more targeted analysis.`,
    insights: [
      "The orders / order_items / products / customers schema is fully indexed on order_date.",
      "Results are capped at 1,000 rows by the query safety layer.",
      "Only read-only SELECT statements are executed — writes are rejected before execution.",
    ],
    result: {
      ...base,
      sql: `-- Exploratory aggregate generated from your question
SELECT
  TO_CHAR(o.order_date, 'Mon')     AS month,
  SUM(oi.quantity * oi.unit_price) AS revenue,
  COUNT(DISTINCT o.order_id)       AS orders
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_date >= DATE '2026-01-01'
  AND o.status = 'completed'
GROUP BY 1, EXTRACT(MONTH FROM o.order_date)
ORDER BY EXTRACT(MONTH FROM o.order_date)
LIMIT 1000;`,
      columns: [
        { key: "month", label: "Month", type: "string" },
        { key: "revenue", label: "Revenue", type: "currency" },
        { key: "orders", label: "Orders", type: "number" },
      ],
      rows: monthly.map((m) => ({ month: m.month, revenue: m.revenue, orders: m.orders })),
      chart: {
        type: "line",
        xKey: "month",
        series: [{ key: "revenue", label: "Revenue" }],
        title: "Monthly revenue",
      },
      rowCount: 12,
      executionMs: 158,
    },
  };
}

function demoSql(id: string): string {
  return demoAnswers.find((a) => a.id === id)?.result.sql ?? "";
}

export const savedQueries: SavedQuery[] = [
  {
    id: "sq_001",
    title: "Monthly revenue trend",
    question: "What is our total revenue this year?",
    sql: demoSql("total_revenue"),
    dataSourceId: DEFAULT_DATA_SOURCE_ID,
    tags: ["revenue", "trend"],
    createdAt: "2026-07-02T10:14:00.000Z",
    lastRunAt: "2026-08-15T08:02:00.000Z",
  },
  {
    id: "sq_002",
    title: "Top 5 products",
    question: "Show me the top 5 products by revenue",
    sql: demoSql("top_products"),
    dataSourceId: DEFAULT_DATA_SOURCE_ID,
    tags: ["products", "ranking"],
    createdAt: "2026-07-11T14:38:00.000Z",
    lastRunAt: "2026-08-14T17:22:00.000Z",
  },
  {
    id: "sq_003",
    title: "YoY revenue comparison",
    question: "Compare this year's sales to last year",
    sql: demoSql("year_comparison"),
    dataSourceId: "ds_snowflake_wh",
    tags: ["yoy", "executive"],
    createdAt: "2026-08-01T09:05:00.000Z",
  },
  {
    id: "sq_004",
    title: "High-value customer cohort",
    question: "Who are our highest value customers?",
    sql: demoSql("top_customers"),
    dataSourceId: DEFAULT_DATA_SOURCE_ID,
    tags: ["customers", "ltv"],
    createdAt: "2026-08-09T12:44:00.000Z",
    lastRunAt: "2026-08-16T02:11:00.000Z",
  },
];

export const queryHistory: HistoryEntry[] = [
  {
    id: "h_001",
    question: "What is our total revenue this year?",
    sql: demoSql("total_revenue"),
    dataSourceId: DEFAULT_DATA_SOURCE_ID,
    status: "success",
    rowCount: 12,
    executionMs: 214,
    createdAt: "2026-08-16T04:21:00.000Z",
  },
  {
    id: "h_002",
    question: "Which month had the highest revenue?",
    sql: demoSql("best_month"),
    dataSourceId: DEFAULT_DATA_SOURCE_ID,
    status: "success",
    rowCount: 12,
    executionMs: 191,
    createdAt: "2026-08-15T19:03:00.000Z",
  },
  {
    id: "h_003",
    question: "Delete all rows from orders",
    sql: "DELETE FROM orders;",
    dataSourceId: DEFAULT_DATA_SOURCE_ID,
    status: "error",
    rowCount: 0,
    executionMs: 4,
    createdAt: "2026-08-15T16:47:00.000Z",
  },
  {
    id: "h_004",
    question: "Who are our highest value customers?",
    sql: demoSql("top_customers"),
    dataSourceId: DEFAULT_DATA_SOURCE_ID,
    status: "success",
    rowCount: 10,
    executionMs: 302,
    createdAt: "2026-08-14T11:19:00.000Z",
  },
  {
    id: "h_005",
    question: "What's our best performing category?",
    sql: demoSql("best_category"),
    dataSourceId: "ds_snowflake_wh",
    status: "success",
    rowCount: 5,
    executionMs: 177,
    createdAt: "2026-08-13T08:56:00.000Z",
  },
  {
    id: "h_006",
    question: "Compare this year's sales to last year",
    sql: demoSql("year_comparison"),
    dataSourceId: DEFAULT_DATA_SOURCE_ID,
    status: "success",
    rowCount: 12,
    executionMs: 246,
    createdAt: "2026-08-12T15:30:00.000Z",
  },
];

dashboardData.recentQueries = queryHistory.slice(0, 4);

export const conversationHistory: Conversation[] = [
  {
    id: "conv_001",
    title: "Q3 revenue review",
    createdAt: "2026-08-15T09:00:00.000Z",
    updatedAt: "2026-08-15T09:26:00.000Z",
    messageCount: 6,
    messages: [],
  },
  {
    id: "conv_002",
    title: "Product mix deep dive",
    createdAt: "2026-08-13T13:10:00.000Z",
    updatedAt: "2026-08-13T13:44:00.000Z",
    messageCount: 4,
    messages: [],
  },
  {
    id: "conv_003",
    title: "Customer LTV cohorts",
    createdAt: "2026-08-11T16:22:00.000Z",
    updatedAt: "2026-08-11T16:51:00.000Z",
    messageCount: 8,
    messages: [],
  },
];
