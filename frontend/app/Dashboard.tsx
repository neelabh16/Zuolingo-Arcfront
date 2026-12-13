"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Art, Brand, ComingSoonModal, Meter, Modal, State, Skill, api, playTone, speakText, useAppTheme, usePreferences, type ThemeMode } from "./common";
import { getGuidebook } from "./guidebooks";
type LeaderboardData = {
  league: string;
  entries: { name: string; xp: number; me: boolean }[];
};
import { useSiteLang } from "./i18n";
function ChestArt({ state }: { state: "locked" | "ready" | "open" }) {
  if (state === "open") {
    return (
      <svg width="64" height="54" viewBox="0 0 64 54" fill="none" aria-hidden="true">
        <ellipse cx="32" cy="48" rx="24" ry="4" fill="rgba(0,0,0,0.28)" />
        <path d="M10 18L16 5H48L54 18H10Z" fill="#B45309" />
        <rect x="10" y="18" width="44" height="27" rx="5" fill="#92400E" />
        <rect x="14" y="18" width="36" height="7" rx="2" fill="#FCD34D" opacity="0.9" />
        <rect x="17" y="18" width="6" height="27" fill="#F59E0B" />
        <rect x="41" y="18" width="6" height="27" fill="#F59E0B" />
        <rect x="27" y="25" width="10" height="8" rx="3" fill="#FCD34D" />
      </svg>
    );
  }
  const lid = state === "ready" ? "#D97706" : "#495B63";
  const lidTop = state === "ready" ? "#F59E0B" : "#5D707A";
  const body = state === "ready" ? "#B45309" : "#37464F";
  const trim = state === "ready" ? "#FFC800" : "#687B85";
  const keyhole = state === "ready" ? "#78350F" : "#253137";
  return (
    <svg width="64" height="54" viewBox="0 0 64 54" fill="none" aria-hidden="true">
      <ellipse cx="32" cy="48" rx="24" ry="4" fill="rgba(0,0,0,0.28)" />
      <rect x="8" y="8" width="48" height="18" rx="7" fill={lid} />
      <rect x="11" y="8" width="42" height="6" rx="3" fill={lidTop} />
      <rect x="8" y="22" width="48" height="24" rx="5" fill={body} />
      <rect x="7" y="20" width="50" height="6" rx="2" fill={trim} />
      <rect x="15" y="8" width="6" height="38" rx="1" fill={trim} />
      <rect x="43" y="8" width="6" height="38" rx="1" fill={trim} />
      <rect x="26" y="18" width="12" height="14" rx="4" fill={trim} />
      <circle cx="32" cy="23.5" r="2.3" fill={keyhole} />
      <path d="M30.5 25L33.5 25L34.2 29H29.8L30.5 25Z" fill={keyhole} />
    </svg>
  );
}
const nav = [
  ["learn", "Learn"],
  ["practice", "Practice"],
  ["leaderboards", "Leaderboards"],
  ["quests", "Quests"],
  ["shop", "Shop"],
  ["profile", "Profile"],
  ["more", "More"],
];
const COURSE_SECTIONS = [
  {
    id: 1,
    cefr: "A1",
    title: "Section 1",
    units: "10 UNITS",
    quote: "¡Hola!",
    art: "duo-cheer.svg",
    detail: "Learn basic greetings, café orders, family words, and everyday Spanish phrases.",
  },
  {
    id: 2,
    cefr: "A1",
    title: "Section 2",
    units: "31 UNITS",
    quote: "Quiero aprender español.",
    art: "duo-butterfly.svg",
    detail: "Build simple sentences for daily routines, travel, shopping, and preferences.",
  },
  {
    id: 3,
    cefr: "A1",
    title: "Section 3",
    units: "30 UNITS",
    quote: "Sé algunas palabras.",
    art: "duo-jumpflap.svg",
    detail: "Talk about past events, hobbies, schedules, and asking for directions.",
  },
  {
    id: 4,
    cefr: "A2",
    title: "Section 4",
    units: "60 UNITS",
    quote: "Puedo hablar un poco de español con mis amigos.",
    art: "duo-globe.svg",
    detail: "Hold basic conversations with friends, describe experiences, and make plans.",
  },
  {
    id: 5,
    cefr: "B1",
    title: "Section 5",
    units: "250 UNITS",
    quote: "Soy capaz de usar español en mi vida cotidiana.",
    art: "duo-headphones.svg",
    detail: "Use Spanish in everyday work, travel, and social situations with confidence.",
  },
  {
    id: 6,
    cefr: "B1",
    title: "Section 6",
    units: "250 UNITS",
    quote: "Puedo usar expresiones diferentes de acuerdo al contexto social.",
    art: "super.svg",
    detail: "Adapt expressions and tone to different social and professional contexts.",
  },
  {
    id: 7,
    cefr: "B2",
    title: "Section 7",
    units: "180 UNITS",
    quote: "Puedo discutir temas abstractos como mis sueños, metas y proyectos de vida.",
    art: "duo-cheer.svg",
    detail: "Discuss abstract topics like dreams, goals, opinions, and life projects.",
  },
  {
    id: 8,
    cefr: "B2",
    title: "Section 8",
    units: "180 UNITS",
    quote: "Me resulta fácil conversar en español sobre diferentes temas incluso en situaciones imprevistas.",
    art: "duo-globe.svg",
    detail: "Converse fluently across varied topics even in unexpected situations.",
  },
];
export default function Dashboard({ path, guidebookUnit }: { path: string; guidebookUnit?: number }) {
  const router = useRouter();
  const { t } = useSiteLang();
  const navLabels: Record<string, string> = {
    learn: t.navLearn,
    practice: t.navPractice,
    leaderboards: t.navLeaderboards,
    quests: t.navQuests,
    shop: t.navShop,
    profile: t.navProfile,
    more: t.navMore,
  };
  const { theme, themeMode, setTheme } = useAppTheme();
  const { prefs, togglePref } = usePreferences();
  const [settingsTab, setSettingsTab] = useState<"preferences" | "privacy">("preferences");
  const [learner, setLearner] = useState<State>();
  const [board, setBoard] = useState<LeaderboardData>();
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<Skill>();
  const [dialog, setDialog] = useState("");
  const [more, setMore] = useState(false);
  const [error, setError] = useState("");
  const [showTop, setShowTop] = useState(false);
  const [jumpUnit, setJumpUnit] = useState<{
    id: number;
    title: string;
    section?: number;
  }>();
  const [chestReward, setChestReward] = useState<{ unit: number; reward: number }>();
  const [soonFeature, setSoonFeature] = useState("");
  const [viewSection, setViewSection] = useState(1);
  const [sectionDetail, setSectionDetail] = useState<(typeof COURSE_SECTIONS)[number]>();
  const learnerId = learner?.id;
  useEffect(() => {
    if (!learnerId) return;
    const savedView = Number(localStorage.getItem(`zu_view_section_${learnerId}`) || "1");
    setViewSection(savedView >= 1 && savedView <= 8 ? savedView : 1);
  }, [learnerId]);
  useEffect(() => {
    function onScroll() {
      setShowTop(window.scrollY > 360);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  async function refresh() {
    try {
      const [s, lb] = await Promise.all([
        api<State>("state"),
        api<LeaderboardData>("leaderboard").catch(() => undefined),
      ]);
      setLearner(s);
      if (lb) setBoard(lb);
    } catch (e) {
      const msg = (e as Error).message;
      if (msg.includes("profile")) router.replace("/login");
      else setError(msg);
    }
  }
  useEffect(() => {
    refresh();
    setSelected(undefined);
    setDialog("");
    setMore(false);
  }, [path]);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 3500);
      return () => clearTimeout(timer);
    }
  }, [message]);
  useEffect(() => {
    if (!selected && !more) return;
    function onPointerDown(e: PointerEvent) {
      const target = e.target as HTMLElement;
      if (selected && !target.closest(".station")) setSelected(undefined);
      if (more && !target.closest(".morewrap")) setMore(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelected(undefined);
        setMore(false);
      }
    }
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected, more]);
  if (!learner)
    return <main className="loading">{error || t.dash.loadingPath}</main>;
  const open = learner.skills.find((k) => k.done < k.total);
  const activeSection = open
    ? (learner.units.find((u) => u.id === open.unit)?.section ?? 1)
    : 8;
  const effectiveSection = viewSection <= activeSection ? viewSection : activeSection;
  const completed = learner.skills.filter((k) => k.done === k.total).length;
  async function updateGoal(nextGoal: number) {
    try {
      await api("goal", { goal: nextGoal });
      await refresh();
      setMessage(t.dash.goalUpdatedMsg.replace("{goal}", String(nextGoal)));
    } catch (e) {
      setMessage((e as Error).message);
    }
  }
  function play(k: Skill, mode: "standard" | "timed" | "legendary" = "standard") {
    if (!learner?.hearts) {
      setDialog("Out of hearts");
      return;
    }
    router.push(
      mode === "standard" ? "/lesson/" + k.id : `/lesson/${k.id}?mode=${mode}`,
    );
  }
  async function refill() {
    try {
      await api("refill", {});
      await refresh();
      setDialog("");
      setMessage(t.dash.heartsFullMsg);
    } catch (e) {
      setMessage((e as Error).message);
    }
  }
  const quests = (
    <div className="questrow">
      <Art name="xp.svg" />
      <div>
        <b>{t.dash.earnXp.replace("{goal}", String(learner.goal))}</b>
        <Meter value={learner.daily} max={learner.goal} />
        <small>
          {Math.min(learner.daily, learner.goal)} / {learner.goal} XP
        </small>
      </div>
    </div>
  );
  const scores = [
    ["streak", learner.streak, t.dash.dayStreak],
    ["xp", learner.xp, t.dash.totalXp],
    ["hearts", learner.hearts, t.dash.hearts],
    ["gems", learner.gems ?? 500, t.dash.gems],
  ] as const;
  return (
    <div className="shell" data-theme={theme} data-page={path}>
      <aside className="side">
        <Brand />
        {nav.map(([id, label]) =>
          id === "more" ? (
            <div key={id} className="morewrap">
              <button
                className={"navitem " + (path === "settings" ? "active" : "")}
                aria-expanded={more}
                aria-haspopup="menu"
                onClick={() => setMore(!more)}
              >
                <Art name="more.svg" />
                {navLabels[id] || label}
              </button>
              {more && (
                <div className="moremenu" role="menu">
                  <div className="moregroup">
                    <button
                      type="button"
                      className="moreitem"
                      onClick={() => {
                        setMore(false);
                        setSoonFeature(t.footer.links.det);
                      }}
                    >
                      <Art name="det-test.svg" width={26} height={26} />
                      <span>{t.footer.links.det.toUpperCase()}</span>
                    </button>
                    <button
                      type="button"
                      className="moreitem"
                      onClick={() => {
                        setMore(false);
                        setSoonFeature(t.footer.links.podcast);
                      }}
                    >
                      <span className="morepod" aria-hidden="true">🎧</span>
                      <span>{t.dash.podcast}</span>
                    </button>
                  </div>
                  <div className="moregroup">
                    {learner.name === "Sample learner" && (
                      <Link href="/signup" className="moreitem">
                        {t.dash.createProfile.toUpperCase()}
                      </Link>
                    )}
                    <Link href="/settings" className="moreitem">
                      {t.settings.toUpperCase()}
                    </Link>
                    <button
                      type="button"
                      className="moreitem"
                      onClick={() => {
                        setMore(false);
                        setSoonFeature(t.popups.helpCenter);
                      }}
                    >
                      {t.dash.help}
                    </button>
                    {learner.name === "Sample learner" ? (
                      <Link href="/login" className="moreitem">
                        {t.dash.signIn.toUpperCase()}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="moreitem"
                        onClick={async () => {
                          try {
                            await api("logout", {});
                            router.push("/");
                          } catch (e) {
                            setMessage((e as Error).message);
                          }
                        }}
                      >
                        {t.signOut.toUpperCase()}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              key={id}
              href={"/" + id}
              aria-current={path === id ? "page" : undefined}
              className={
                "navitem " +
                (path === id ||
                (id === "learn" && (path === "sections" || path === "guidebook"))
                  ? "active"
                  : "")
              }
            >
              <Art name={id + ".svg"} />
              {navLabels[id] || label}
            </Link>
          ),
        )}
      </aside>
      <main className="workspace">
        <div className="dashboard">
          {path === "learn" ? (
            <>
              {(() => {
                const secUnits = learner.units.filter(
                  (u) => (u.section ?? 1) === effectiveSection,
                );
                const displayUnits = secUnits.length
                  ? secUnits
                  : learner.units.filter((u) => (u.section ?? 1) === 1);
                const activeUnitId =
                  open?.unit ??
                  displayUnits[displayUnits.length - 1]?.id ??
                  1;
                return displayUnits.map((u, unitIdx) => {
                  const unitSkills = learner.skills.filter((k) => k.unit === u.id);
                  const unitLocked = u.id > activeUnitId;
                  const unitMascots = [
                    "duo-cheer.svg",
                    "lily-doomscroll.svg",
                    "falstaff-fishing.svg",
                    "duo-globe.svg",
                    "junior-pogo.svg",
                    "zari-gaming.svg",
                    "duo-butterfly.svg",
                    "bea-tennis.svg",
                    "duo-headphones.svg",
                    "duo-jumpflap.svg",
                  ];
                  return (
                    <section
                      className={"unit unit" + ((unitIdx % 10) + 1)}
                      key={u.id}
                    >
                      {unitIdx > 0 && (
                        <div className="unitdiv">
                          <span>{u.title}</span>
                        </div>
                      )}
                      <div className="banner">
                        <div>
                          <strong>
                            <Link href="/sections">
                              {t.dash.sectionUnit
                                .replace("{sec}", String(effectiveSection))
                                .replace("{unit}", String(unitIdx + 1))}
                            </Link>
                          </strong>
                          <h2>{u.title}</h2>
                        </div>
                      <Link
                        className="guidebtn"
                        href={`/guidebook/${u.id}`}
                        aria-label={t.dash.guidebook + ": " + u.title}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M7 3C5.343 3 4 4.343 4 6v12c0 1.657 1.343 3 3 3h11c1.657 0 3-1.343 3-3V6c0-1.657-1.343-3-3-3H7Zm3 5a1 1 0 0 1 1-1h5a1 1 0 1 1 0 2h-5a1 1 0 0 1-1-1Zm0 4a1 1 0 0 1 1-1h5a1 1 0 1 1 0 2h-5a1 1 0 0 1-1-1Zm1 3a1 1 0 1 0 0 2h3a1 1 0 1 0 0-2h-3Z"
                            fill="currentColor"
                          />
                          <circle cx="4" cy="7.5" r="1.6" fill="currentColor" />
                          <circle cx="4" cy="12" r="1.6" fill="currentColor" />
                          <circle cx="4" cy="16.5" r="1.6" fill="currentColor" />
                        </svg>
                        <span>{t.dash.guidebook}</span>
                      </Link>
                    </div>
                    <div className="pathway">
                      {unitSkills.map((k, i) => {
                        const locked = open && k.id > open.id;
                        const active = k.id === open?.id;
                        const isJump = unitLocked && i === 0;
                        const offsets = [0, -45, -72, -45, 0, 45, 72, 45];
                        const isLastInCourse =
                          u.id === learner.units.length && i === unitSkills.length - 1;
                        return (
                          <div key={k.id}>
                            <div
                              className="station"
                              style={{ left: offsets[i % offsets.length] }}
                            >
                              {active && selected?.id !== k.id && <div className="startlabel">{t.dash.start}</div>}
                              {isJump && (
                                <div className="startlabel jump">{t.dash.jumpHereQ}</div>
                              )}
                              <button
                                aria-expanded={locked || isJump ? undefined : selected?.id === k.id}
                                aria-label={
                                  isJump
                                    ? `Jump to Unit ${u.id}: ${u.title}`
                                    : k.title +
                                      ", " +
                                      (locked
                                        ? "locked"
                                        : k.done + "/" + k.total + " lessons completed")
                                }
                                className={
                                  "node " +
                                  (isJump
                                    ? "jump"
                                    : locked
                                      ? "locked"
                                      : active
                                        ? "current"
                                        : k.legendary
                                          ? "legendary"
                                          : "finished")
                                }
                                onClick={() => {
                                  if (isJump) {
                                    setJumpUnit(u);
                                    return;
                                  }
                                  if (locked) {
                                    setMessage(
                                      t.dash.completePrev.replace("{title}", k.title),
                                    );
                                    return;
                                  }
                                  setSelected(
                                    selected?.id === k.id ? undefined : k,
                                  );
                                }}
                              >
                                {isJump ? (
                                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M4 6v12l8.5-6L4 6Zm9 0v12l8.5-6L13 6Z" />
                                  </svg>
                                ) : isLastInCourse && locked ? (
                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M5 4h14v4a5 5 0 0 1-4 4.9V16h3v3H6v-3h3v-3.1A5 5 0 0 1 5 8V4Z" />
                                  </svg>
                                ) : locked ? (
                                  i % 3 === 1 ? (
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                      <path d="M4 13a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-2v-7h2v-1a6 6 0 1 0-12 0v1h2v7H6a2 2 0 0 1-2-2v-5Z" />
                                    </svg>
                                  ) : i % 3 === 2 ? (
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z" />
                                    </svg>
                                  ) : (
                                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                      <path d="M12 2.5l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 17.06l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.5z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
                                    </svg>
                                  )
                                ) : active ? (
                                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M12 2.5l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 17.06l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.5z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
                                  </svg>
                                ) : (
                                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                )}
                                {(active || (k.done > 0 && k.done < k.total)) && (
                                  <i
                                    className="ring"
                                    style={{
                                      background:
                                        "conic-gradient(var(--unit) " +
                                        (k.done / k.total) * 360 +
                                        "deg, var(--ringtrack, #37464f) 0)",
                                    }}
                                  />
                                )}
                              </button>
                              {selected?.id === k.id && (
                                <div className="nodecard">
                                  <b>{k.title}</b>
                                  <p>
                                    {k.done === k.total
                                      ? t.dash.skillComplete
                                      : t.dash.lessonOf
                                          .replace("{done}", String(k.done + 1))
                                          .replace("{total}", String(k.total))}
                                  </p>
                                  <button className="btn" onClick={() => play(k)}>
                                    {k.done === k.total ? t.dash.practice : t.dash.start} +15
                                    XP
                                  </button>
                                  {k.done === k.total && (
                                    <button
                                      className="btn purple"
                                      onClick={() => play(k, "legendary")}
                                    >
                                      {k.legendary ? "Legendary ★" : "Legendary +40 XP"}
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                            {i === 1 && (
                              <div
                                className="station cheststation"
                                style={{ left: offsets[(i + 1) % offsets.length] }}
                              >
                                {(() => {
                                  const chestOpen = (learner.chests || []).includes(u.id);
                                  const chestReady =
                                    !chestOpen &&
                                    unitSkills.slice(0, 2).every((sk) => sk.done === sk.total);
                                  const chestState = chestOpen
                                    ? "open"
                                    : chestReady
                                      ? "ready"
                                      : "locked";
                                  return (
                                    <button
                                      type="button"
                                      className={"chestbtn " + chestState}
                                      aria-label={
                                        chestOpen
                                          ? "Claimed treasure chest"
                                          : chestReady
                                            ? "Open treasure chest"
                                            : "Locked treasure chest"
                                      }
                                      onClick={async () => {
                                        if (chestState === "locked") {
                                          setMessage(
                                            "Complete the previous skill to unlock this chest!",
                                          );
                                          return;
                                        }
                                        if (chestState === "open") {
                                          setMessage("You’ve already claimed this chest.");
                                          return;
                                        }
                                        try {
                                          const res = await api<{
                                            gems: number;
                                            reward: number;
                                            unit: number;
                                          }>(`chest/${u.id}`, {});
                                          await refresh();
                                          playTone("win");
                                          setChestReward({
                                            unit: u.id,
                                            reward: res.reward,
                                          });
                                        } catch (e) {
                                          setMessage((e as Error).message);
                                        }
                                      }}
                                    >
                                      <ChestArt state={chestState} />
                                    </button>
                                  );
                                })()}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <Art
                        className={"pathmascot" + (unitLocked ? " locked" : "")}
                        name={unitMascots[(u.id - 1) % unitMascots.length]}
                      />
                    </div>
                  </section>
                  );
                });
              })()}
              <div className="box sectionnext">
                <span className="upnextpill">{t.dash.upNext}</span>
                <h3>
                  🔒{" "}
                  {effectiveSection < 8
                    ? t.dash.sectionN.replace("{n}", String(effectiveSection + 1))
                    : t.dash.dailyRefresh}
                </h3>
                <p>
                  {t.dash.upNextDesc}
                </p>
                <button
                  type="button"
                  className="btn jumpsectionbtn"
                  onClick={() => {
                    const nextSec = effectiveSection < 8 ? effectiveSection + 1 : 8;
                    const firstUnitOfNext = learner.units.find(
                      (u) => (u.section ?? 1) === nextSec,
                    );
                    setJumpUnit({
                      id: firstUnitOfNext?.id ?? learner.units.length + 1,
                      section: nextSec,
                      title:
                        effectiveSection < 8
                          ? t.dash.sectionN.replace("{n}", String(nextSec))
                          : t.dash.dailyRefresh,
                    });
                  }}
                >
                  {t.dash.jumpHereQ}
                </button>
              </div>
            </>
          ) : path === "guidebook" ? (
            (() => {
              const unitNum = guidebookUnit || 1;
              const unitObj = learner.units.find((u) => u.id === unitNum);
              const gb = getGuidebook(unitNum, unitObj?.title);
              return (
                <div className="gbpage">
                  <div className="gbtopbar">
                    <Link href="/learn" className="gbback">
                      {t.dash.back}
                    </Link>
                  </div>
                  <div className="gbhero">
                    <div className="gbmascot">
                      <Art name="duo-cheer.svg" />
                    </div>
                    <div>
                      <h1>
                        {t.dash.guidebookTitle.replace("{unit}", String(unitNum))}
                      </h1>
                      <p>{t.dash.guidebookSub}</p>
                    </div>
                  </div>
                  <section className="gbsection">
                    <h2 className="gbeyebrow">{t.dash.keyPhrases}</h2>
                    <div className="gbphrases">
                      {gb.phrases.map((p) => (
                        <div key={p.es} className="gbphrase">
                          <button
                            type="button"
                            className="gbspeak"
                            aria-label={"Play audio: " + p.es}
                            onClick={() => speakText(p.es, "es-ES")}
                          >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path d="M11 5L6 9H3v6h3l5 4V5Z" fill="currentColor" />
                              <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                            </svg>
                          </button>
                          <div>
                            <b className="gbspanish">{p.es}</b>
                            <span className="gbenglish">{p.en}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className="gbtip">
                    <span className="gbeyebrow">{t.dash.tipLabel}</span>
                    <h2>{gb.tip.title}</h2>
                    <p className="gbtipbody">
                      {gb.tip.bodyParts.map((part, idx) =>
                        part.highlight ? (
                          <strong key={idx} className="gbhl">
                            {part.text}
                          </strong>
                        ) : (
                          <span key={idx}>{part.text}</span>
                        ),
                      )}
                    </p>
                    <div className="gbtablewrap">
                      <table className="gbtable">
                        <thead>
                          <tr>
                            <th>{gb.tip.headers[0]}</th>
                            <th>{gb.tip.headers[1]}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gb.tip.rows.map(([left, right]) => (
                            <tr key={left}>
                              <td className="gbhl">{left}</td>
                              <td>{right}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="gbexamples">
                      {gb.tip.examples.map((ex) => (
                        <div key={ex.es} className="gbexrow">
                          <button
                            type="button"
                            className="gbspeak"
                            aria-label={"Play audio: " + ex.es}
                            onClick={() => speakText(ex.es, "es-ES")}
                          >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path d="M11 5L6 9H3v6h3l5 4V5Z" fill="currentColor" />
                              <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                            </svg>
                          </button>
                          <div>
                            <b className="gbexes">
                              {ex.parts.map((part, idx) =>
                                part.highlight ? (
                                  <span key={idx} className="gbhl">
                                    {part.text}
                                  </span>
                                ) : (
                                  <span key={idx}>{part.text}</span>
                                ),
                              )}
                            </b>
                            <span className="gbenglish">{ex.en}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              );
            })()
          ) : path === "sections" ? (
            <div className="secpage">
              <div className="sectopbar">
                <Link href="/learn" className="secback">
                  {t.dash.back}
                </Link>
              </div>
              {COURSE_SECTIONS.map((sec) => {
                const unlocked = sec.id <= activeSection;
                const secUnitIds = new Set(
                  learner.units
                    .filter((u) => (u.section ?? 1) === sec.id)
                    .map((u) => u.id),
                );
                const secSkills = learner.skills.filter((k) =>
                  secUnitIds.has(k.unit),
                );
                const secDone = secSkills.filter((k) => k.done === k.total).length;
                const pct = secSkills.length
                  ? Math.round((secDone / secSkills.length) * 100)
                  : 0;
                return (
                  <div
                    key={sec.id}
                    className={"box seccard " + (unlocked ? "open" : "locked")}
                  >
                    <div className="secleft">
                      <button
                        type="button"
                        className="secdetails"
                        onClick={() => setSectionDetail(sec)}
                      >
                        {sec.cefr} • {t.dash.seeDetails}
                      </button>
                      <h2>{sec.title}</h2>
                      {unlocked ? (
                        <div className="secprog">
                          <div className="secbar">
                            <i style={{ width: `${Math.max(8, pct)}%` }} />
                            <span>{pct}%</span>
                          </div>
                          <span className="sectrophy" aria-hidden="true">
                            🏆
                          </span>
                        </div>
                      ) : (
                        <p className="secunits">🔒 {sec.units}</p>
                      )}
                      {unlocked ? (
                        <button
                          type="button"
                          className="btn blue secbtn"
                          onClick={() => {
                            setViewSection(sec.id);
                            localStorage.setItem(`zu_view_section_${learner.id}`, String(sec.id));
                            router.push("/learn");
                          }}
                        >
                          {t.continueBtn}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn secbtn"
                          onClick={async () => {
                            try {
                              await api(`jump/11?section=${sec.id}`, {});
                              await refresh();
                              setViewSection(sec.id);
                              localStorage.setItem(`zu_view_section_${learner.id}`, String(sec.id));
                              setMessage(`Unlocked ${sec.title}! (+25 XP)`);
                            } catch (e) {
                              setMessage((e as Error).message);
                            }
                          }}
                        >
                          {t.dash.jumpTo.replace("{title}", sec.title)}
                        </button>
                      )}
                    </div>
                    <div className="secright">
                      <div className="secbubble">{sec.quote}</div>
                      <Art name={sec.art} className="secart" />
                    </div>
                  </div>
                );
              })}
              <div className="box seccard locked">
                <div className="secleft">
                  <h2>{t.dash.dailyRefresh}</h2>
                  <p className="secunits">🔒 {t.dash.levels6}</p>
                  <p className="secrefreshcopy">
                    {t.dash.completeCourseUnlock}
                  </p>
                </div>
                <div className="secright">
                  <Art name="duo-jumpflap.svg" className="secart" />
                </div>
              </div>
            </div>
          ) : path === "leaderboards" ? (
            learner.skills.reduce((acc, s) => acc + s.done, 0) < 3 ? (
              <div className="lblocked">
                <div className="shields3" aria-hidden="true">
                  <span className="sh bronze" />
                  <span className="sh gold">🪶</span>
                  <span className="sh silver" />
                </div>
                <h1>{t.dash.unlockLeaderboards}</h1>
                <p>
                  {(() => {
                    const rem =
                      3 - learner.skills.reduce((acc, s) => acc + s.done, 0);
                    return t.dash.completeMoreLessons.replace("{n}", String(rem));
                  })()}
                </p>
                <Link className="btn startlessbtn" href="/learn">
                  {t.dash.startLesson}
                </Link>
                <div className="lbskel" aria-hidden="true">
                  {[90, 120, 68, 136].map((w, idx) => (
                    <div key={idx} className="lbskelrow">
                      <i className="skdot" />
                      <i className="skav" />
                      <i className="skbar" style={{ width: w }} />
                      <i className="skxp" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
            <>
              <div className="pagehead">
                <Art name="leaderboards.svg" />
                <h1>{board?.league || t.dash.bronzeLeague}</h1>
                <p>{t.dash.weeklyLeaderboard}</p>
              </div>
              {(board?.entries || []).map((row, i) => (
                <div key={row.name + "-" + i}>
                  <div className={"ranking " + (row.me ? "me" : "")}>
                    <b className={"ranknum" + (i < 3 ? " top" + (i + 1) : "")}>
                      {i + 1}
                    </b>
                    <span
                      className="face"
                      style={{
                        background: [
                          "#ce82ff",
                          "#ffc800",
                          "#ff9600",
                          "#1cb0f6",
                          "#f06a01",
                        ][i % 5],
                      }}
                    >
                      {row.name[0]}
                    </span>
                    <b>{row.name}</b>
                    <span>{row.xp} XP</span>
                  </div>
                  {i === 2 && (
                    <div className="promo-zone">{t.dash.promotionZone}</div>
                  )}
                </div>
              ))}
            </>
            )
          ) : path === "profile" ? (
            <>
              <div className="profilepic">
                <Art name="profile.svg" />
              </div>
              <h1>{learner.name}</h1>
              <p className="profilesub">
                <Art width={28} name="flag-es.svg" />
                <span>{t.dash.learningSpanish}</span>
                <span>·</span>
                <span>{t.dash.joined.replace("{date}", learner.joined)}</span>
              </p>
              <hr />
              <h2>{t.dash.statistics}</h2>
              <div className="statgrid">
                {scores.map(([id, v, label]) => (
                  <div key={id}>
                    <Art name={id + ".svg"} />
                    <div>
                      <b>{v}</b>
                      <small>{label}</small>
                    </div>
                  </div>
                ))}
              </div>
              <h2>{t.dash.achievements}</h2>
              <div className="badgegrid">
                {(learner.badges || []).map((b) => (
                  <div
                    key={b.id}
                    className={"box badgecard " + (b.unlocked ? "unlocked" : "")}
                  >
                    <div className="badgetop">
                      <span className="badgeicon" aria-hidden="true">
                        {b.id === "wildfire"
                          ? "🔥"
                          : b.id === "sage"
                            ? "⚡"
                            : b.id === "scholar"
                              ? "🎓"
                              : "👑"}
                      </span>
                      <div>
                        <b>{b.title}</b>
                        <p>{b.desc}</p>
                      </div>
                      <small className="badgepill">
                        {b.unlocked ? t.dash.unlocked : `${b.progress}/${b.target}`}
                      </small>
                    </div>
                    <Meter value={b.progress} max={b.target} />
                  </div>
                ))}
              </div>
              <h2>{t.dash.friends}</h2>
              <div className="box">
                <b>{t.dash.followFriends}</b>
                <p>{t.dash.friendsSoon}</p>
              </div>
            </>
          ) : path === "quests" ? (
            <>
              <div className="feature questhero">
                <div>
                  <h1>{t.dash.welcomeExcl}</h1>
                  <p>
                    {t.dash.questsIntro}
                  </p>
                </div>
                <Art name="duo-cheer.svg" />
              </div>
              <div className="questhead">
                <h2>{t.dash.dailyQuests}</h2>
                <span className="questtimer">{t.dash.hours2}</span>
              </div>
              <div className="box">{quests}</div>
              <div className="box questlocked">
                <span className="questlock" aria-hidden="true">
                  🔒
                </span>
                <span>{t.dash.moreQuestsSoon}</span>
              </div>
            </>
          ) : path === "practice" ? (
            <>
              <h1>{t.dash.practiceHub}</h1>
              <div className="feature">
                <div>
                  <strong>{t.dash.todaysReview}</strong>
                  <h2>{t.dash.keepSharp}</h2>
                </div>
                <Art name="duo-headphones.svg" />
              </div>
              <h2>{t.dash.yourPractice}</h2>
              {learner.skills
                .filter((k) => k.done > 0 || k.id === open?.id)
                .map((k) => (
                  <div key={k.id} className="practicecard">
                    <button
                      className="option practiceopt"
                      onClick={() => play(k)}
                    >
                      <span>
                        {k.title}{" "}
                        {k.legendary ? <em className="legtag">{t.dash.legendaryTag}</em> : null}
                      </span>
                      <span>
                        {k.done === k.total
                          ? t.dash.reviewXp
                          : `${k.done}/${k.total} · +15 XP`}
                      </span>
                    </button>
                    <div className="practiceactions">
                      <button
                        type="button"
                        className="btn timedbtn"
                        onClick={() => play(k, "timed")}
                      >
                        {t.dash.timedXp}
                      </button>
                      <button
                        type="button"
                        className="btn legendbtn"
                        onClick={() => play(k, "legendary")}
                      >
                        {t.dash.legendaryXp}
                      </button>
                    </div>
                  </div>
                ))}
            </>
          ) : path === "shop" ? (
            <div className="shopwrap">
              <div className={learner.name === "Sample learner" ? "shopblur" : ""}>
                <h2>{t.dash.heartsHeading}</h2>
                <div className="shoprow">
                  <Art name="hearts.svg" />
                  <div>
                    <h3>{t.dash.refillHearts}</h3>
                    <p>{t.dash.refillHeartsDesc}</p>
                  </div>
                  <button
                    className={"btn shopact" + (learner.hearts === 5 ? " muted" : "")}
                    onClick={() => {
                      if (learner.hearts === 5) {
                        setMessage(t.dash.heartsFullMsg);
                        return;
                      }
                      refill();
                    }}
                  >
                    {learner.hearts === 5 ? t.dash.full : t.dash.refillBtn}
                  </button>
                </div>
                <h2>{t.dash.powerUps}</h2>
                <div className="shoprow">
                  <svg width="72" height="72" viewBox="0 0 64 64" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <path d="M32 6L49 20V44L32 58L15 44V20L32 6Z" fill="#49C0F8" />
                    <path d="M32 6L49 20V44L32 58V6Z" fill="#1CB0F6" />
                    <path d="M32 18L40 26V38L32 46L24 38V26L32 18Z" fill="#B8ECFF" opacity="0.65" />
                  </svg>
                  <div>
                    <h3>
                      {t.dash.streakFreeze}{" "}
                      <span className="equipbadge">
                        {t.dash.equippedBadge.replace("{n}", String(learner.freezes ?? 0))}
                      </span>
                    </h3>
                    <p>
                      {t.dash.streakFreezeDesc}
                    </p>
                  </div>
                  <button
                    className={
                      "btn shopact" +
                      ((learner.gems ?? 500) < 600 || (learner.freezes ?? 0) >= 2
                        ? " muted"
                        : "")
                    }
                    onClick={async () => {
                      if ((learner.freezes ?? 0) >= 2) {
                        setMessage(t.dash.maxFreezesMsg);
                        return;
                      }
                      const currentGems = learner.gems ?? 500;
                      if (currentGems < 600) {
                        setMessage(
                          t.dash.needMoreGemsMsg.replace("{need}", String(600 - currentGems)),
                        );
                        return;
                      }
                      try {
                        await api("freeze", {});
                        await refresh();
                        playTone("win");
                        setMessage(t.dash.freezeEquippedMsg);
                      } catch (e) {
                        setMessage((e as Error).message);
                      }
                    }}
                  >
                    {(learner.freezes ?? 0) >= 2
                      ? t.dash.equippedBtn
                      : t.dash.getFor600}
                  </button>
                </div>
              </div>
              {learner.name === "Sample learner" && (
                <div className="shopgate">
                  <h3>
                    {t.dash.gemsShopGate.replace("{gems}", String(learner.gems ?? 500))}
                  </h3>
                  <Link className="btn green" href="/signup">
                    {t.dash.createProfile}
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="prefpage">
              <h1>
                {settingsTab === "preferences"
                  ? t.dash.preferences
                  : t.dash.privacySettings}
              </h1>
              {settingsTab === "preferences" ? (
                <>
                  <section className="prefgroup">
                    <h2>{t.dash.lessonExperience}</h2>
                    {(
                      [
                        ["sound", t.dash.soundEffects],
                        ["animations", t.dash.animations],
                        ["motivational", t.dash.motivationalMessages],
                        ["listening", t.dash.listeningExercises],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="prefrow">
                        <span>{label}</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={prefs[key]}
                          aria-label={label}
                          className={"duotoggle" + (prefs[key] ? " on" : "")}
                          onClick={() => togglePref(key)}
                        />
                      </div>
                    ))}
                  </section>
                  <section className="prefgroup">
                    <h2>{t.dash.appearance}</h2>
                    <label className="preflabel" htmlFor="dark-mode-select">
                      {t.dash.darkMode}
                    </label>
                    <div className="prefselectwrap">
                      <select
                        id="dark-mode-select"
                        className="prefselect"
                        style={{ appearance: "none", WebkitAppearance: "none" }}
                        value={themeMode}
                        onChange={(e) => {
                          const next = e.target.value as ThemeMode;
                          setTheme(next);
                          setMessage(
                            next === "dark"
                              ? t.dash.darkEnabled
                              : next === "light"
                                ? t.dash.lightEnabled
                                : t.dash.systemEnabled,
                          );
                        }}
                      >
                        <option value="system">{t.dash.systemDefault}</option>
                        <option value="dark">{t.dash.darkOption}</option>
                        <option value="light">{t.dash.lightOption}</option>
                      </select>
                      <svg
                        className="prefchev"
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 6L8 10.5L12.5 6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </section>
                </>
              ) : (
                <>
                  <section className="prefgroup">
                    <h2>{t.dash.privacySettings}</h2>
                    <p className="prefdesc">{t.dash.privacyDesc}</p>
                    <div className="prefrow">
                      <span>{t.dash.publicProfile}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={prefs.publicProfile}
                        aria-label={t.dash.publicProfile}
                        className={"duotoggle" + (prefs.publicProfile ? " on" : "")}
                        onClick={() => togglePref("publicProfile")}
                      />
                    </div>
                    <div className="prefrow">
                      <span>{t.dash.personalizedAds}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={prefs.personalizedAds}
                        aria-label={t.dash.personalizedAds}
                        className={"duotoggle" + (prefs.personalizedAds ? " on" : "")}
                        onClick={() => togglePref("personalizedAds")}
                      />
                    </div>
                  </section>
                  <section className="prefgroup">
                    <h2>{t.dash.account}</h2>
                    <div className="settingrow">
                      <span>{t.dash.learnerProfile}</span>
                      <b>{learner.name}</b>
                    </div>
                    <div className="settingrow">
                      <span>{t.dash.course}</span>
                      <b>{t.dash.spanish}</b>
                    </div>
                    <div className="settingrow">
                      <span>{t.dash.dailyGoal}</span>
                      <div className="goalpills">
                        {[10, 20, 30, 50].map((g) => (
                          <button
                            key={g}
                            type="button"
                            className={
                              "goalpill " + (learner.goal === g ? "active" : "")
                            }
                            onClick={() => updateGoal(g)}
                          >
                            {g} XP
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginTop: 18 }}>
                      <button
                        className="btn"
                        onClick={async () => {
                          try {
                            await api("logout", {});
                            router.push("/");
                          } catch (e) {
                            setMessage((e as Error).message);
                          }
                        }}
                      >
                        {t.signOut}
                      </button>
                    </div>
                  </section>
                </>
              )}
            </div>
          )}
        </div>
        <aside className="rail">
          {path === "settings" ? (
            <div className="settingsrail">
              <div className="box railcard settingsnav">
                <h3>{t.dash.account}</h3>
                <button
                  type="button"
                  className={settingsTab === "preferences" ? "active" : undefined}
                  onClick={() => setSettingsTab("preferences")}
                >
                  {t.dash.preferences}
                </button>
                <button
                  type="button"
                  className={settingsTab === "privacy" ? "active" : undefined}
                  onClick={() => setSettingsTab("privacy")}
                >
                  {t.dash.privacySettings}
                </button>
              </div>
              <div className="box railcard settingsnav">
                <h3>{t.dash.support}</h3>
                <button
                  type="button"
                  onClick={() => setSoonFeature(t.dash.helpCenter)}
                >
                  {t.dash.helpCenter}
                </button>
              </div>
            </div>
          ) : (
            <>
          <div className="topstats">
            <button
              title={t.dash.spanish}
              onClick={() => setDialog("Spanish course")}
            >
              <Art name="flag-es.svg" />
            </button>
            {scores.map(([id, v, label]) => (
              <button
                title={label}
                className={
                  id + ((id === "streak" || id === "xp") && v === 0 ? " zero" : "")
                }
                key={id}
                onClick={() => setDialog(id)}
              >
                <Art name={id + ".svg"} />
                {v}
              </button>
            ))}
          </div>
          {path === "leaderboards" && (
            <div className="box railcard lbinfo">
              <div className="lbinfotxt">
                <small>{t.dash.whatAreLb}</small>
                <b>{t.dash.doLessonsCompete}</b>
                <p>
                  {t.dash.lbInfoDesc}
                </p>
              </div>
              <Art name="duo-cheer.svg" />
            </div>
          )}
          {path === "quests" && (
            <div className="box railcard monthcard">
              <div className="monthrow">
                <div>
                  <h3>{t.dash.monthlySoon}</h3>
                  <p>
                    {t.dash.monthlyDesc}
                  </p>
                </div>
                <Art name="xp.svg" />
              </div>
              <Link className="btn startlessbtn" href="/learn">
                {t.dash.startLesson}
              </Link>
            </div>
          )}
          {path !== "leaderboards" && (
            <div className="box railcard">
              {learner.skills.reduce((acc, s) => acc + s.done, 0) < 3 ? (
                <>
                  <div className="boxtitle">
                    <h3>{t.dash.unlockLeaderboards}</h3>
                  </div>
                  <div className="questrow">
                    <span className="lockshield" aria-hidden="true">
                      🛡️
                    </span>
                    <p>
                      {(() => {
                        const rem =
                          3 - learner.skills.reduce((acc, s) => acc + s.done, 0);
                        return t.dash.completeMoreLessons.replace("{n}", String(rem));
                      })()}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="boxtitle">
                    <h3>{t.dash.bronzeLeague}</h3>
                    <Link href="/leaderboards">{t.dash.viewLeague}</Link>
                  </div>
                  <div className="questrow">
                    <Art name="leaderboards.svg" />
                    <p>{t.dash.climbLb}</p>
                  </div>
                </>
              )}
            </div>
          )}
          {path !== "quests" && path !== "leaderboards" && (
            <div className="box railcard">
              <div className="boxtitle">
                <h3>{t.dash.dailyQuests}</h3>
                <Link href="/quests">{t.dash.viewAll}</Link>
              </div>
              {quests}
            </div>
          )}
          {path !== "quests" && path !== "leaderboards" &&
            (learner.name === "Sample learner" ? (
            <div className="box railcard guestcard">
              <h3>{t.dash.saveProgressTitle}</h3>
              <Link className="btn green guestbtn" href="/signup">
                {t.dash.createProfile}
              </Link>
              <Link className="btn blue guestbtn" href="/login">
                {t.dash.signIn}
              </Link>
            </div>
          ) : (
            <div className="box railcard">
              <h3>{t.dash.yourProgress}</h3>
              <p>
                {t.dash.skillsComplete
                  .replace("{done}", String(completed))
                  .replace("{total}", String(learner.skills.length))}
              </p>
              <Meter value={completed} max={learner.skills.length} />
            </div>
          ))}
          {path !== "leaderboards" && path !== "settings" && (
            <div className="railfooter">
              {[
                t.footer.about,
                t.footer.links.blog,
                t.footer.links.store,
                t.footer.links.efficacy,
                t.footer.links.careers,
                t.footer.links.investors,
                t.footer.links.terms,
                t.footer.links.privacyLink,
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSoonFeature(item)}
                >
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          )}
            </>
          )}
        </aside>
      </main>
      {showTop && path === "learn" && (
        <button
          type="button"
          className="scrolltop"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑
        </button>
      )}
      {soonFeature && (
        <ComingSoonModal
          feature={soonFeature}
          onClose={() => setSoonFeature("")}
        />
      )}
      {sectionDetail && (
        <Modal
          title={`${sectionDetail.title} (${sectionDetail.cefr})`}
          onClose={() => setSectionDetail(undefined)}
        >
          <Art name={sectionDetail.art} />
          <p>{sectionDetail.detail}</p>
          <p>
            <strong>{sectionDetail.units}</strong> · {t.popups.spanishCourse}
          </p>
          <button
            className="btn blue"
            onClick={() => setSectionDetail(undefined)}
          >
            {t.popups.gotIt}
          </button>
        </Modal>
      )}
      {chestReward && (
        <Modal
          title={t.popups.chestTitle}
          onClose={() => setChestReward(undefined)}
        >
          <Art name="gems.svg" />
          <p>
            {t.popups.chestFound
              .replace("{gems}", String(chestReward.reward))
              .replace("{unit}", String(chestReward.unit))}
          </p>
          <button
            className="btn green"
            onClick={() => setChestReward(undefined)}
          >
            {t.continueBtn}
          </button>
        </Modal>
      )}
      {jumpUnit && (
        <Modal
          title={
            jumpUnit.section
              ? t.popups.jumpSection2.replace("2", String(jumpUnit.section))
              : jumpUnit.id > learner.units.length
                ? t.popups.jumpSection2
                : t.popups.jumpUnit.replace("{unit}", String(jumpUnit.id))
          }
          onClose={() => setJumpUnit(undefined)}
        >
          <Art name="duo-jumpflap.svg" />
          <p>
            {t.popups.jumpBody.replace("{title}", jumpUnit.title)}
          </p>
          <button
            className="btn green"
            onClick={async () => {
              try {
                const endpoint = jumpUnit.section
                  ? `jump/${jumpUnit.id}?section=${jumpUnit.section}`
                  : `jump/${jumpUnit.id}`;
                await api(endpoint, {});
                await refresh();
                if (jumpUnit.section) {
                  setViewSection(jumpUnit.section);
                  localStorage.setItem(
                    `zu_view_section_${learner.id}`,
                    String(jumpUnit.section),
                  );
                }
                setMessage(`Unlocked ${jumpUnit.title}!`);
              } catch (e) {
                setMessage((e as Error).message);
              } finally {
                setJumpUnit(undefined);
              }
            }}
          >
            {t.popups.jumpHere}
          </button>
          <button
            className="linkbutton"
            onClick={() => setJumpUnit(undefined)}
          >
            {t.popups.cancel}
          </button>
        </Modal>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
      {dialog && (
        <Modal
          title={
            dialog.startsWith("Guidebook")
              ? t.popups.unitGuidebook.replace("{unit}", dialog.split(" ")[1])
              : dialog === "gems"
                ? t.dash.gems
                : dialog === "xp"
                  ? t.dash.totalXp
                  : dialog === "streak"
                    ? t.dash.dayStreak
                    : dialog === "hearts"
                      ? t.dash.hearts
                      : dialog === "Spanish course"
                        ? t.dash.spanish
                        : dialog
          }
          onClose={() => setDialog("")}
        >
          {dialog.startsWith("Guidebook") ? (
            <>
              <Art name="duo-globe.svg" />
              <h3>
                {
                  learner.units.find(
                    (u) => u.id === Number(dialog.split(" ")[1]),
                  )?.title
                }
              </h3>
              {learner.skills
                .filter((k) => k.unit === Number(dialog.split(" ")[1]))
                .map((k) => (
                  <p key={k.id}>{k.title}</p>
                ))}
            </>
          ) : dialog.includes("hearts") || dialog === "Hearts" ? (
            <>
              <Art name="hearts.svg" />
              <p>{t.popups.heartsCount.replace("{hearts}", String(learner.hearts))}</p>
              <button
                className="btn green"
                disabled={learner.hearts === 5}
                onClick={refill}
              >
                {t.popups.refillHearts}
              </button>
            </>
          ) : (
            <p>
              {dialog === "gems"
                ? t.popups.gemsBalance.replace("{gems}", String(learner.gems ?? 500))
                : dialog === "xp"
                  ? t.popups.xpEarned.replace("{xp}", String(learner.xp))
                  : dialog === "streak"
                    ? t.popups.streakDays.replace("{streak}", String(learner.streak))
                    : t.popups.activeCourse}
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}
