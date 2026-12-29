// Isolate Bun's process-wide module mocks from the rest of the test suite.
import { mock } from "bun:test";

globalThis.fetch = async () => { throw new Error("No network in waiver tests"); };
const writes: any[] = [];
const logs: string[] = [];
console.log = (line: string) => { logs.push(line); };
let email: any;
let session: any;
const version = process.argv[2];
const rejectInsert = process.argv[3] === "reject";

mock.module("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: (parse: Function) => ({
      handler: (run: Function) => (input: unknown) => run({ data: parse(input) }),
    }),
  }),
}));
mock.module("@tanstack/react-start/server", () => ({
  getRequestHeader: () => undefined,
  setResponseHeader: () => {},
}));
mock.module("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => ({
      insert: (row: any) => {
        writes.push({ table, row });
        return {
          select: () => ({
            single: async () => rejectInsert
              ? { error: { message: "Only the 2026 season waiver is accepted" } }
              : { data: { ...row, id: "synthetic", signed_on: "2026-12-30" } },
          }),
        };
      },
    }),
  },
}));
mock.module("@/lib/signup-session.server", () => ({
  readSignupToken: () => null,
  recordSignupSession: async (_: unknown, patch: any) => { session = patch; },
}));
mock.module("@/lib/email/send-internal.server", () => ({
  sendInternalTransactionalEmail: async (message: any) => { email = message; },
}));

const { signWaiver } = await import("../../src/lib/waiver.functions");
const data = {
  ...(version ? { waiver_version: version } : {}),
  season: 2026, // Never authoritative.
  full_name: "Sample Runner",
  email: "sample@example.invalid",
  date_of_birth: "1990-01-01",
  emergency_contact_name: "Sample Contact",
  emergency_contact_phone: "555",
  signature_text: "Sample Runner",
  agree_release: true,
  agree_fitness: true,
  agree_adult: true,
};
let error, result;
try {
  result = await (signWaiver as Function)(data);
} catch (e) {
  error = (e as Error).message;
}
process.stdout.write(JSON.stringify({ writes, logs, session, email, error, result }));
