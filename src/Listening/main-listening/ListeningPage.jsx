import "./Listening.css";
import { useEffect, useRef } from "react";
import Header from "../../Header/Header";
import ReminderNote from "../components/ReminderNote";
import JournalCard from "../components/JournalCard";
import FooterNav from "../components/FooterNav";
import LiveWords from "../components/LiveWords";
import FloatingScore from "../components/FloatingScore";
import ReplantPlaceholder from "../components/ReplantPlaceholder";
import { useSpeechGrowth } from "../../hooks/useSpeechGrowth";
import { useGrowthGame } from "../rules/useGrowthGame";
import { fitToWindow } from "../components/fitToWindow";
import ReflectionView from "../reflection/ReflectionView";
import { showReflection } from "../rules/session";
import { getStage } from "../stages/main-stage/stageList";
import { classifyWords } from "../words/classifyWords";

// Scrapbook-style page where the user speaks and watches the plant grow.
function ListeningPage() {
    const { game, event, floats, wateringId, session, say, startSession, addListenedTime, removeFloat, reset } = useGrowthGame();
    const stage = getStage(game.points);

    // Each finished phrase scores the plant; if that kills it, stop listening.
    const handlePhrase = async (text, stop) => {
        const words = await classifyWords(text);
        if (words.length && say(words).dead) stop();
    };
    const speech = useSpeechGrowth(handlePhrase);

    // Count only the time the microphone is on, not time paused.
    const addTimeRef = useRef(addListenedTime);
    useEffect(() => {
        addTimeRef.current = addListenedTime;
    });
    const isListening = speech.status === "listening";
    useEffect(() => {
        if (!isListening) return undefined;
        const startedAt = Date.now();
        return () => addTimeRef.current(Date.now() - startedAt);
    }, [isListening]);

    // Pressing Start from idle begins a new session total; resuming does not.
    const controls = {
        ...speech,
        start: () => {
            if (speech.status === "idle") startSession();
            speech.start();
        },
    };

    const isReflecting = showReflection({ status: speech.status, session, message: speech.message });

    const plantNewSeed = () => {
        speech.clearTranscript();
        reset();
    };

    return (
        <>
            <Header />
            <div className="lp">
                {/* Soft background wash */}
                <div className="watercolor-bg"></div>

                {game.dead ? (
                    <main>
                        <ReplantPlaceholder onReplant={reset} />
                    </main>
                ) : isReflecting ? (
                    // Resume calls speech.start, not controls.start, so the session totals and transcript continue.
                    <ReflectionView
                        game={game}
                        stage={stage}
                        session={session}
                        notice={speech.message}
                        onResume={() => speech.start({ keepTranscript: true })}
                        onNewSeed={plantNewSeed}
                    />
                ) : (
                    <main ref={fitToWindow} className="lp-main">
                        {/* Left column: the plant for this stage, then the words heard */}
                        <div className="lp-left">
                            <div className="lp-plant">
                                <stage.Component wilted={game.wilted} wateringId={wateringId} />
                                <FloatingScore floats={floats} onDone={removeFloat} />
                                <ReminderNote />
                            </div>
                            <LiveWords words={event?.words} />
                            <div className="lp-transcript" aria-live="polite">
                                <p className="mono">YOUR TRANSCRIPT</p>
                                <p>
                                    {speech.transcript ||
                                        (speech.status === "listening"
                                            ? "Listening..."
                                            : "Your words will appear here.")}
                                </p>
                            </div>
                        </div>
                        {/* Right column: journal card with the controls */}
                        <div className="lp-right">
                            <JournalCard speech={controls} game={game} stageName={stage.name} message={speech.message ? "" : event?.message} />
                            <FooterNav />
                        </div>
                    </main>
                )}

                {/* Paper-grain texture over the whole page */}
                <div className="lp-grain"></div>
            </div>
        </>
    );
}

export default ListeningPage;
