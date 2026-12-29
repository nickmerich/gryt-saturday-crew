// This timer has no persistent save. Exporting a snapshot does not stop the clock.
export function shouldWarnBeforeLeaving(startAt: number | null, resultCount: number) {
  return startAt !== null || resultCount > 0;
}

export function guardTimerUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
  event.returnValue = true;
}
