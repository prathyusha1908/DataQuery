import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Database, ShieldCheck, Sparkles, Table2, Upload } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { suggestedQuestions } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DataQuery AI — Ask your data. Get intelligent answers." },
      { name: "description", content: "DataQuery AI turns plain-English business questions into validated SQL, live charts and clear insights from your database." },
      { property: "og:title", content: "DataQuery AI — Ask your data. Get intelligent answers." },
      { property: "og:description", content: "Natural-language analytics: SQL generation, result tables, charts and insights." },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Sparkles, title: "Natural language to SQL", body: "Ask in plain English; the agent plans, writes and validates the SQL before it runs." },
  { icon: Table2, title: "Explained results", body: "Every answer ships with the query, a sortable result table and an exportable CSV." },
  { icon: BarChart3, title: "Automatic visualization", body: "Bar, line, area and pie charts are chosen to match the shape of your result set." },
  { icon: Database, title: "Warehouse connections", body: "Postgres, MySQL, Snowflake and BigQuery, with schema sync and health checks." },
  { icon: Upload, title: "CSV & Excel upload", body: "Drop a spreadsheet and query it seconds later alongside your production data." },
  { icon: ShieldCheck, title: "Read-only by design", body: "Destructive statements are blocked client-side and again on the FastAPI backend." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild><Link to="/login">Sign in</Link></Button>
            <Button size="sm" asChild><Link to="/chat">Live demo</Link></Button>
          </div>
        </div>
      </header>

      <main>
        <section className="grid-backdrop border-b border-border">
          <div className="mx-auto max-w-6xl px-4 py-20 text-center">
            <Badge variant="outline" className="mb-5 gap-1.5">
              <Sparkles className="size-3" /> AI + SQL + Python analytics
            </Badge>
            <h1 className="mx-auto max-w-3xl font-display text-4xl font-semibold leading-tight sm:text-5xl">
              <span className="text-gradient-brand">DataQuery AI</span>
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-lg text-muted-foreground">
              Ask your data. Get intelligent answers.
            </p>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
              Connect a warehouse or upload a spreadsheet, then ask business questions in plain English.
              DataQuery AI generates validated SQL, runs it, and returns tables, charts and written insight.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button size="lg" asChild>
                <Link to="/chat">Try the AI chat <ArrowRight className="ml-1.5 size-4" /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/dashboard">View dashboard</Link>
              </Button>
            </div>
            <div className="mx-auto mt-10 grid max-w-3xl gap-2 sm:grid-cols-2">
              {suggestedQuestions.slice(0, 6).map((question) => (
                <Link
                  key={question}
                  to="/chat"
                  className="rounded-lg border border-border bg-card px-3 py-2.5 text-left text-sm shadow-soft transition-colors hover:border-primary/50"
                >
                  {question}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-2xl font-semibold">Everything an analyst asks for</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <Card key={title} className="gap-2 p-5 shadow-soft">
                <span className="grid size-9 place-items-center rounded-lg bg-accent">
                  <Icon className="size-4 text-accent-foreground" />
                </span>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{body}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <Logo />
          <p>Demo data · React + TypeScript frontend, FastAPI-ready service layer.</p>
        </div>
      </footer>
    </div>
  );
}
