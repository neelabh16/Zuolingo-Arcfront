"use client";
import type { Translation } from "./i18n";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ComingSoonModal } from "./common";
import LowerScene from "./LowerScene";
import LowerFooter from "./LowerFooter";
import "./lower-landing.css";

function StoreBadge({
  apple,
  t,
  onSoon,
}: {
  apple: boolean;
  t: Translation;
  onSoon: (feature: string) => void;
}) {
  return (
    <button
      type="button"
      className="store-button"
      onClick={() => onSoon(apple ? t.footer.links.ios : t.footer.links.android)}
    >
      <svg aria-hidden="true" viewBox="0 0 37 37" fill="currentColor">
        {apple ? (
          <>
            <path d="M26.9 19.1c0-2.5 1.4-4.8 3.5-6.1-1.4-2-3.6-3.1-5.9-3.2-2.5-.3-4.9 1.5-6.2 1.5-1.3 0-3.2-1.5-5.3-1.4-2.8.1-5.3 1.6-6.6 4-2.9 5 .1 12.8 2 16.2 1.4 2 3 4.2 5.1 4.1 2.1-.1 2.9-1.3 5.3-1.3 2.5 0 3.2 1.3 5.3 1.2 2.2 0 3.6-1.9 4.9-3.9 1-1.4 1.7-2.9 2.2-4.6-2.6-1.1-4.3-3.6-4.3-6.5z" />
            <path d="M22.9 7.2c1.2-1.5 1.8-3.3 1.6-5.2-1.8.2-3.5 1.1-4.7 2.5-1.2 1.4-1.8 3.1-1.7 4.9 1.8 0 3.6-.8 4.8-2.2z" />
          </>
        ) : (
          <path d="M4 4v29l14-14.5zM5.4 35l18.8-9.8-4.7-5zM21.1 18.5l5.2 5.5 6.3-3.6c1.8-1 1.8-2.7 0-3.7l-6.4-3.6zM24.1 11.9L6.6 2.1l-1.1-.1 14 14.8z" />
        )}
      </svg>
      <span>
        <small>{apple ? t.downloadOn : t.getItOn}</small>
        <b>{apple ? "App Store" : "Google Play"}</b>
      </span>
    </button>
  );
}
export default function LowerLanding({t}:{t:Translation}) {
  const download = useRef<HTMLElement>(null);
  const [soonFeature, setSoonFeature] = useState("");
  useEffect(() => {
    const section = download.current!;
    let previousScroll = window.scrollY;
    function shade() {
      const top = section.getBoundingClientRect().top;
      if (top >= 70) document.body.classList.remove("lower-scroll-down");
      else if (window.scrollY !== previousScroll)
        document.body.classList.toggle(
          "lower-scroll-down",
          window.scrollY > previousScroll,
        );
      previousScroll = window.scrollY;
      section.style.setProperty(
        "--sky-opacity",
        String(Math.min(1, Math.max(0, 1 - top / innerHeight))),
      );
    }
    shade();
    window.addEventListener("scroll", shade, { passive: true });
    window.addEventListener("resize", shade);
    return () => {
      document.body.classList.remove("lower-scroll-down");
      window.removeEventListener("scroll", shade);
      window.removeEventListener("resize", shade);
    };
  }, []);
  return (
    <div className="lower-landing">
      <section id="learn-anywhere" className="download-panel" ref={download}>
        <div className="download-inner">
          <div className="scene-heading">
            <h2>{t.anywhereTitle1} {t.anywhereTitle2}</h2>
            <div className="store-links">
              <StoreBadge apple t={t} onSoon={setSoonFeature} />
              <StoreBadge apple={false} t={t} onSoon={setSoonFeature} />
            </div>
          </div>
          <div className="phone-panorama">
            <LowerScene kind="mobile" />
          </div>
        </div>
      </section>
      <section className="super-panel">
        <div className="super-inner">
          <LowerScene kind="super" />
          <div className="super-offer">
            <picture>
              <source
                media="(max-width:767px)"
                srcSet="/art/lower/super-logo-small.svg"
              />
              <img alt="Super Zuolingo" src="/art/lower/super-logo.svg" />
            </picture>
            <button
              type="button"
              className="lower-button trial-button"
              onClick={() => setSoonFeature(t.footer.links.super)}
            >
              {t.tryWeekFree}
            </button>
          </div>
        </div>
      </section>
      <section className="english-panel">
        <div className="english-inner">
          <div className="english-copy">
            <h2>{t.detTitle}</h2>
            <p>{t.detBody}</p>
            <button
              type="button"
              className="lower-button test-button"
              onClick={() => setSoonFeature(t.footer.links.det)}
            >
              {t.certifyEnglish}
            </button>
          </div>
          <LowerScene kind="exam" />
        </div>
      </section>
      <section className="closing-panel">
        <div className="closing-inner">
          <div className="scene-heading">
            <h2>{t.endTitle1} {t.endTitle2}</h2>
            <Link className="lower-button start-button" href="/welcome">
              {t.getStarted}
            </Link>
          </div>
          <div className="closing-art">
            <LowerScene kind="ending" />
          </div>
        </div>
      </section>
      <LowerFooter onSoon={setSoonFeature} />
      {soonFeature && (
        <ComingSoonModal
          feature={soonFeature}
          onClose={() => setSoonFeature("")}
        />
      )}
    </div>
  );
}
