import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { KpiCard } from "@/components/query/KpiCard";
import { ResultChart } from "@/components/query/ResultChart";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { dashboardService } from "@/services/dashboard.service";
import { formatCurrency, formatNumber, formatRelativeTime } from "@/lib/format";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Analytics Dashboard — DataQuery AI" },
      {
        name: "description",
        content:
          "Revenue, orders, category mix and top products at a glance, refreshed from your connected warehouse.",
      },
      { property: "og:title", content: "Analytics Dashboard — DataQuery AI" },
      {
        property: "og:description",
        content: "KPI cards, revenue trends and product performance in one analytics view.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => dashboardService.get(),
  });

  return (
    <AppShell title="Analytics Dashboard" description="Northwind Retail Group · 2026 YTD">
      {isError && (
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <AlertCircle className="size-8 text-destructive" />
          <p className="text-sm text-muted-foreground">We couldn't load the dashboard.</p>
          <Button onClick={() => void refetch()}>Try again</Button>
        </Card>
      )}

      {isLoading && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      )}

      {data && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.kpis.map((kpi) => (
              <KpiCard key={kpi.label} metric={kpi} />
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ResultChart
                spec={{
                  type: "area",
                  xKey: "month",
                  series: [{ key: "revenue", label: "Revenue" }],
                  title: "Revenue trend (2026)",
                }}
                rows={data.revenueTrend}
              />
            </div>
            <ResultChart
              spec={{
                type: "pie",
                xKey: "category",
                series: [{ key: "revenue", label: "Revenue" }],
                title: "Revenue by category",
              }}
              rows={data.categoryMix}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ResultChart
                spec={{
                  type: "bar",
                  xKey: "product",
                  series: [{ key: "revenue", label: "Revenue" }],
                  title: "Top products by revenue",
                }}
                rows={data.topProducts}
              />
            </div>
            <ResultChart
              spec={{
                type: "bar",
                xKey: "region",
                series: [{ key: "revenue", label: "Revenue" }],
                title: "Revenue by region",
              }}
              rows={data.regionSplit}
            />
          </div>

          <Card className="gap-3 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Recent queries</h3>
              <Link to="/history" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-border">
              {data.recentQueries.map((entry) => (
                <div key={entry.id} className="flex items-center gap-3 py-2.5">
                  <Badge
                    variant={entry.status === "success" ? "secondary" : "destructive"}
                    className="shrink-0"
                  >
                    {entry.status}
                  </Badge>
                  <p className="min-w-0 flex-1 truncate text-sm">{entry.question}</p>
                  <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                    {formatNumber(entry.rowCount)} rows · {entry.executionMs} ms
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatRelativeTime(entry.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-semibold">
                Total tracked revenue: {formatCurrency(13_761_600, true)}
              </h3>
              <p className="text-sm text-muted-foreground">
                Ask a follow-up question in natural language to dig deeper.
              </p>
            </div>
            <Button asChild>
              <Link to="/chat">
                Open AI Chat <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
