import { describe, expect, test } from "bun:test";
import { guardTimerUnload, nextRemovalPrompt, shouldWarnBeforeLeaving } from "../src/lib/timer-guard";

describe("timer exit warning", () => {
  test("an idle or cleared event has nothing to lose", () => {
    expect(shouldWarnBeforeLeaving(null, 0)).toBe(false);
  });

  test("a running event is protected before and after its first finish", () => {
    expect(shouldWarnBeforeLeaving(0, 0)).toBe(true);
    expect(shouldWarnBeforeLeaving(123, 1)).toBe(true);
  });

  test("unsaved finishes are protected even without a running clock", () => {
    expect(shouldWarnBeforeLeaving(null, 1)).toBe(true);
  });

  test("the unload handler requests the native browser warning", () => {
    const event = { prevented: false, returnValue: false, preventDefault() { this.prevented = true; } };
    guardTimerUnload(event as unknown as BeforeUnloadEvent);
    expect(event.prevented).toBe(true);
    expect(event.returnValue).toBe(true);
  });
});

describe("inline removal prompt", () => {
  test("only one row opens, and tapping its remove control again closes it", () => {
    expect(nextRemovalPrompt(null, "a", "toggle")).toBe("a");
    expect(nextRemovalPrompt("a", "b", "toggle")).toBe("b");
    expect(nextRemovalPrompt("a", "a", "toggle")).toBeNull();
  });

  test("finishing cancels only that runner's pending removal", () => {
    expect(nextRemovalPrompt("a", "b", "finish")).toBe("a");
    expect(nextRemovalPrompt("a", "a", "finish")).toBeNull();
    expect(nextRemovalPrompt(null, "b", "finish")).toBeNull();
  });
});
