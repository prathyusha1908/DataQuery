import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — DataQuery AI" },
      { name: "description", content: "Manage your profile, appearance and SQL safety preferences." },
      { property: "og:title", content: "Settings — DataQuery AI" },
      { property: "og:description", content: "Profile, theme and query safety configuration." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();

  return (
    <AppShell title="Settings" description="Profile, appearance and query safety.">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="gap-4 p-5">
          <h3 className="text-sm font-semibold">Profile</h3>
          <div className="grid gap-1.5">
            <Label htmlFor="p-name">Name</Label>
            <Input id="p-name" defaultValue={user?.name ?? "Demo Analyst"} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="p-email">Email</Label>
            <Input id="p-email" defaultValue={user?.email ?? "analyst@northwind.io"} />
          </div>
        </Card>

        <Card className="gap-4 p-5">
          <h3 className="text-sm font-semibold">Appearance</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">Theme</p>
              <p className="text-xs text-muted-foreground">Switch between light and dark.</p>
            </div>
            <ThemeToggle />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">Compact tables</p>
              <p className="text-xs text-muted-foreground">Denser result rows.</p>
            </div>
            <Switch />
          </div>
        </Card>

        <Card className="gap-4 p-5 lg:col-span-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="size-4 text-success" /> Query safety
          </h3>
          <p className="text-sm text-muted-foreground">
            Generated SQL is validated in the browser and again on the FastAPI backend. Only read-only
            SELECT statements run; INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE and GRANT are blocked.
            API keys and database credentials live only in backend environment variables — never in this app.
          </p>
          <div className="flex items-center justify-between">
            <p className="text-sm">Block non-SELECT statements</p>
            <Switch defaultChecked disabled />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm">Row limit (1,000)</p>
            <Switch defaultChecked />
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
