"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSiteLang } from "./i18n";
export type Badge = {
  id: string;
  title: string;
  desc: string;
  progress: number;
  target: number;
  unlocked: boolean;
};
export type Skill = {
  id: number;
  unit: number;
  title: string;
  total: number;
  done: number;
  legendary?: boolean | number;
};
export type State = {
  id: number;
  name: string;
  goal: number;
  joined: string;
  hearts: number;
  gems?: number;
  freezes?: number;
  xp: number;
  daily: number;
  streak: number;
  skills: Skill[];
  badges?: Badge[];
  chests?: number[];
  units: { id: number; title: string; section?: number }[];
};
export type Exercise = {
  id: string;
  step: number;
  total: number;
  kind: string;
  prompt: string;
  options: string[] | string[][];
  mode?: string;
};
export function speakText(prompt: string, forcedLang?: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const meansMatch = prompt.match(/^(.+?)\s+means\s+[“"]_+[”"]/i);
  const quoted = prompt.match(/[“"]([^”"]+)[”"]/);
  const text = meansMatch
    ? meansMatch[1].trim()
    : quoted && !/^_+$/.test(quoted[1].trim())
      ? quoted[1].trim()
      : prompt.replace(/_+/g, "blank");
  const isSpanish =
    forcedLang === "es-ES" ||
    (!forcedLang &&
      (/¿|¡|[áéíóúñ]/i.test(text) ||
        prompt.startsWith("What does") ||
        Boolean(meansMatch) ||
        /^(Hola|Soy|Sí|Un|Pan|La|Mi)\b/i.test(text)));
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = isSpanish ? "es-ES" : forcedLang || "en-US";
  utter.rate = 0.92;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
  return true;
}
export function playTone(kind: "good" | "bad" | "win") {
  if (typeof window === "undefined") return;
  if (localStorage.getItem("zu_pref_sound") === "false") return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const notes = kind === "good" ? [523.25, 659.25] : kind === "win" ? [523.25, 659.25, 783.99, 1046.5] : [311.13, 233.08];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "bad" ? "triangle" : "sine";
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + idx * 0.09;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  } catch {
    // Ignore audio context restrictions
  }
}
export type ThemeMode = "system" | "dark" | "light";

export function useAppTheme() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("system");
  const [theme, setResolved] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    function apply(mode: ThemeMode) {
      if (mode === "light" || mode === "dark") setResolved(mode);
      else setResolved(mq.matches ? "dark" : "light");
    }
    const saved = localStorage.getItem("zu_theme");
    const initial: ThemeMode =
      saved === "light" || saved === "dark" || saved === "system"
        ? saved
        : "system";
    setThemeMode(initial);
    apply(initial);
    function onChange() {
      const cur = (localStorage.getItem("zu_theme") as ThemeMode) || "system";
      if (cur === "system") apply("system");
    }
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  function setTheme(next: ThemeMode) {
    setThemeMode(next);
    localStorage.setItem("zu_theme", next);
    if (next === "light" || next === "dark") {
      setResolved(next);
    } else {
      const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setResolved(dark ? "dark" : "light");
    }
  }
  return { theme, themeMode, setTheme };
}

export type PrefKey =
  | "sound"
  | "animations"
  | "motivational"
  | "listening"
  | "publicProfile"
  | "personalizedAds";

const PREF_STORAGE: Record<PrefKey, string> = {
  sound: "zu_pref_sound",
  animations: "zu_pref_anim",
  motivational: "zu_pref_motiv",
  listening: "zu_pref_listen",
  publicProfile: "zu_pref_public_profile",
  personalizedAds: "zu_pref_personalized_ads",
};

export function usePreferences() {
  const [prefs, setPrefs] = useState<Record<PrefKey, boolean>>({
    sound: true,
    animations: true,
    motivational: true,
    listening: true,
    publicProfile: true,
    personalizedAds: false,
  });
  useEffect(() => {
    const next = {
      sound: localStorage.getItem("zu_pref_sound") !== "false",
      animations: localStorage.getItem("zu_pref_anim") !== "false",
      motivational: localStorage.getItem("zu_pref_motiv") !== "false",
      listening: localStorage.getItem("zu_pref_listen") !== "false",
      publicProfile: localStorage.getItem("zu_pref_public_profile") !== "false",
      personalizedAds: localStorage.getItem("zu_pref_personalized_ads") === "true",
    };
    setPrefs(next);
    document.documentElement.dataset.anim = next.animations ? "on" : "off";
  }, []);
  function togglePref(key: PrefKey) {
    setPrefs((prev) => {
      const next = !prev[key];
      localStorage.setItem(PREF_STORAGE[key], String(next));
      if (key === "animations") {
        document.documentElement.dataset.anim = next ? "on" : "off";
      }
      return { ...prev, [key]: next };
    });
  }
  return { prefs, togglePref };
}
export async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch("/api/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Please check your input and try again.",
    );
  return data;
}
export function Art({
  name,
  ...rest
}: { name: string } & React.ImgHTMLAttributes<HTMLImageElement>) {
  return <img alt="" {...rest} src={"/art/" + name} />;
}
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Zuolingo home">
      zuolingo
    </Link>
  );
}
export function HeroArt() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop = false;
    let anim: import("lottie-web").AnimationItem | undefined;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      import("lottie-web").then(({ default: lottie }) => {
        if (stop || !ref.current) return;
        anim = lottie.loadAnimation({
          container: ref.current,
          renderer: "svg",
          path: "/art/hero.json",
          autoplay: true,
          loop: false,
        });
        anim.addEventListener("DOMLoaded", () => {
          ref.current?.classList.add("loaded");
        });
        anim.addEventListener("complete", () => {
          if (anim) {
            anim.loop = true;
            anim.playSegments([130, 290], true);
          }
        });
      });
    return () => {
      stop = true;
      anim?.destroy();
    };
  }, []);
  return (
    <div className="heroart">
      <Art name="hero.png" />
      <div ref={ref} />
    </div>
  );
}
export function Meter({ value, max }: { value: number; max: number }) {
  return (
    <div
      className="meter"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <i style={{ width: Math.min(100, (100 * value) / max) + "%" }} />
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="modal"
    >
      <div className="modalbody">
        <button className="x close" aria-label="Close" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
export function ComingSoonModal({
  feature,
  onClose,
}: {
  feature: string;
  onClose: () => void;
}) {
  const { t } = useSiteLang();
  return (
    <Modal title={t.popups.comingSoonTitle} onClose={onClose}>
      <Art name="duo-globe.svg" />
      <p className="soonfeature">{feature}</p>
      <p>{t.popups.comingSoonBody}</p>
      <button className="btn green" onClick={onClose}>
        {t.popups.gotIt}
      </button>
    </Modal>
  );
}
