"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Art, Brand, HeroArt, Modal, api, useAppTheme } from "./common";
import { SITE_LANGS, useSiteLang } from "./i18n";
import FeatureArt from "./FeatureArt";
import "./upper-landing.css";
import LowerLanding from "./LowerLanding";
import WelcomeFlow from "./WelcomeFlow";
const languages = [
  ["en", "English"],
  ["chess", "Chess"],
  ["math", "Math"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["de", "German"],
  ["it", "Italian"],
  ["pt", "Portuguese"],
  ["nl", "Dutch"],
  ["ja", "Japanese"],
  ["ar", "Arabic"],
  ["cs", "Czech"],
  ["cy", "Welsh"],
  ["da", "Danish"],
  ["el", "Greek"],
  ["eo", "Esperanto"],
  ["fi", "Finnish"],
  ["ga", "Irish"],
  ["gd", "Scottish Gaelic"],
  ["he", "Hebrew"],
  ["hi", "Hindi"],
  ["ht", "Haitian Creole"],
  ["hu", "Hungarian"],
  ["hv", "High Valyrian"],
  ["haw", "Hawaiian"],
  ["id", "Indonesian"],
  ["ko", "Korean"],
  ["la", "Latin"],
  ["no", "Norwegian (Bokmål)"],
  ["nv", "Navajo"],
  ["pl", "Polish"],
  ["ro", "Romanian"],
  ["ru", "Russian"],
  ["sv", "Swedish"],
  ["sw", "Swahili"],
  ["tlh", "Klingon"],
  ["tr", "Turkish"],
  ["uk", "Ukrainian"],
  ["vi", "Vietnamese"],
  ["yi", "Yiddish"],
  ["zh", "Chinese (Simplified)"],
  ["zu", "Zulu"],
];
function SiteHeader({
  scrolled = false,
  showCta = false,
}: {
  scrolled?: boolean;
  showCta?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { lang, label, setLang, t } = useSiteLang();
  useEffect(() => {
    if (!open) return;
    function onDown(e: PointerEvent) {
      if (!(e.target as HTMLElement).closest(".langwrap")) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <header className={"landinghead" + (scrolled ? " scrolled" : "")}>
      <div>
        <Brand />
        {showCta ? (
          <Link className="btn green navcta" href="/welcome">
            {t.getStarted}
          </Link>
        ) : (
          <div className="langwrap">
            <button
              className="plain"
              aria-expanded={open}
              aria-haspopup="menu"
              onClick={() => setOpen(!open)}
            >
              {t.siteLang}: {label}
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {open && (
              <div className="langmenu" role="menu">
                {SITE_LANGS.map((item) => (
                  <button
                    key={item.code}
                    role="menuitemradio"
                    aria-checked={lang === item.code}
                    className={lang === item.code ? "active" : undefined}
                    onClick={() => {
                      setLang(item.code);
                      setOpen(false);
                    }}
                  >
                    <Art name={"flag-" + item.flag + ".svg"} />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
function CourseIcon({ code }: { code: string }) {
  return <Art name={"flag-" + code + ".svg"} />;
}
export function Landing() {
  const router = useRouter();
  const { t } = useSiteLang();
  const [info, setInfo] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [showCta, setShowCta] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  function moveRail(direction:number){
    const strip=rail.current;if(!strip)return;
    const max=strip.scrollWidth-strip.clientWidth;
    const target=direction<0&&strip.scrollLeft<=1?max:direction>0&&strip.scrollLeft>=max-1?0:strip.scrollLeft+direction*strip.clientWidth;
    strip.scrollTo({left:target,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
  }
  const ctaRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 0);
      if (ctaRef.current) {
        setShowCta(ctaRef.current.getBoundingClientRect().bottom <= 70);
      }
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  const localizedSections = [
    ["effective.svg", t.m0Title, t.m0Body],
    ["science.svg", t.m1Title, t.m1Body],
    ["motivated.svg", t.m2Title, t.m2Body],
    ["personalized.svg", t.m3Title, t.m3Body],
  ];
  return (
    <>
      <SiteHeader scrolled={scrolled} showCta={showCta} />
      <main className="hero">
        <div className="heroinner">
          <HeroArt />
          <div className="herocopy">
            <h1>{t.heroTitle}</h1>
            <Link ref={ctaRef} className="btn green" href="/welcome">
              {t.getStarted}
            </Link>
            <Link className="btn" href="/login">
              {t.haveAccount}
            </Link>
          </div>
        </div>
      </main>
      <div className="flagstrip">
        <button
          aria-label="Previous languages"
          onClick={() =>
            moveRail(-1)
          }
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div ref={rail}>
          {languages.map(([flag, l]) => {
            const label = t.courses[flag] || l;
            return (
              <button
                key={flag}
                onClick={() =>
                  flag === "es" ? router.push("/welcome") : setInfo(label)
                }
              >
                <Art name={"upper/"+flag+".svg"}/>
                {label}
              </button>
            );
          })}
        </div>
        <button
          aria-label="Next languages"
          onClick={() =>
            moveRail(1)
          }
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className="feature-rows">
      {localizedSections.map(([art, title, copy], i) => (
        <section key={art} className={"marketing m" + i}>
          <div>
            <h2>{title}</h2>
            <p>{copy}</p>
          </div>
          <FeatureArt name={art.slice(0,-4)} />
        </section>
      ))}
      </div>
      <LowerLanding t={t} />
      {info && (
        <Modal title={info} onClose={() => setInfo("")}>
          <p>
            {info === "Super Zuolingo"
              ? t.modalSub
              : info === "Zuolingo English Test"
                ? t.modalDet
                : t.modalCourse}
          </p>
          <Link className="btn green" href="/welcome">
            {t.learnSpanish}
          </Link>
        </Modal>
      )}
    </>
  );
}
export function Entry({ path }: { path: string }) {
  const { theme } = useAppTheme();
  const router = useRouter();
  const { t } = useSiteLang();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [age, setAge] = useState("");
  const [signupStep, setSignupStep] = useState<1 | 2 | 3>(1);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetId, setResetId] = useState("");
  const [resetPw, setResetPw] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [goal, setGoal] = useState(20);
  const [step, setStep] = useState(0);
  const [names, setNames] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const [authNote, setAuthNote] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setGoal(Number(sessionStorage.getItem("zu_goal")) || 20);
    const savedAge = sessionStorage.getItem("zu_age");
    if (savedAge) setAge(savedAge);
    api<string[]>("profiles")
      .then(setNames)
      .catch(() => {});
    setErr("");
    setAuthNote("");
    setSignupStep(1);
    setForgotMode(false);
  }, [path]);
  async function submit(action: string, n = name) {
    if (busy) return;
    if (action === "signup") {
      if (!name.trim()) {
        setErr("Please enter your name.");
        return;
      }
      if (!email.trim() || !email.includes("@")) {
        setErr("Please enter a valid email address.");
        return;
      }
      if (password.length < 6) {
        setErr("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setErr("Passwords do not match.");
        return;
      }
    }
    if (action === "login" && !password) {
      setErr("Please enter your password.");
      return;
    }
    setBusy(true);
    setErr("");
    setAuthNote("");
    try {
      await api("profile/" + action, {
        name: n,
        email: action === "signup" ? email.trim() : undefined,
        age: action === "signup" && age ? Number(age) : undefined,
        password: action === "demo" ? undefined : password,
        goal,
      });
      router.push("/learn");
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }
  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!resetId.trim()) {
      setErr("Enter your email or username.");
      return;
    }
    if (resetPw.length < 6) {
      setErr("New password must be at least 6 characters.");
      return;
    }
    if (resetPw !== resetConfirm) {
      setErr("Passwords do not match.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      await api("reset-password", {
        identifier: resetId.trim(),
        password: resetPw,
      });
      setForgotMode(false);
      setName(resetId.trim());
      setPassword("");
      setResetPw("");
      setResetConfirm("");
      setAuthNote(t.auth.passwordUpdated);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const [upcoming, setUpcoming] = useState("");
  if (path === "welcome" && step === 0) {
    const order = [
      "es",
      "fr",
      "chess",
      "en",
      "ja",
      "de",
      "math",
      "ko",
      "it",
      "zh",
      "pt",
      "ru",
      "nl",
      "el",
      "sv",
    ];
    return (
      <>
        <SiteHeader />
        <main className="coursepicker">
          <h1>{t.wantToLearn}</h1>
          <div>
            {order.map((code) => {
              const label =
                t.courses[code] || languages.find(([c]) => c === code)?.[1];
              return (
                <button
                  key={code}
                  className="option"
                  onClick={() => {
                    if (code === "es") {
                      setStep(1);
                      window.scrollTo(0, 0);
                    } else setUpcoming(label || "Course");
                  }}
                >
                  <CourseIcon code={code} />
                  <b>{label}</b>
                  <small>{code === "es" ? t.unitsLabel : t.comingSoon}</small>
                </button>
              );
            })}
          </div>
        </main>
        {upcoming && (
          <Modal title={upcoming} onClose={() => setUpcoming("")}>
            <p>{t.popups.courseSoon}</p>
            <button
              className="btn green"
              onClick={() => {
                setUpcoming("");
                setStep(1);
                window.scrollTo(0, 0);
              }}
            >
              {t.learnSpanish}
            </button>
          </Modal>
        )}
      </>
    );
  }
  if (path === "welcome") return <WelcomeFlow theme={theme} onExit={() => setStep(0)} />;
  const signup = path === "signup";
  const googleIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.84Z" />
      <path fill="#bb3301" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.11A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.11Z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.11c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  );
  const appleIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
    </svg>
  );
  const facebookIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#3B5998" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  );
  const mailIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#9069CD" aria-hidden="true">
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Zm2.2-.5 6.8 5.1L18.8 6H5.2Z" />
    </svg>
  );
  const guestHighlight = (
    <div className="guestbox">
      <div className="guesthead">
        <span className="guesttag">{t.auth.instantAccess}</span>
        <b>{t.auth.guestTitle}</b>
      </div>
      <p>{t.auth.guestDesc}</p>
      <button
        type="button"
        className="btn green guestcta"
        disabled={busy}
        onClick={() => submit("demo", "Sample learner")}
      >
        {t.auth.guestTitle}
      </button>
    </div>
  );
  const legalFooter = (
    <div className="authlegal">
      <p>
        {t.auth.agreeTerms}{" "}
        <a href="#terms" onClick={(e) => { e.preventDefault(); setAuthNote(t.auth.termsPlaceholder); }}>{t.auth.terms}</a>{" "}
        <a href="#privacy" onClick={(e) => { e.preventDefault(); setAuthNote(t.auth.termsPlaceholder); }}>{t.auth.privacyPolicy}</a>.
      </p>
      <p>
        {t.auth.recaptcha}{" "}
        <a href="#privacy" onClick={(e) => { e.preventDefault(); setAuthNote(t.auth.termsPlaceholder); }}>{t.auth.privacyPolicy}</a>{" "}
        <a href="#terms" onClick={(e) => { e.preventDefault(); setAuthNote(t.auth.termsPlaceholder); }}>{t.auth.termsOfService}</a>.
      </p>
    </div>
  );
  const ageValid = /^\d+$/.test(age.trim()) && Number(age.trim()) > 0 && Number(age.trim()) < 130;
  return (
    <main className="auth darkauth" data-theme={theme}>
      {signup && signupStep > 1 ? (
        <button
          type="button"
          className="x authx"
          aria-label="Go back"
          onClick={() => {
            setErr("");
            setAuthNote("");
            setSignupStep(signupStep === 3 ? 2 : 1);
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 12H5M5 12l6-6M5 12l6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      ) : (
        <Link className="x authx" href="/" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </Link>
      )}
      {!(signup && signupStep === 2) && (
        <Link className="btn authswitch" href={signup ? "/login" : "/signup"}>
          {signup ? t.auth.login : t.auth.signUp}
        </Link>
      )}
      {signup && signupStep === 1 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!ageValid) {
              setErr(t.auth.validAgeErr);
              return;
            }
            sessionStorage.setItem("zu_age", age.trim());
            setErr("");
            setAuthNote("");
            setSignupStep(2);
          }}
        >
          <h1>{t.auth.howOld}</h1>
          <input
            type="text"
            inputMode="numeric"
            aria-label={t.auth.agePlaceholder}
            aria-invalid={!!err}
            className={err ? "invalid" : undefined}
            placeholder={t.auth.agePlaceholder}
            value={age}
            maxLength={3}
            onChange={(e) => {
              setAge(e.target.value.replace(/[^\d]/g, ""));
              if (err) setErr("");
            }}
          />
          <p className="agehint">
            {t.auth.ageHint}{" "}
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                setAuthNote(t.auth.privacyMocked);
              }}
            >
              {t.auth.privacyPolicy}
            </a>
            .
          </p>
          {err && <p role="alert">{err}</p>}
          <button className="btn blue" disabled={!ageValid || busy}>
            {t.auth.next}
          </button>
          <div className="or">{t.auth.or}</div>
          <div className="socialrow">
            <button
              className="btn social google"
              type="button"
              disabled={busy}
              onClick={() => setAuthNote(t.auth.googleSoon)}
            >
              {googleIcon} Google <small className="soonpill">{t.auth.comingSoonPill}</small>
            </button>
            <button
              className="btn social apple"
              type="button"
              disabled={busy}
              onClick={() => setAuthNote(t.auth.appleSoon)}
            >
              {appleIcon} Apple <small className="soonpill">{t.auth.comingSoonPill}</small>
            </button>
          </div>
          {authNote && <p className="authnote">{authNote}</p>}
          {guestHighlight}
          {legalFooter}
        </form>
      ) : signup && signupStep === 2 ? (
        <div className="authopt">
          <h1>{t.auth.chooseSignupOption}</h1>
          <div className="authmascot">
            <Art name="signup-duo-phone.svg" />
          </div>
          <div className="socialstack">
            <button
              className="btn social google"
              type="button"
              disabled={busy}
              onClick={() => setAuthNote(t.auth.googleSoon)}
            >
              {googleIcon} {t.auth.continueGoogle} <small className="soonpill">{t.auth.comingSoonPill}</small>
            </button>
            <button
              className="btn social apple"
              type="button"
              disabled={busy}
              onClick={() => setAuthNote(t.auth.appleSoon)}
            >
              {appleIcon} {t.auth.continueApple} <small className="soonpill">{t.auth.comingSoonPill}</small>
            </button>
            <button
              className="btn social email"
              type="button"
              disabled={busy}
              onClick={() => {
                setAuthNote("");
                setErr("");
                setSignupStep(3);
              }}
            >
              {mailIcon} {t.auth.continueEmail}
            </button>
          </div>
          {authNote && <p className="authnote">{authNote}</p>}
          {guestHighlight}
        </div>
      ) : forgotMode && !signup ? (
        <form onSubmit={submitReset}>
          <h1>{t.auth.resetPassword}</h1>
          <input
            autoComplete="off"
            aria-label={t.auth.emailOrUser}
            placeholder={t.auth.emailOrUser}
            value={resetId}
            maxLength={120}
            required
            onChange={(e) => {
              setResetId(e.target.value);
              if (err) setErr("");
            }}
          />
          <input
            type="password"
            aria-label={t.auth.newPasswordMin}
            placeholder={t.auth.newPasswordMin}
            value={resetPw}
            required
            onChange={(e) => {
              setResetPw(e.target.value);
              if (err) setErr("");
            }}
          />
          <input
            type="password"
            aria-label={t.auth.confirmNewPassword}
            placeholder={t.auth.confirmNewPassword}
            value={resetConfirm}
            required
            onChange={(e) => {
              setResetConfirm(e.target.value);
              if (err) setErr("");
            }}
          />
          {err && <p role="alert">{err}</p>}
          <button className="btn blue" disabled={busy}>
            {busy ? t.auth.updating : t.auth.updatePassword}
          </button>
          <button
            type="button"
            className="samplelink"
            onClick={() => {
              setForgotMode(false);
              setErr("");
            }}
          >
            {t.auth.backToLogin}
          </button>
          {guestHighlight}
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(signup ? "signup" : "login");
          }}
        >
          <h1>{signup ? t.auth.createProfile : t.auth.logIn}</h1>
          <input
            autoComplete="off"
            aria-label={signup ? t.auth.namePlaceholder : t.auth.emailOrUser}
            aria-invalid={!!err}
            className={err ? "invalid" : undefined}
            placeholder={signup ? t.auth.namePlaceholder : t.auth.emailOrUser}
            value={name}
            maxLength={signup ? 36 : 120}
            required
            onChange={(e) => {
              setName(e.target.value);
              if (err) setErr("");
            }}
            list="learners"
          />
          <datalist id="learners">
            {names.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </datalist>
          {signup && (
            <input
              type="email"
              autoComplete="email"
              aria-label={t.auth.emailPlaceholder}
              placeholder={t.auth.emailPlaceholder}
              value={email}
              maxLength={120}
              required
              onChange={(e) => {
                setEmail(e.target.value);
                if (err) setErr("");
              }}
            />
          )}
          <div className="pwfield">
            <input
              type="password"
              aria-label={t.auth.passwordPlaceholder}
              placeholder={signup ? t.auth.passwordMin : t.auth.passwordPlaceholder}
              value={password}
              required
              onChange={(e) => {
                setPassword(e.target.value);
                if (err) setErr("");
              }}
            />
            {!signup && (
              <button
                type="button"
                className="forgotbtn"
                onClick={() => {
                  setResetId(name);
                  setErr("");
                  setAuthNote("");
                  setForgotMode(true);
                }}
              >
                {t.auth.forgot}
              </button>
            )}
          </div>
          {signup && (
            <input
              type="password"
              aria-label={t.auth.confirmPassword}
              placeholder={t.auth.confirmPassword}
              value={confirmPassword}
              required
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (err) setErr("");
              }}
            />
          )}
          {err && <p role="alert">{err}</p>}
          {authNote && <p className="authnote">{authNote}</p>}
          <button className="btn blue" disabled={busy}>
            {busy ? t.auth.loading : signup ? t.auth.createAccount : t.auth.logIn}
          </button>
          {!signup && (
            <>
              <div className="or">{t.auth.or}</div>
              <div className="socialstack">
                <button
                  className="btn social google"
                  type="button"
                  disabled={busy}
                  onClick={() => setAuthNote(t.auth.googleSoon)}
                >
                  {googleIcon} {t.auth.signInGoogle} <small className="soonpill">{t.auth.comingSoonPill}</small>
                </button>
                <button
                  className="btn social facebook"
                  type="button"
                  disabled={busy}
                  onClick={() => setAuthNote(t.auth.facebookSoon)}
                >
                  {facebookIcon} {t.auth.signInFacebook} <small className="soonpill">{t.auth.comingSoonPill}</small>
                </button>
                <button
                  className="btn social apple"
                  type="button"
                  disabled={busy}
                  onClick={() => setAuthNote(t.auth.appleSoon)}
                >
                  {appleIcon} {t.auth.signInApple} <small className="soonpill">{t.auth.comingSoonPill}</small>
                </button>
              </div>
            </>
          )}
          {guestHighlight}
          {legalFooter}
        </form>
      )}
    </main>
  );
}
