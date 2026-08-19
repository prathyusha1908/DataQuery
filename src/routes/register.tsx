import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — DataQuery AI" },
      { name: "description", content: "Create a DataQuery AI account and start querying your data in plain English." },
      { property: "og:title", content: "Create account — DataQuery AI" },
      { property: "og:description", content: "Start asking your database questions in natural language." },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await register(form);
      toast.success("Account created");
      void navigate({ to: "/chat" });
    } catch {
      toast.error("Could not create the account");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid-backdrop flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md gap-5 p-7 shadow-lift">
        <Logo />
        <div>
          <h1 className="font-display text-2xl font-semibold">Create your account</h1>
          <p className="text-sm text-muted-foreground">Ask your data. Get intelligent answers.</p>
        </div>
        <form className="grid gap-4" onSubmit={submit}>
          <div className="grid gap-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="email">Work email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create account"}</Button>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          Already registered? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </Card>
    </main>
  );
}
