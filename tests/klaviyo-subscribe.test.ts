import { describe, expect, test } from "bun:test";
import {
  KLAVIYO_REVISION,
  klaviyoConfig,
  klaviyoSubscribeBody,
  subscribeToKlaviyo,
} from "../src/lib/klaviyo.server";

const config = { apiKey: "pk_test_123", listId: "AbC123" };

describe("klaviyoConfig", () => {
  test("is off unless both settings are present and well formed", () => {
    expect(klaviyoConfig({})).toBeNull();
    expect(klaviyoConfig({ KLAVIYO_PRIVATE_API_KEY: "pk_test_123" })).toBeNull();
    expect(klaviyoConfig({ KLAVIYO_LIST_ID: "AbC123" })).toBeNull();
    expect(
      klaviyoConfig({ KLAVIYO_PRIVATE_API_KEY: "not-a-key", KLAVIYO_LIST_ID: "AbC123" }),
    ).toBeNull();
    expect(
      klaviyoConfig({ KLAVIYO_PRIVATE_API_KEY: "pk_test_123", KLAVIYO_LIST_ID: "bad id!" }),
    ).toBeNull();
    expect(
      klaviyoConfig({ KLAVIYO_PRIVATE_API_KEY: " pk_test_123 ", KLAVIYO_LIST_ID: "AbC123" }),
    ).toEqual(config);
  });
});

describe("klaviyoSubscribeBody", () => {
  test("sends only email, consent, source and the list", () => {
    const body = klaviyoSubscribeBody("runner@example.com", "AbC123", "homepage_optin");
    const profile = body.data.attributes.profiles.data[0];
    expect(Object.keys(profile.attributes).sort()).toEqual(["email", "subscriptions"]);
    expect(profile.attributes.email).toBe("runner@example.com");
    expect(profile.attributes.subscriptions.email.marketing.consent).toBe("SUBSCRIBED");
    expect(body.data.relationships.list.data).toEqual({ type: "list", id: "AbC123" });
    expect(body.data.attributes.custom_source).toBe("homepage_optin");
  });
});

describe("subscribeToKlaviyo", () => {
  test("posts to the subscribe endpoint with the key and revision headers", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const result = await subscribeToKlaviyo(
      config,
      "runner@example.com",
      "friend",
      async (url, init) => {
        calls.push({ url, init });
        return new Response(null, { status: 202 });
      },
    );
    expect(result).toBe("ok");
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs");
    const headers = calls[0].init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Klaviyo-API-Key pk_test_123");
    expect(headers.revision).toBe(KLAVIYO_REVISION);
  });

  test("reports failure on an error response or a network error, without throwing", async () => {
    const original = console.error;
    console.error = () => {};
    try {
      expect(
        await subscribeToKlaviyo(
          config,
          "a@b.co",
          "x",
          async () => new Response("no", { status: 400 }),
        ),
      ).toBe("failed");
      expect(
        await subscribeToKlaviyo(config, "a@b.co", "x", async () => {
          throw new Error("offline");
        }),
      ).toBe("failed");
    } finally {
      console.error = original;
    }
  });
});
