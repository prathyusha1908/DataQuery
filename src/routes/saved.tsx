import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SqlViewer } from "@/components/query/SqlViewer";
import { savedQueryService } from "@/services/saved-query.service";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved Queries — DataQuery AI" },
      { name: "description", content: "Bookmark trusted SQL analyses and re-run them whenever you need them." },
      { property: "og:title", content: "Saved Queries — DataQuery AI" },
      { property: "og:description", content: "Your library of reusable, validated SQL analyses." },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["saved-queries"], queryFn: savedQueryService.list });
  const remove = useMutation({
    mutationFn: (id: string) => savedQueryService.remove(id),
    onSuccess: () => {
      toast.success("Query removed");
      void queryClient.invalidateQueries({ queryKey: ["saved-queries"] });
    },
  });

  return (
    <AppShell title="Saved Queries" description="Reusable analyses saved from the AI chat.">
      {isLoading ? (
        <div className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-40 rounded-xl" />)}</div>
      ) : (data?.length ?? 0) === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <Bookmark className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Nothing saved yet.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {(data ?? []).map((query) => (
            <Card key={query.id} className="gap-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{query.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {query.question} · saved {formatDateTime(query.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {query.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove.mutate(query.id)}>
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
              <SqlViewer sql={query.sql} />
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
