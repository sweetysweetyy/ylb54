import { createFileRoute } from "@tanstack/react-router";

// Smart Teams scheduler entry. Own engine, own tables (st_*); only the key check mirrors the lab cron.
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export const Route = createFileRoute("/api/public/st-hooks/tick")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // pg_cron sends the service key itself (kept only in Supabase). Supabase validates it on every query,
        // so a wrong or public key gets no access to the protected st_* tables.
        const serviceKey = request.headers.get("x-supabase-service-role")?.trim();
        if (!serviceKey || serviceKey.length < 20 || serviceKey.startsWith("sb_publishable_")) return json({ error: "unauthorized" }, 401);

        const { createClient } = await import("@supabase/supabase-js");
        const url = process.env["SUPABASE_URL"] || "https://mlwrhfpgwyxrnbqdbdqg.supabase.co";
        const opaque = serviceKey.startsWith("sb_secret_");
        const supabaseAdmin = createClient(url, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: opaque ? { fetch: (input, init) => { const h = new Headers(init?.headers); if (h.get("Authorization") === `Bearer ${serviceKey}`) h.delete("Authorization"); h.set("apikey", serviceKey); return fetch(input, { ...init, headers: h }); } } : {},
        });
        const { scopedClient } = await import("@/lib/assistant-apps.server");
        const { executeRoutine, computeNext } = await import("@/smartteams/lib/autonomy-runner.server");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const admin = supabaseAdmin as any;

        const token = crypto.randomUUID();
        const { data: acquired, error: leaseError } = await admin.rpc("st_acquire_autonomy_lease", { p_token: token });
        if (leaseError) return json({ error: leaseError.message }, 500);
        if (!acquired) return json({ skipped: "lease_busy" });

        const results: Array<{ routineId: string; status: string; error?: string | null }> = [];
        try {
          const { data: due, error } = await admin.from("st_routines").select("*").eq("enabled", true).is("pause_reason", null).lte("next_run_at", new Date().toISOString()).order("next_run_at").limit(5);
          if (error) return json({ error: error.message }, 500);

          for (const row of due ?? []) {
            const started = Date.now();
            let next: string;
            try { next = computeNext(row); } catch { next = new Date(Date.now() + 86400000).toISOString(); }
            // Claim the occurrence first: the unique (routine_id, scheduled_for) index blocks duplicates.
            const { data: run, error: claimError } = await admin.from("st_routine_runs").insert({ routine_id: row.id, user_id: row.user_id, team_id: row.team_id, agent_id: row.agent_id, scheduled_for: row.next_run_at, status: "running" }).select("id").single();
            await admin.from("st_routines").update({ next_run_at: next, last_run_at: new Date().toISOString() }).eq("id", row.id);
            if (claimError) { results.push({ routineId: row.id, status: "skipped", error: claimError.message }); continue; }

            const out = await executeRoutine(scopedClient(admin, row.user_id), row.user_id, row);
            await admin.from("st_routine_runs").update({ status: out.status, summary: out.summary.slice(0, 20000), error_message: out.error, actions_taken: out.actions, ...(out.steps ? { step_runs: out.steps, shared_context: out.shared ?? {}, configuration_snapshot: row.configuration ?? {} } : {}), completed_at: new Date().toISOString(), duration_ms: Date.now() - started }).eq("id", run.id);

            const failures = out.status === "error" ? (row.consecutive_failures ?? 0) + 1 : 0;
            const max = Number(row.configuration?.max_failures ?? 3);
            await admin.from("st_routines").update(failures >= max ? { consecutive_failures: failures, enabled: false, pause_reason: "Seuil d'échecs consécutifs atteint" } : { consecutive_failures: failures }).eq("id", row.id);
            results.push({ routineId: row.id, status: out.status, error: out.error });
          }
        } finally {
          await admin.from("st_autonomy_state").update({ lease_token: null, lease_until: null }).eq("id", "global").eq("lease_token", token);
        }
        return json({ count: results.length, results });
      },
    },
  },
});
