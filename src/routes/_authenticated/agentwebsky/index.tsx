import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/agentwebsky/")({
  beforeLoad: () => {
    throw redirect({ to: "/agentwebsky/dashboard" });
  },
});