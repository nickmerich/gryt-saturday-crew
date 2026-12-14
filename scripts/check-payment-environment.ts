// Run with Bun and an explicit mode. Bun's automatic development env loading
// deliberately exercises the inherited-token regression found during release.
const { default: config } = await import("../vite.config");
const mode = process.argv[2] || "development";
if (mode !== "development" && mode !== "production") throw new Error("Unsupported mode");
const result = await config({ command: "serve", mode });
const token = result.define?.["import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN"];
const value: unknown = typeof token === "string" ? JSON.parse(token) : null;
if (
  typeof value !== "string" ||
  !value.startsWith(mode === "production" ? "pk_live_" : "pk_test_")
) {
  throw new Error(`Wrong Stripe environment for ${mode}`);
}
console.log(`${mode} Stripe environment check passed. No keys displayed.`);
process.exit(0);
