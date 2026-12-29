/**
 * Klaviyo newsletter subscription (server only).
 *
 * Runs only when both KLAVIYO_PRIVATE_API_KEY and KLAVIYO_LIST_ID are set, so
 * the site keeps working unchanged until the owner adds them. The list's own
 * opt-in setting decides whether Klaviyo sends a confirmation email.
 * Only the email address and a source label are sent. No RSVP, waiver or
 * payment data goes to Klaviyo.
 */
export const KLAVIYO_REVISION = "2026-10-15";
const KLAVIYO_SUBSCRIBE_URL = "https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs";

export type KlaviyoConfig = { apiKey: string; listId: string };
export type KlaviyoResult = "ok" | "failed";

type Env = Record<string, string | undefined>;
type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

/** Returns null when Klaviyo is not configured or the values are malformed. */
export function klaviyoConfig(env: Env = process.env): KlaviyoConfig | null {
  const apiKey = env.KLAVIYO_PRIVATE_API_KEY?.trim();
  const listId = env.KLAVIYO_LIST_ID?.trim();
  if (!apiKey || !listId) return null;
  if (!/^pk_[A-Za-z0-9_]+$/.test(apiKey) || !/^[A-Za-z0-9]{4,12}$/.test(listId)) return null;
  return { apiKey, listId };
}

export function klaviyoSubscribeBody(email: string, listId: string, source: string) {
  return {
    data: {
      type: "profile-subscription-bulk-create-job",
      attributes: {
        custom_source: source.slice(0, 120),
        profiles: {
          data: [
            {
              type: "profile",
              attributes: {
                email,
                subscriptions: { email: { marketing: { consent: "SUBSCRIBED" } } },
              },
            },
          ],
        },
      },
      relationships: { list: { data: { type: "list", id: listId } } },
    },
  };
}

/** Subscribes one email to the configured list. Never throws. */
export async function subscribeToKlaviyo(
  config: KlaviyoConfig,
  email: string,
  source: string,
  fetchImpl: FetchLike = fetch,
): Promise<KlaviyoResult> {
  try {
    const res = await fetchImpl(KLAVIYO_SUBSCRIBE_URL, {
      method: "POST",
      headers: {
        Authorization: `Klaviyo-API-Key ${config.apiKey}`,
        accept: "application/vnd.api+json",
        "content-type": "application/vnd.api+json",
        revision: KLAVIYO_REVISION,
      },
      body: JSON.stringify(klaviyoSubscribeBody(email, config.listId, source)),
    });
    if (res.ok) return "ok";
    console.error(`Klaviyo subscribe failed [${res.status}]: ${await res.text()}`);
    return "failed";
  } catch (error) {
    console.error("Klaviyo subscribe request failed", error);
    return "failed";
  }
}
