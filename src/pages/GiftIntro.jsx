import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * GiftIntro.jsx
 * A multi-step “gift reveal” intro that shows once.
 * - Warm sunflower visuals
 * - Typewriter message
 * - Rotating sunflower quote cards
 * - Optional “skip”
 * - Persists intro_seen flag via parent App.jsx
 */

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const update = () => setReduced(!!mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

function Typewriter({
  text,
  speed = 20,
  startDelay = 350,
  onDone,
  reducedMotion = false,
}) {
  const [out, setOut] = useState(reducedMotion ? text : "");
  const [done, setDone] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setOut(text);
      setDone(true);
      onDone?.();
      return;
    }

    let i = 0;
    let t1 = null;
    let t2 = null;

    t1 = setTimeout(() => {
      t2 = setInterval(() => {
        i += 1;
        setOut(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(t2);
          setDone(true);
          onDone?.();
        }
      }, speed);
    }, startDelay);

    return () => {
      if (t1) clearTimeout(t1);
      if (t2) clearInterval(t2);
    };
  }, [text, speed, startDelay, onDone, reducedMotion]);

  return (
    <div className="giftType">
      <span>{out}</span>
      {!done ? <span className="giftCursor" aria-hidden="true">▍</span> : null}
    </div>
  );
}

function SunDot({ x, y, s, d, o }) {
  // Decorative sunflower “pollen” dot
  const style = {
    left: `${x}%`,
    top: `${y}%`,
    width: s,
    height: s,
    opacity: o,
    animationDelay: `${d}ms`,
  };
  return <span className="giftDot" style={style} aria-hidden="true" />;
}

