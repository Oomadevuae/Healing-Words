import "./Reflection.css";
import { fitToWindow } from "../components/fitToWindow";
import { WashiTape } from "../components/Decor";
import ReminderNote from "../components/ReminderNote";
import PlantProgressBar from "../../PlantProgressBar/PlantProgressBar";
import { describeReflection } from "../rules/session";
import micIcon from "../../assets/icons/microphone-stage-bold.svg";
import caretIcon from "../../assets/icons/caret-right.svg";

// An icon drawn in the current text colour.
function Icon({ src, className }) {
    return <span className={`rf-icon ${className}`} style={{ "--icon": `url("${src}")` }} aria-hidden="true"></span>;
}

// What the session did, shown after Stop. `notice` is a microphone problem, if any.
function ReflectionView({ game, stage, session, notice, onResume, onNewSeed }) {
    const { net, time, impact, tagline, kindLine, from, to, verb } = describeReflection(session, game);

    return (
        <main ref={fitToWindow} className="lp-main rf-main">
            <div className="lp-left">
                <div className="lp-plant">
                    <stage.Component wilted={game.wilted} wateringId={null} />
                    <ReminderNote />
                </div>
            </div>

            <div className="lp-right">
                <div className="rf-card">
                    <WashiTape style={{ top: "-14px", right: "40px", transform: "rotate(12deg)", width: "140px", height: "28px", background: "rgba(125, 143, 116, 0.3)" }} />

                    <header className="rf-header">
                        <div className="rf-stage">
                            <span className="rf-pixel rf-stage-label">Stage:</span>
                            <span className="rf-pixel rf-stage-value">{stage.name} {game.points}/100</span>
                        </div>
                        <PlantProgressBar points={game.points} wilted={game.wilted} />
                        <h1>A Moment of Reflection</h1>
                        <p>{tagline}</p>
                    </header>

                    <div className="rf-stats">
                        <div className="rf-stat">
                            <p className="mono rf-stat-label">Time Listened</p>
                            <p className="rf-stat-value">{time}</p>
                        </div>
                        <div className="rf-stat">
                            <p className="mono rf-stat-label">Impact</p>
                            <p className={net < 0 ? "rf-stat-value rf-harsh" : "rf-stat-value rf-kind"}>{impact}</p>
                        </div>
                    </div>

                    <div className="rf-counts">
                        <div>
                            <span>Kind words spoken</span>
                            <span className="rf-pixel rf-count rf-kind">{session.kind}</span>
                        </div>
                        <div>
                            <span>Harsh words spoken</span>
                            <span className="rf-pixel rf-count rf-harsh">{session.harsh}</span>
                        </div>
                    </div>

                    <div className="rf-quote">
                        <p>
                            &quot;{kindLine}{" "}
                            {verb
                                ? <>Your plant {verb} from <strong>{from}</strong> to <strong>{to}</strong>.</>
                                : <>Your plant is still at <strong>{to}</strong>.</>}
                            &quot;
                        </p>
                    </div>

                    <div className="rf-actions">
                        <button className="mono rf-primary" onClick={onResume}>
                            <Icon src={micIcon} className="rf-icon-mic" />
                            Resume Listening
                        </button>
                        <button className="mono rf-outline" onClick={onNewSeed}>Plant a new seed</button>
                        <p className="mono rf-notice" role="status">{notice}</p>
                    </div>

                    <div className="rf-more">
                        <a href="#" className="mono">
                            SEE HOW IT WORKS
                            <Icon src={caretIcon} className="rf-icon-caret" />
                        </a>
                    </div>
                </div>

                <div className="rf-footer">
                    <div className="handwritten rf-footer-note">Keep going... you&apos;re doing great.</div>
                    <div className="rf-footer-right">
                        <nav className="mono rf-footer-nav">
                            <a href="#">Journal</a>
                            <a href="#">Gallery</a>
                        </nav>
                        <div className="rf-dot" aria-hidden="true"><span></span></div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default ReflectionView;
