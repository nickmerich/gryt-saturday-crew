import { describe, expect, test } from "bun:test";
import { guardTimerUnload, shouldWarnBeforeLeaving } from "../src/lib/timer-guard";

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
