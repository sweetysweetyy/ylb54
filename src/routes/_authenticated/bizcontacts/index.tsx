import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/bizcontacts/")({
  beforeLoad: () => {
    throw redirect({ to: "/bizcontacts/dashboard" });
  },
});
