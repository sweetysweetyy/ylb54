import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/yxel/")({
  beforeLoad: () => {
    throw redirect({ to: "/yxel/dashboard" });
  },
});
