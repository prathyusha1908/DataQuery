import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Database, Plug, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dataSourceService } from "@/services/data-source.service";
import { formatNumber, formatRelativeTime } from "@/lib/format";
import type { DataSource } from "@/types";

export const Route = createFileRoute("/data-sources")({
  head: () => ({
    meta: [
      { title: "Data Sources — DataQuery AI" },
      {
        name: "description",
        content:
          "Connect Postgres, MySQL, Snowflake, BigQuery or uploaded files and query them in natural language.",
      },
      { property: "og:title", content: "Data Sources — DataQuery AI" },
      {
        property: "og:description",
        content: "Manage warehouse and file connections for natural-language analytics.",
      },
    ],
  }),
  component: DataSourcesPage,
});

const STATUS_STYLE: Record<DataSource["status"], string> = {
  connected: "border-success/40 text-success",
  syncing: "border-warning/40 text-warning",
  error: "border-destructive/40 text-destructive",
};

function DataSourcesPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "postgres" as DataSource["type"],
    host: "",
    database: "",
    username: "",
    password: "",
  });

  const { data, isLoading } = useQuery({ queryKey: ["data-sources"], queryFn: dataSourceService.list });

  const create = useMutation({
    mutationFn: () =>
      dataSourceService.create({
        name: form.name,
        type: form.type,
        host: form.host,
        database: form.database,
        username: form.username,
        password: form.password,
      }),
    onSuccess: () => {
      toast.success("Data source added", { description: "Initial schema sync started." });
      setOpen(false);
      setForm({ name: "", type: "postgres", host: "", database: "", username: "", password: "" });
      void queryClient.invalidateQueries({ queryKey: ["data-sources"] });
    },
    onError: () => toast.error("Could not add the data source"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => dataSourceService.remove(id),
    onSuccess: () => {
      toast.success("Data source removed");
      void queryClient.invalidateQueries({ queryKey: ["data-sources"] });
    },
  });

  const test = useMutation({
    mutationFn: (id: string) => dataSourceService.test(id),
    onSuccess: (result) =>
      toast.success("Connection healthy", { description: `Round trip ${result.latencyMs} ms` }),
  });

  return (
    <AppShell
      title="Data Sources"
      description="Credentials are sent once over TLS and stored encrypted by the backend."
      actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="size-3.5" />
              <span className="ml-1.5 hidden sm:inline">Add source</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Connect a data source</DialogTitle>
              <DialogDescription>
                Connection secrets are posted to the FastAPI backend and never stored in the browser.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="ds-name">Display name</Label>
                <Input
                  id="ds-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Production Postgres"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>Engine</Label>
                <Select
                  value={form.type}
                  onValueChange={(v) => setForm({ ...form, type: v as DataSource["type"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="postgres">PostgreSQL</SelectItem>
                    <SelectItem value="mysql">MySQL</SelectItem>
                    <SelectItem value="snowflake">Snowflake</SelectItem>
                    <SelectItem value="bigquery">BigQuery</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="ds-host">Host</Label>
                  <Input
                    id="ds-host"
                    value={form.host}
                    onChange={(e) => setForm({ ...form, host: e.target.value })}
                    placeholder="db.internal:5432"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="ds-db">Database</Label>
                  <Input
                    id="ds-db"
                    value={form.database}
                    onChange={(e) => setForm({ ...form, database: e.target.value })}
                    placeholder="sales"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="ds-user">Username</Label>
                  <Input
                    id="ds-user"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="ds-pass">Password</Label>
                  <Input
                    id="ds-pass"
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={() => create.mutate()}
                disabled={!form.name || create.isPending}
              >
                {create.isPending ? "Connecting…" : "Connect"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      }
    >
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : (data?.length ?? 0) === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <Database className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No data sources connected yet.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(data ?? []).map((source) => (
            <Card key={source.id} className="gap-3 p-4 shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent">
                    <Database className="size-4 text-accent-foreground" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{source.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {source.host ?? source.type.toUpperCase()}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className={STATUS_STYLE[source.status]}>
                  {source.status}
                </Badge>
              </div>
              <dl className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Tables</dt>
                  <dd className="font-medium">{source.tables}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Rows</dt>
                  <dd className="font-medium">{formatNumber(source.rows, true)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Synced</dt>
                  <dd className="font-medium">{formatRelativeTime(source.lastSyncedAt)}</dd>
                </div>
              </dl>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  disabled={test.isPending}
                  onClick={() => test.mutate(source.id)}
                >
                  <Plug className="size-3.5" />
                  <span className="ml-1.5">Test</span>
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toast.info("Sync queued")}>
                  <RefreshCw className="size-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => remove.mutate(source.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
