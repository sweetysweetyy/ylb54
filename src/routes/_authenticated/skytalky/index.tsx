import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/skytalky/")({
  beforeLoad: () => {
    throw redirect({ to: "/skytalky/dashboard" });
  },
});
