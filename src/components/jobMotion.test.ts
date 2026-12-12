import { afterEach, describe, expect, it, vi } from "vitest";
import { jobPercent } from "../lib/logic";
import type { JobView, Plan } from "../lib/types";
import { cardMemory, forgetCard, newCardMemory, revealedOnReturn, tickJobClock, type ProgressMemory } from "./jobMotion";

describe("card memory", () => {
  it("gives the same memory back for a job until it is forgotten", () => {
    const m = cardMemory("job-a");
    m.typed = 42;
    m.promptGone = true;
    expect(cardMemory("job-a")).toBe(m);
    forgetCard("job-a");
    const fresh = cardMemory("job-a");
    expect(fresh).not.toBe(m);
    expect(fresh.typed).toBe(0);
    expect(fresh.promptGone).toBe(false);
    forgetCard("job-a");
  });

  it("keeps a handful of jobs, dropping the oldest", () => {
    const first = cardMemory("old-0");
    for (let i = 1; i <= 16; i++) cardMemory(`old-${i}`);
    expect(cardMemory("old-16")).toBe(cardMemory("old-16"));
    expect(cardMemory("old-0")).not.toBe(first);
    for (let i = 0; i <= 16; i++) forgetCard(`old-${i}`);
  });
});

describe("prompt shown when the card comes back", () => {
  const text = "x".repeat(320); // 10 s at 32 characters a second

  it("shows what was revealed when nothing has started yet", () => {
    const m = newCardMemory(0);
    expect(revealedOnReturn(m, text, null, 5000)).toBe(0);
    m.typed = 12;
    expect(revealedOnReturn(m, text, null, 5000)).toBe(12);
  });

  it("goes on from where the reveal is now, never back", () => {
    const m = newCardMemory(0);
    m.typingFrom = 1000;
    m.typed = 50;
    // 5 s of 10 s since the reveal started: half the text.
    expect(revealedOnReturn(m, text, null, 6000)).toBe(160);
    // Back right away: what was on screen stays.
    expect(revealedOnReturn(m, text, null, 1100)).toBe(50);
  });

  it("shows the whole prompt once its time has passed", () => {
    const m = newCardMemory(0);
    m.typingFrom = 0;
    expect(revealedOnReturn(m, text, null, 60_000)).toBe(text.length);
    // A quick image shortens the reveal (half its estimate, at least 4 s).
    expect(revealedOnReturn(m, text, 8, 4000)).toBe(text.length);
  });
});

describe("one clock per job (task-049: the card and the strip agreed)", () => {
  // The job is made at T0, waits 30 s in the queue, then generates (8 steps at 1.5 s each).
  // The page loaded at T0, so page time and the wall clock advance together.
  const T0 = Date.parse("2026-11-29T12:00:00.000Z");
  const plan = { mode: "generate", estimated_seconds: 20, upscale_share: 0.25, batch_count: 1 } as Plan;
  const job = (o: Partial<JobView>): JobView => ({
    id: "j49", status: "running", stage: "generating", step: [3, 8], image: [0, 1], seconds_per_step: 1.5,
    queue_position: 0, created_at: new Date(T0).toISOString(), started_at: new Date(T0 + 30_000).toISOString(),
    finished_at: null, prompt: "", plan, seed: 1, results: [], error: null, notes: [], detailed_progress: true, ...o,
  });
  const mem: ProgressMemory = { loadSeconds: 10, enhancerSecondsPerWord: 0.015 };
  // The wall clock at `s` seconds after the page load.
  const at = (s: number) => vi.setSystemTime(T0 + s * 1000);

  afterEach(() => {
    vi.useRealTimers();
    forgetCard("j49");
    forgetCard("j49q");
  });

  it("anchors the clock on the server's started_at, so a card that mounts late counts the queue and the load", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const m = cardMemory("j49");
    // The strip frame ticks first, a second after the job left the queue.
    at(31);
    const strip = tickJobClock(m, job({}), 31_000, false, false, mem, true);
    expect(strip.elapsed).toBeCloseTo(1, 3);
    // The viewer looks at another version; the main card first mounts at t = 90 s. The shared
    // memory's clock is the strip's, anchored on the server — not the card's mount.
    at(90);
    const card = tickJobClock(m, job({}), 90_000, true, false, mem, true);
    expect(card.elapsed).toBeCloseTo(60, 3);
    // The strip's next tick agrees with the card's (same memory, same clock).
    at(90.1);
    const again = tickJobClock(m, job({}), 90_100, false, false, mem, true);
    expect(Math.abs(again.elapsed - card.elapsed)).toBeLessThan(0.2);
    expect(Math.abs(jobPercent(job({}), again) - jobPercent(job({}), card))).toBeLessThan(1);
  });

  it("reproduces the old split: a memory anchored on its own mount shows a different percentage", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const shared = cardMemory("j49");
    at(31);
    tickJobClock(shared, job({}), 31_000, false, false, mem, true);
    at(90);
    const strip = tickJobClock(shared, job({}), 90_000, false, false, mem, true);
    // The same job, same instant, a consumer that keeps its own private memory started at its
    // mount — the pre-fix code path. It has not seen the queue, the load or the first steps.
    const privateMem = newCardMemory(90_000);
    privateMem.startedAt = 90_000;
    const card = tickJobClock(privateMem, job({}), 90_000, true, false, mem, true);
    const stripPct = jobPercent(job({}), strip);
    const cardPct = jobPercent(job({}), card);
    expect(stripPct).toBeGreaterThan(50);
    expect(cardPct).toBeLessThan(10);
    expect(stripPct - cardPct).toBeGreaterThan(40); // the 20/90 class of the 2026-11-28 screenshot
  });

  it("a job still queued has no anchor; the clock starts when it leaves the queue", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const m = cardMemory("j49q");
    at(10);
    const queued = tickJobClock(m, job({ status: "queued", stage: null, step: null, queue_position: 2, started_at: null }), 10_000, false, false, mem, true);
    expect(queued.elapsed).toBe(0);
    expect(m.startedAt).toBeNull();
    // It leaves the queue; the service stamps started_at at that instant.
    at(40);
    const running = tickJobClock(m, job({ started_at: new Date(T0 + 40_000).toISOString() }), 40_000, false, false, mem, true);
    expect(running.elapsed).toBeCloseTo(0, 3);
  });
});
