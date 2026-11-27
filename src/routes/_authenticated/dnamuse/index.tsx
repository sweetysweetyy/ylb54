import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/dnamuse/")({
  beforeLoad: () => {
    throw redirect({ to: "/dnamuse/dashboard" });
  },
});