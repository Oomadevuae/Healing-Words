import { describe, expect, test } from "vitest";
import {
    addTime,
    addWords,
    describeReflection,
    formatDuration,
    formatImpact,
    newSession,
    reflectionTagline,
    showReflection,
} from "./session";

const words = (...kinds) => kinds.map((kind) => ({ kind }));

describe("session record", () => {
    test("counts kind and harsh words and ignores neutral ones", () => {
        const session = addWords(newSession(30), words("kind", "neutral", "harsh", "kind"));
        expect(session).toEqual({ startPoints: 30, kind: 2, harsh: 1, listenedMs: 0 });
    });
    test("adds up listening time without changing the old record", () => {
        const first = newSession(0);
        expect(addTime(addTime(first, 1000), 500).listenedMs).toBe(1500);
        expect(first.listenedMs).toBe(0);
    });
});

describe("showReflection", () => {
    const quiet = newSession(0);
    const spoken = addWords(quiet, words("kind"));
    test("shows after a stopped session", () => {
        expect(showReflection({ status: "idle", session: quiet, message: "" })).toBe(true);
    });
    test("stays hidden before a session and while listening or paused", () => {
        expect(showReflection({ status: "idle", session: null, message: "" })).toBe(false);
        expect(showReflection({ status: "listening", session: spoken, message: "" })).toBe(false);
        expect(showReflection({ status: "paused", session: spoken, message: "" })).toBe(false);
    });
    test("stays hidden when the microphone failed before any word", () => {
        expect(showReflection({ status: "idle", session: quiet, message: "blocked" })).toBe(false);
        expect(showReflection({ status: "idle", session: spoken, message: "lost" })).toBe(true);
    });
});

describe("wording", () => {
    test("formats time in seconds, then whole minutes", () => {
        expect(formatDuration(0)).toBe("0 seconds");
        expect(formatDuration(1000)).toBe("1 second");
        expect(formatDuration(45_000)).toBe("45 seconds");
        expect(formatDuration(60_000)).toBe("1 minute");
        expect(formatDuration(250_000)).toBe("4 minutes");
    });
    test("signs the impact", () => {
        expect(formatImpact(12)).toBe("+12 Growth");
        expect(formatImpact(-5)).toBe("-5 Growth");
        expect(formatImpact(0)).toBe("0 Growth");
    });
    test("has a different tagline for each outcome", () => {
        expect(reflectionTagline(3, false)).toBe("The air feels lighter after your words.");
        const lines = [reflectionTagline(3, false), reflectionTagline(-3, false), reflectionTagline(0, false), reflectionTagline(0, true)];
        expect(new Set(lines).size).toBe(4);
    });
    test("describes growth across stages", () => {
        const session = { startPoints: 30, kind: 12, harsh: 2, listenedMs: 240_000 };
        expect(describeReflection(session, { points: 42, wilted: false })).toMatchObject({
            net: 12, time: "4 minutes", impact: "+12 Growth",
            kindLine: "You spoke 12 kind words.", from: "Sprout", to: "Small Plant", verb: "grew",
        });
    });
    test("describes a drop, no change, and a single word", () => {
        const session = { startPoints: 42, kind: 1, harsh: 3, listenedMs: 0 };
        expect(describeReflection(session, { points: 38, wilted: false }).verb).toBe("dropped");
        expect(describeReflection(session, { points: 43, wilted: false })).toMatchObject({
            verb: null, to: "Small Plant", kindLine: "You spoke 1 kind word.",
        });
    });
});
