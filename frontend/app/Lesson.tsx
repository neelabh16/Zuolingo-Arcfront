"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, Art, Exercise, Meter, Modal, State, playTone, speakText, useAppTheme, usePreferences } from "./common";
import { useSiteLang } from "./i18n";
type Reply = {
  correct: boolean;
  solution: string | string[];
  hearts: number;
  status: string;
  mode?: string;
  xp_earned?: number;
  next?: Exercise;
};
const titles: Record<string, string> = {
  choice: "Select the correct meaning",
  bank: "Write this in English",
  pairs: "Tap the matching pairs",
  blank: "Fill in the blank",
  type: "Write this in Spanish",
};
export default function Lesson({ skill }: { skill: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const mode = modeParam === "legendary" || modeParam === "timed" ? modeParam : "standard";
  const { theme } = useAppTheme();
  const { prefs } = usePreferences();
  const { t } = useSiteLang();
  const [exercise, setExercise] = useState<Exercise>();
  const [hearts, setHearts] = useState(5);
  const [answer, setAnswer] = useState("");
  const [words, setWords] = useState<number[]>([]);
  const [pairs, setPairs] = useState<Record<number, string>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [reply, setReply] = useState<Reply>();
  const [modal, setModal] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [xpEarned, setXpEarned] = useState(mode === "legendary" ? 40 : mode === "timed" ? 25 : 15);
  const [timeLeft, setTimeLeft] = useState(mode === "legendary" ? 75 : mode === "timed" ? 90 : 0);
  const startedAt = useRef(Date.now());
  useEffect(() => {
    let live = true;
    Promise.all([
      api<Exercise>(`start/${skill}?mode=${mode}`, {}),
      api<State>("state"),
    ])
      .then(([ex, s]) => {
        if (live) {
          setExercise(ex);
          setHearts(s.hearts);
        }
      })
      .catch((e) => {
        if (live) {
          if (e.message === "Out of hearts") setModal("failed");
          else setError(e.message);
        }
      });
    return () => {
      live = false;
    };
  }, [skill, mode]);
  useEffect(() => {
    if (mode === "standard" || !exercise || modal) return;
    if (timeLeft <= 0) {
      setModal("timeout");
      playTone("bad");
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [mode, exercise, modal, timeLeft]);
  useEffect(() => {
    if (!exercise || exercise.kind === "pairs" || !prefs.listening) return;
    speakText(exercise.prompt);
  }, [exercise?.id, exercise?.step, prefs.listening]);
  const val =
    exercise?.kind === "bank"
      ? words.map((i) => exercise.options[i]).join(" ")
      : exercise?.kind === "pairs"
        ? Object.keys(pairs)
            .sort((a, b) => Number(a) - Number(b))
            .map((k) => pairs[Number(k)])
        : answer;
  const ready =
    exercise?.kind === "pairs"
      ? Object.keys(pairs).length === exercise.options[0].length
      : Boolean(typeof val === "string" && val.trim());
  async function check() {
    if (!exercise || busy || (!ready && !reply)) return;
    if (reply) {
      if (reply.status !== "active") {
        if (reply.status === "complete") {
          if (reply.xp_earned) setXpEarned(reply.xp_earned);
          playTone("win");
        }
        setModal(reply.status);
        return;
      }
      if (reply.correct && reply.next) setExercise(reply.next);
      else setAttemptCount((c) => c + 1);
      setReply(undefined);
      setAnswer("");
      setWords([]);
      setPairs({});
      setLeft(null);
      return;
    }
    setBusy(true);
    try {
      const r = await api<Reply>("answer/" + exercise.id, {
        step: exercise.step,
        answer: val,
      });
      setReply(r);
      setHearts(r.hearts);
      if (r.correct) playTone("good");
      else {
        playTone("bad");
        setMistakes((m) => m + 1);
      }
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!speaking) return;
    const t = setTimeout(() => setSpeaking(false), 900);
    return () => clearTimeout(t);
  }, [speaking]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (modal) return;
      if (
        exercise?.kind === "choice" &&
        !reply &&
        e.key >= "1" &&
        e.key <= String(exercise.options.length)
      ) {
        setAnswer((exercise.options as string[])[Number(e.key) - 1]);
        return;
      }
      if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        check();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className={"lesson" + (mode !== "standard" ? " timed" : "")} data-theme={theme}>
      <header className="lessonhead">
        <button
          className="x lessonx"
          aria-label="Exit lesson"
          onClick={() => setModal("exit")}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M3.5 3.5L14.5 14.5M14.5 3.5L3.5 14.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
        <Meter
          value={(exercise?.step || 0) + (reply?.correct ? 1 : 0)}
          max={exercise?.total || 5}
        />
        {mode !== "standard" && (
          <span className={"timerpill" + (timeLeft <= 15 ? " low" : "")} aria-live="polite">
            ⏱ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
          </span>
        )}
        <b className={reply && !reply.correct ? "heartshake" : undefined}>
          <Art name="hearts.svg" />
          {hearts}
        </b>
      </header>
      {exercise && (
        <main
          className="exercise"
          key={exercise.id + "-" + exercise.step + "-" + attemptCount}
        >
          <h1>{t.lesson[exercise.kind as keyof typeof t.lesson] || titles[exercise.kind]}</h1>
          {exercise.kind !== "pairs" && (
            <div className="speech">
              <Art
                name={
                  exercise.step % 2 ? "lily-doomscroll.svg" : "duo-cheer.svg"
                }
              />
              <div className="bubble">
                {prefs.listening && (
                  <button
                    type="button"
                    className={"speakbtn" + (speaking ? " active" : "")}
                    aria-label="Play audio"
                    title="Listen to pronunciation"
                    onClick={() => {
                      setSpeaking(true);
                      speakText(exercise.prompt);
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M11 5L6 9H3v6h3l5 4V5Z" fill="currentColor" />
                      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
                <p>{exercise.prompt}</p>
              </div>
            </div>
          )}
          <fieldset disabled={!!reply || busy}>
            {exercise.kind === "choice" ? (
              <div className="choices">
                {(exercise.options as string[]).map((x, i) => (
                  <button
                    key={i}
                    className={
                      "option " +
                      (reply && answer === x
                        ? reply.correct
                          ? "correct"
                          : "wrong"
                        : answer === x
                          ? "selected"
                          : "")
                    }
                    onClick={() => setAnswer(x)}
                  >
                    <small>{i + 1}</small>
                    {x}
                  </button>
                ))}
              </div>
            ) : exercise.kind === "bank" ? (
              <>
                <div className="answerspace">
                  {words.map((i) => (
                    <button
                      key={i}
                      className="tile"
                      onClick={() => setWords(words.filter((n) => n !== i))}
                    >
                      {exercise.options[i]}
                    </button>
                  ))}
                </div>
                <div className="bank">
                  {exercise.options.map((x, i) => (
                    <button
                      className="tile"
                      key={i}
                      disabled={words.includes(i)}
                      onClick={() => setWords([...words, i])}
                    >
                      {x}
                    </button>
                  ))}
                </div>
              </>
            ) : exercise.kind === "pairs" ? (
              <>
                <p>{exercise.prompt}</p>
                <div className="pairs">
                  {(exercise.options as string[][]).map((col, c) => (
                    <div key={c}>
                      {col.map((x, i) => {
                        const index = c
                          ? Object.values(pairs).includes(x)
                            ? Number(
                                Object.keys(pairs).find(
                                  (k) => pairs[Number(k)] === x,
                                ),
                              )
                            : -1
                          : i;
                        const matched = c ? index >= 0 : pairs[i] !== undefined;
                        return (
                          <button
                            key={x}
                            className={
                              "option " +
                              (matched
                                ? "paired"
                                : !c && left === i
                                  ? "selected"
                                  : "")
                            }
                            onClick={() => {
                              if (matched) {
                                const copy = { ...pairs };
                                delete copy[index];
                                setPairs(copy);
                                setLeft(null);
                              } else if (!c) setLeft(i);
                              else if (left !== null) {
                                setPairs({ ...pairs, [left]: x });
                                setLeft(null);
                              }
                            }}
                          >
                            {matched && <small>{index + 1}</small>}
                            {x}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </>
            ) : exercise.kind === "blank" ? (
              <input
                type="text"
                className={
                  "blankinput" +
                  (reply ? (reply.correct ? " good" : " bad") : "")
                }
                aria-label={t.lesson.typeMissing}
                placeholder={t.lesson.typeMissing}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                autoFocus
              />
            ) : (
              <textarea
                className={reply ? (reply.correct ? "good" : "bad") : undefined}
                aria-label={t.lesson.typeSpanish}
                placeholder={t.lesson.typeSpanish}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                autoFocus
              />
            )}
          </fieldset>
        </main>
      )}
      {error && (
        <div className="errorline" role="alert">
          {error}{" "}
          <button onClick={() => router.push("/learn")}>{t.lesson.returnToPath}</button>
        </div>
      )}
      <footer
        className={
          "lessonfoot " + (reply ? (reply.correct ? "good" : "bad") : "")
        }
      >
        <div>
          {reply ? (
            <div className="feedback" role="status">
              <i>{reply.correct ? "✓" : "×"}</i>
              <div>
                <h2>{reply.correct ? t.lesson.excellent : t.lesson.correctAnswer}</h2>
                {reply.correct && prefs.motivational && (
                  <p>{exercise && exercise.step >= 2 ? t.welcome.amazing : t.welcome.goodJob}</p>
                )}
                {!reply.correct && (
                  <p>
                    {Array.isArray(reply.solution) && exercise?.kind === "pairs"
                      ? (exercise.options as string[][])[0]
                          .map((w, idx) => `${w} = ${reply.solution[idx]}`)
                          .join(" · ")
                      : Array.isArray(reply.solution)
                        ? reply.solution.join(" · ")
                        : reply.solution}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <span />
          )}
          <button
            className={"btn " + (reply && !reply.correct ? "red" : "green")}
            onClick={check}
            disabled={busy || (!reply && !ready)}
          >
            {reply ? t.continueBtn : t.lesson.check}
          </button>
        </div>
      </footer>
      {modal === "complete" && prefs.motivational && prefs.animations && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 24 }, (_, index) => (
            <i
              key={index}
              style={{
                left: ((index * 29) % 97) + "%",
                animationDelay: (index % 5) * 0.08 + "s",
                background: ["#f06a01", "#ffc800", "#1cb0f6", "#ce82ff"][
                  index % 4
                ],
              }}
            />
          ))}
        </div>
      )}
      {modal && (
        <Modal
          title={
            modal === "exit"
              ? t.popups.leaveTitle
              : modal === "complete"
                ? mode === "legendary"
                  ? t.popups.legendaryTitle
                  : t.popups.completeTitle
                : modal === "timeout"
                  ? t.popups.timeoutTitle
                  : t.popups.noHeartsTitle
          }
          onClose={() =>
            modal === "exit" ? setModal("") : router.push("/learn")
          }
        >
          <Art
            name={
              modal === "complete"
                ? "duo-jumpflap.svg"
                : modal === "exit"
                  ? "duo-butterfly.svg"
                  : "hearts.svg"
            }
          />
          <p>
            {modal === "exit"
              ? t.popups.leaveBody
              : modal === "complete"
                ? t.popups.completeBody.replace("{xp}", String(xpEarned))
                : modal === "timeout"
                  ? t.popups.timeoutBody
                  : t.popups.noHeartsBody}
          </p>
          {modal === "complete" && (
            <div className="complete-stats">
              <div>
                <small>{t.popups.totalXp}</small>
                <b>+{xpEarned}</b>
              </div>
              <div>
                <small>{t.popups.accuracy}</small>
                <b>
                  {Math.max(
                    0,
                    Math.round(
                      ((exercise?.total || 5) /
                        ((exercise?.total || 5) + mistakes)) *
                        100,
                    ),
                  )}
                  %
                </b>
              </div>
              <div>
                <small>{t.popups.time}</small>
                <b>
                  {Math.floor((Date.now() - startedAt.current) / 60000)}:
                  {String(
                    Math.floor(((Date.now() - startedAt.current) / 1000) % 60),
                  ).padStart(2, "0")}
                </b>
              </div>
            </div>
          )}
          <button
            className="btn green"
            disabled={busy}
            onClick={async () => {
              if (modal === "exit") {
                setModal("");
                return;
              }
              if (modal === "timeout") {
                setModal("");
                setTimeLeft(mode === "legendary" ? 75 : 90);
                return;
              }
              if (modal === "failed") {
                setBusy(true);
                try {
                  await api("refill", {});
                } catch (e) {
                  setError((e as Error).message);
                  setBusy(false);
                  return;
                }
              }
              router.push("/learn");
            }}
          >
            {modal === "exit"
              ? t.popups.keepLearning
              : modal === "complete"
                ? t.continueBtn
                : modal === "timeout"
                  ? t.popups.tryAgain
                  : busy
                    ? t.popups.refilling
                    : t.popups.refillHearts}
          </button>
          {(modal === "exit" || modal === "failed" || modal === "timeout") && (
            <button
              className="linkbutton"
              onClick={() => router.push("/learn")}
            >
              {modal === "exit" ? t.popups.endSession : modal === "timeout" ? t.popups.returnToPath : t.popups.noThanks}
            </button>
          )}
        </Modal>
      )}
    </div>
  );
}
