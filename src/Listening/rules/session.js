import { getStage } from "../stages/main-stage/stageList";

// What one listening session recorded. `startPoints` is the score at Start.
export function newSession(points) {
    return { startPoints: points, kind: 0, harsh: 0, listenedMs: 0 };
}

export function addWords(session, words) {
    const count = (kind) => words.filter((word) => word.kind === kind).length;
    return { ...session, kind: session.kind + count("kind"), harsh: session.harsh + count("harsh") };
}

export function addTime(session, ms) {
    return { ...session, listenedMs: session.listenedMs + ms };
}

// True once a session has been stopped. A microphone error before any word is
// not a session worth reflecting on.
export function showReflection({ status, session, message }) {
    if (status !== "idle" || session === null) return false;
    return !message || session.kind + session.harsh > 0;
}

const plural = (count, unit) => `${count} ${unit}${count === 1 ? "" : "s"}`;

export function formatDuration(ms) {
    const seconds = Math.round(ms / 1000);
    return seconds < 60 ? plural(seconds, "second") : plural(Math.round(seconds / 60), "minute");
}

export function formatImpact(net) {
    return `${net > 0 ? "+" : ""}${net} Growth`;
}

// The line under the title. `net` is points gained or lost this session.
// eslint-disable-next-line no-unused-vars
export function reflectionTagline(net, wilted) {
    // TODO(you): return one line per outcome: wilted, gained, lost, unchanged.
    if (wilted === true) return 
    // A gain must read "The air feels lighter after your words."
}

// Everything the reflection screen says about a session.
export function describeReflection(session, game) {
    const net = game.points - session.startPoints;
    const before = getStage(session.startPoints);
    const after = getStage(game.points);
    let verb = null;
    if (before !== after) verb = after.startsAt > before.startsAt ? "grew" : "dropped";
    return {
        net,
        time: formatDuration(session.listenedMs),
        impact: formatImpact(net),
        tagline: reflectionTagline(net, game.wilted),
        kindLine: `You spoke ${plural(session.kind, "kind word")}.`,
        from: before.name,
        to: after.name,
        verb,
    };
}
