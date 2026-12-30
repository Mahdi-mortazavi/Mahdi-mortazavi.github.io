import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Download, FolderOpen } from "lucide-react";
import { prefersReducedMotion } from "../../lib/motion";
import { openApp } from "../../lib/actions";
import { useLiveStats } from "../../hooks/useLiveStats";
import { localizeDigits, useLocale, useT } from "../../i18n";
import { useContent } from "../../i18n/content";

const WEIGHTS = {
  subtitle: { min: 300, max: 700, base: 500 },
  title: { min: 600, max: 900, base: 800 },
};

const renderText = (text, weight) =>
  [...text].map((char, i) => (
    <span key={i} aria-hidden="true" style={{ fontVariationSettings: `'wght' ${weight}` }}>
      {char}
    </span>
  ));

// Letters swell toward the cursor (variable font weight). Latin only: split
// into spans, Persian letters would lose their joining forms.
const setupHover = (container, type) => {
  if (!container) return () => {};
  const letters = [...container.querySelectorAll("span[aria-hidden]")];
  const { min, max, base } = WEIGHTS[type];
  const to = (el, w, duration = 0.25) =>
    gsap.to(el, { duration, ease: "power2.out", fontVariationSettings: `'wght' ${w}` });

  const onMove = (e) => {
    letters.forEach((letter) => {
      const r = letter.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      to(letter, min + (max - min) * Math.exp(-(d ** 2) / 2000));
    });
  };
  const onLeave = () => letters.forEach((l) => to(l, base, 0.3));

  container.addEventListener("pointermove", onMove);
  container.addEventListener("pointerleave", onLeave);
  return () => {
    container.removeEventListener("pointermove", onMove);
    container.removeEventListener("pointerleave", onLeave);
  };
};

const Split = ({ text, weight, split }) =>
  split ? (
    <>
      <span className="sr-only">{text}</span>
      {renderText(text, weight)}
    </>
  ) : (
    text
  );

// Hero: what I do (headline), proof (subtitle, star count from data.json) and
// the two things a recruiter wants (projects, resume). Location lives in
// About and Contact, not here.
const Welcome = () => {
  const rootRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const t = useT();
  const split = useLocale() !== "fa";
  const title = t("welcome.title");
  const { profile } = useContent();
  const relayStars = useLiveStats()?.stats?.relay?.stars;
  // "220+": round down to the tens so the claim stays true between syncs.
  const sub =
    relayStars != null
      ? t("welcome.sub", { stars: localizeDigits(String(Math.floor(relayStars / 10) * 10)) })
      : t("welcome.subPlain");

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.from(rootRef.current.children, {
      opacity: 0,
      y: 18,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.12,
      delay: 0.15,
    });
  }, []);

  // Re-bind when the subtitle changes (star count arrives after first paint).
  useGSAP(() => {
    if (!split) return;
    const a = setupHover(titleRef.current, "title");
    const b = setupHover(subtitleRef.current, "subtitle");
    return () => {
      a();
      b();
    };
  }, [split, title, sub]);

  return (
    <section ref={rootRef} className="welcome" aria-labelledby="welcome-title">
      <h1 id="welcome-title" ref={titleRef} className="welcome-title">
        {/* The name leads the heading for search engines and screen readers. */}
        <span className="sr-only">{t("welcome.heading", { name: profile.name })}. </span>
        <Split text={title} weight={WEIGHTS.title.base} split={split} />
      </h1>
      <p ref={subtitleRef} className="welcome-sub">
        <Split text={sub} weight={WEIGHTS.subtitle.base} split={split} />
      </p>
      <div className="welcome-actions">
        <button type="button" className="btn btn-primary" onClick={() => openApp("safari")}>
          <FolderOpen aria-hidden="true" /> {t("welcome.projects")}
        </button>
        <a className="btn welcome-btn-ghost" href={profile.resumeUrl} download>
          <Download aria-hidden="true" /> {t("welcome.resume")}
        </a>
      </div>
    </section>
  );
};

export default Welcome;
