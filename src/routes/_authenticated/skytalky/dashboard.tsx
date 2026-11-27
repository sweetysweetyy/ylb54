import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceScreen } from "@/skytalky/components/workspace-screen";

export const Route = createFileRoute("/_authenticated/skytalky/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "SkyTalky — Messagerie d'équipe" },
      { name: "description", content: "Canaux, messages directs, notes vocales et dictée IA pour votre équipe." },
      { property: "og:title", content: "SkyTalky — Messagerie d'équipe" },
      { property: "og:description", content: "La messagerie d'équipe Bento Cristal & Cobalt du Laboratoire." },
    ],
  }),
  component: SkyTalkyDashboard,
});

function SkyTalkyDashboard() {
  const { user } = Route.useRouteContext();
  return <WorkspaceScreen initialUser={user} />;
}
