import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";
import { AIChat } from "@/components/screening/ai-chat";
import { Card } from "@/components/ui/card";
import { requireCurrentUser } from "@/lib/auth/current-user";

function AIChatRouteLoading() {
  return (
    <Card className="flex min-h-56 items-center justify-center gap-3 text-sm text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
      Memuat percakapan...
    </Card>
  );
}

async function AIChatRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireCurrentUser();
  const { id } = await params;
  return <AIChat screeningId={id} />;
}

export default function AIChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AIChatRouteLoading />}>
      <AIChatRoute params={params} />
    </Suspense>
  );
}
