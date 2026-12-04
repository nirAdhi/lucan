"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The short film in the "Inside the practice" section: a silent clip that plays by itself,
 * every time, for every visitor (the practice's decision, 2026-12-04).
 *
 * - Always muted, with no sound control. Browsers only allow autoplay when muted.
 * - It starts whenever the section is on screen and pauses when it scrolls away, so the
 *   file is not downloaded by visitors who never reach it and does not slow the first
 *   screen (preload="none": only the poster is fetched until then).
 * - The one control is a small pause button. Anything that moves for more than five
 *   seconds has to offer one (WCAG 2.2.2). A pause lasts until the section is scrolled
 *   back into view, when the film starts again.
 */
export function PracticeVideo({
  src,
  poster,
  title,
}: {
  src: string;
  poster: string;
  title: string;
  seconds?: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // The poster is held back until the section is nearly on screen: a <video poster> is
  // fetched with the page however far down it sits, and it cannot be lazy-loaded natively.
  const [near, setNear] = useState(false);

  const play = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {
      /* refused by the browser (e.g. a phone in low power mode): the poster stays */
    });
  };

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    if (!("IntersectionObserver" in window)) {
      setNear(true);
      play();
      return;
    }
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        approach.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    approach.observe(video);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) play();
        else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);

    return () => {
      observer.disconnect();
      approach.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-ink-900">
      <video
        ref={ref}
        src={src}
        poster={near ? poster : undefined}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-label={title}
        className="block aspect-video w-full bg-ink-900"
      />
      <button
        type="button"
        onClick={() => (playing ? ref.current?.pause() : play())}
        aria-label={playing ? "Pause the video" : "Play the video"}
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-ink-900/60 text-white transition hover:bg-ink-900/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {playing ? (
            <path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" />
          ) : (
            <path d="M8 5.500v13a1 1 0 0 0 1.500.860l10.500-6.500a1 1 0 0 0 0-1.720L9.500 4.640A1 1 0 0 0 8 5.500Z" />
          )}
        </svg>
      </button>
    </div>
  );
}
