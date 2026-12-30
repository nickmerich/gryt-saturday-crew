// This timer has no persistent save. Exporting a snapshot does not stop the clock.
export function shouldWarnBeforeLeaving(startAt: number | null, resultCount: number) {
  return startAt !== null || resultCount > 0;
}

export function guardTimerUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
  event.returnValue = true;
}

// A finish dismisses only the prompt for that runner. A second tap cancels it.
export function nextRemovalPrompt(current: string | null, id: string, action: "toggle" | "finish") {
  if (current === id) return null;
  return action === "toggle" ? id : current;
}