export default function GiftIntro({ onFinish }) {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [canContinue, setCanContinue] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const audioRef = useRef(null);

  const quotes = useMemo(
    () => [
      { title: "Sunflower Thought", body: "You don’t have to chase the sun — just keep growing." },
      { title: "Little Reminder", body: "A good story can feel like sunshine on a rough day." },
      { title: "Tiny Cheer", body: "Your taste matters. Your time matters. Your joy matters." },
      { title: "Soft Energy", body: "One page at a time is still progress." },
      { title: "Bright Vibes", body: "Sunflowers don’t apologize for taking up space." },
      { title: "Cozy Truth", body: "The best reads are the ones that feel like home." },
    ],
    []
  );

  const introTitle = "Chrissy’s Sunflower Library 🌻";
  const introLine1 =
    "Hey Aunt Charisma — I made you a little sunflower-themed library where you can keep track of what you’ve read, what you’re reading, and what you want next.";
  const introLine2 =
    "Rate a few books and it’ll start picking recommendations that match your vibe — like a personal bookshelf that actually learns you.";
  const signOff = "— TJ";

  // Auto-rotate quote cards
  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % quotes.length);
    }, 3600);
    return () => clearInterval(id);
  }, [quotes.length, reducedMotion]);

  // Progress steps
  function next() {
    setStep((s) => clamp(s + 1, 0, 2));
    setCanContinue(false);
  }
  function back() {
    setStep((s) => clamp(s - 1, 0, 2));
    setCanContinue(true);
  }

  function finish() {
    // optional tiny sound (non-blocking)
    try {
      if (audioRef.current && !reducedMotion) {
        audioRef.current.volume = 0.25;
        audioRef.current.play().catch(() => {});
      }
    } catch {}
    onFinish?.();
  }

  // Make step 0 immediately clickable
  useEffect(() => {
    if (step === 0) setCanContinue(true);
  }, [step]);

  // Decorative dots
  const dots = useMemo(() => {
    const items = [];
    const seed = [
      [12, 18, 10, 0, 0.55],
      [22, 9, 6, 240, 0.50],
      [82, 14, 8, 620, 0.45],
      [72, 32, 12, 300, 0.55],
      [16, 78, 9, 900, 0.42],
      [48, 86, 11, 450, 0.35],
      [88, 74, 7, 780, 0.45],
      [63, 58, 10, 1050, 0.40],
      [35, 44, 7, 520, 0.35],
      [92, 42, 10, 840, 0.38],
      [6, 52, 8, 610, 0.30],
      [54, 18, 7, 430, 0.30],
    ];
    for (const [x, y, s, d, o] of seed) items.push({ x, y, s, d, o });
    return items;
  }, []);

  return (
    <div className="giftWrap" role="dialog" aria-modal="true" aria-label="Gift Intro">
      {/* optional tiny sound (you can delete the <audio> if you don’t want any) */}
      <audio ref={audioRef} preload="auto">
        {/* leave empty — you can add a local mp3 later */}
      </audio>

      {/* background layers */}
      <div className="giftBg" aria-hidden="true" />
      <div className="giftBloom" aria-hidden="true" />
      {dots.map((d, i) => (
        <SunDot key={i} x={d.x} y={d.y} s={d.s} d={d.d} o={d.o} />
      ))}

      <div className="giftCard">
        <div className="giftTop">
          <div className="giftBadge">
            <span className="giftBadgeIcon" aria-hidden="true">🌻</span>
            <span>Handmade gift</span>
          </div>

          <button className="giftSkip" onClick={finish} type="button">
            Skip
          </button>
        </div>

        <h1 className="giftTitle">{introTitle}</h1>

        {/* stepper */}
        <div className="giftStepper" aria-label="Intro progress">
          <span className={`giftStep ${step === 0 ? "on" : step > 0 ? "done" : ""}`} />
          <span className={`giftStep ${step === 1 ? "on" : step > 1 ? "done" : ""}`} />
          <span className={`giftStep ${step === 2 ? "on" : ""}`} />
        </div>

        {/* content */}
        {step === 0 && (
          <>
            <p className="giftSub">
              Welcome — this is a little space for books, vibes, and sunshine.
            </p>

            <div className="giftHero">
              <div className="giftHeroLeft">
                <div className="giftMiniCard">
                  <div className="giftMiniTitle">Track your shelf</div>
                  <div className="giftMiniText">Read • Reading • Want to Read</div>
                </div>

                <div className="giftMiniCard">
                  <div className="giftMiniTitle">Rate & remember</div>
                  <div className="giftMiniText">Notes + ratings make it personal</div>
                </div>

                <div className="giftMiniCard">
                  <div className="giftMiniTitle">Picked for you</div>
                  <div className="giftMiniText">Recommendations based on your taste</div>
                </div>
              </div>

              <div className="giftHeroRight">
                <div className="giftQuoteCard">
                  <div className="giftQuoteTop">
                    <span className="giftQuoteIcon" aria-hidden="true">✨</span>
                    <span className="giftQuoteTitle">{quotes[quoteIndex].title}</span>
                  </div>
                  <div className="giftQuoteBody">{quotes[quoteIndex].body}</div>
                </div>

                <div className="giftHint">
                  <span aria-hidden="true">💛</span>
                  <span>Press <b>Next</b> to read the message.</span>
                </div>
              </div>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <p className="giftSub">A message for you:</p>

            <div className="giftMessage">
              <Typewriter
                text={introLine1}
                speed={16}
                startDelay={260}
                reducedMotion={reducedMotion}
                onDone={() => setCanContinue(true)}
              />
            </div>

            <div className="giftFooterNote">
              <span aria-hidden="true">📚</span>
              <span>
                The goal isn’t “reading a lot” — it’s reading what you actually enjoy.
              </span>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p className="giftSub">How it works (super simple):</p>

            <div className="giftList">
              <div className="giftListItem">
                <div className="giftNum">1</div>
                <div>
                  <div className="giftListTitle">Add books</div>
                  <div className="giftListText">
                    Put in what you’ve read, what you’re reading, and what you want.
                  </div>
                </div>
              </div>

              <div className="giftListItem">
                <div className="giftNum">2</div>
                <div>
                  <div className="giftListTitle">Rate a few</div>
                  <div className="giftListText">
                    Ratings help it learn your taste fast (even 3 books helps a lot).
                  </div>
                </div>
              </div>

              <div className="giftListItem">
                <div className="giftNum">3</div>
                <div>
                  <div className="giftListTitle">Get picks</div>
                  <div className="giftListText">
                    The “Picked for You” page will recommend your next read with reasons.
                  </div>
                </div>
              </div>
            </div>

            <div className="giftSignoff">
              <div className="giftSignLine" />
              <div className="giftSignText">{signOff}</div>
            </div>
          </>
        )}

        {/* buttons */}
        <div className="giftActions">
          <button
            className="giftBtn ghost"
            type="button"
            onClick={back}
            disabled={step === 0}
          >
            Back
          </button>

          {step < 2 ? (
            <button
              className="giftBtn primary"
              type="button"
              onClick={next}
              disabled={!canContinue}
              title={!canContinue ? "Wait for the message to finish" : "Next"}
            >
              Next
            </button>
          ) : (
            <button className="giftBtn primary" type="button" onClick={finish}>
              Start Library 🌻
            </button>
          )}
        </div>

        <div className="giftBottomFine">
          <span className="giftFineDot" aria-hidden="true">•</span>
          <span>Made with sunflower energy</span>
          <span className="giftFineDot" aria-hidden="true">•</span>
        </div>
      </div>
    </div>
  );
}
