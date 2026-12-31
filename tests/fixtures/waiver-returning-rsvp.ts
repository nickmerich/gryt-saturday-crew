// Run only in an isolated Bun subprocess. Exercise the actual RSVP route and
// session handlers without a dev server, database, Notion or mail connection.
import { mock, setSystemTime } from "bun:test";
import { hashSignupToken, SIGNUP_COOKIE } from "../../src/lib/signup-session.server";

globalThis.fetch = async () => { throw new Error("No network in RSVP tests"); };
process.env.VITE_SUPABASE_URL = "https://example.invalid";
process.env.SUPABASE_SERVICE_ROLE_KEY = "stub";
setSystemTime(new Date("2027-01-01T15:00:00Z"));
const cookie = SIGNUP_COOKIE + "=synthetic";
const session = {
  id: "session",
  token_hash: hashSignupToken("synthetic"),
  created_at: "2026-12-26T12:00:00Z",
  expires_at: "2027-02-24T12:00:00Z",
  waiver_id: "prior",
  waiver_signed_on: "2026-12-26",
  name: "Sample Runner",
  contact: "old@example.invalid",
};
const signature = { id: "prior", season: 2026, signed_on: "2026-12-26" };
const emails: any[] = [];
const reads: string[] = [];
mock.module("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options }));
mock.module("@tanstack/react-start", () => ({ createServerFn: () => ({ handler: (fn: Function) => fn }) }));
mock.module("@tanstack/react-start/server", () => ({ getRequestHeader: () => cookie }));
mock.module("@/lib/email/send-internal.server", () => ({
  sendInternalTransactionalEmail: async (mail: any) => { emails.push(mail.templateData); },
}));
mock.module("@/lib/notion/sync.server", () => ({ syncRsvpToNotion: async () => ({}) }));
mock.module("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => ({
      insert: () => ({ select: () => ({ single: async () => ({ data: { id: "jan-rsvp" } }) }) }),
      update: () => ({ eq: async () => ({}) }),
    }),
  }),
}));
mock.module("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from(table: string) {
      const row: Record<string, any> = table === "signup_sessions" ? session : signature;
      let match = true;
      return {
        update(patch: object) { Object.assign(row, patch); return this; },
        select() { return this; },
        eq(key: string, value: string) { match &&= row[key] === value; return this; },
        gt(key: string, value: string) { match &&= row[key] > value; return this; },
        async maybeSingle() {
          if (match) reads.push(table);
          if (table === "waiver_signatures" && process.argv[2] === "lookup-error") {
            return { data: null, error: { code: "42703", message: "sample@example.invalid" } };
          }
          return { data: match ? row : null };
        },
      };
    },
  },
}));

const { Route } = await import("../../src/routes/api/public/rsvp");
const { loadSignupSession } = await import("../../src/lib/signup-session.functions");
const request = new Request("https://example.invalid/api/public/rsvp", {
  method: "POST",
  headers: { cookie },
  body: JSON.stringify({ name: "Sample Runner", contact: "new@example.invalid", eventLabel: "Jan 2, 2027" }),
});
const response = await (Route as any).server.handlers.POST({ request });
const summary = await loadSignupSession();
process.stdout.write(JSON.stringify({ body: await response.json(), summary, session, reads, emails }));
