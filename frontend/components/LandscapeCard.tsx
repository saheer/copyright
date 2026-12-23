"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

export type LandscapeCardData = {
  _key: string;
  title: string;
  description: string;
  // Background image (also the fallback picture for video cards)
  image: string;
  hotspot?: { x: number; y: number } | null;
  // "image" (default, also used by older documents) or "video"
  mediaType?: "image" | "video" | null;
  video?: string | null;
  videoMime?: string | null;
  // Optional poster for the video; falls back to `image`
  poster?: string | null;
  posterHotspot?: { x: number; y: number } | null;
};

// Only one card plays at a time: a card announces itself, the others pause.
const PLAY_EVENT = "landscape-card-play";

export default function LandscapeCard({ card }: { card: LandscapeCardData }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastPointer = useRef<string>("mouse");
  const reduceMotion = useRef(false);
  // true only once video frames are really on screen, so the poster never flashes away
  const [playing, setPlaying] = useState(false);

  // Video only when it is selected AND a file URL exists; otherwise render the image as before.
  const videoSrc = card.mediaType === "video" ? card.video : null;
  const still = videoSrc ? card.poster || card.image : card.image;
  const hotspot = videoSrc && card.poster ? card.posterHotspot : card.hotspot;
  const objectPosition = hotspot
    ? { objectPosition: `${hotspot.x * 100}% ${hotspot.y * 100}%` }
    : undefined;

  const stop = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0; // next hover starts from the beginning
    setPlaying(false);
  }, []);

  const play = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: card._key }));
    // play() can be rejected (blocked / interrupted by a quick mouse-out): keep the poster then.
    v.play().catch(() => {});
  }, [card._key]);

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (v && !v.paused) stop();
    else play();
  }, [play, stop]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reduceMotion.current = mq.matches;
    };
    update();
    mq.addEventListener("change", update);

    const onOtherPlays = (e: Event) => {
      if ((e as CustomEvent<string>).detail === card._key) return;
      // only touch a video that is actually playing
      if (videoRef.current && !videoRef.current.paused) stop();
    };
    window.addEventListener(PLAY_EVENT, onOtherPlays);
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener(PLAY_EVENT, onOtherPlays);
    };
  }, [card._key, stop]);

  const interactive = videoSrc
    ? {
        tabIndex: 0,
        "aria-label": card.title,
        onPointerDown: (e: PointerEvent) => {
          lastPointer.current = e.pointerType;
        },
        // Mouse: hover plays / leaving pauses. Touch and pen have no hover, so they use a tap (click) instead.
        onPointerEnter: (e: PointerEvent) => {
          if (e.pointerType === "mouse" && !reduceMotion.current) play();
        },
        onPointerLeave: (e: PointerEvent) => {
          if (e.pointerType === "mouse") stop();
        },
        onClick: () => {
          if (lastPointer.current !== "mouse" || reduceMotion.current) toggle();
        },
        // Keyboard: focusing the card plays it, Enter / Space toggles, leaving pauses.
        onFocus: (e: React.FocusEvent<HTMLElement>) => {
          if (!reduceMotion.current && e.currentTarget.matches(":focus-visible")) play();
        },
        onBlur: stop,
        onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
          if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
            e.preventDefault();
            toggle();
          }
        },
      }
    : {};

  return (
    <article
      className={`group relative isolate aspect-[3/4] overflow-hidden rounded-2xl bg-[#002060]${
        videoSrc
          ? " cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
          : ""
      }`}
      {...interactive}
    >
      <Image
        src={still}
        alt=""
        fill
        loading="eager"
        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
        style={objectPosition}
        className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
      />

      {videoSrc && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          style={objectPosition}
          className={`absolute inset-0 -z-10 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none ${
            playing ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={videoSrc} type={card.videoMime || "video/mp4"} />
        </video>
      )}

      {/* navy tint over the whole image */}
      <div className="absolute inset-0 -z-10 bg-[#002060]/50" />
      {/* dark gradient at the bottom for text legibility */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#001340] via-[#001340]/70 via-40% to-transparent" />
      {/* thin cyan highlight on the top edge */}
      <div className="absolute inset-x-0 top-0 h-px bg-brand-cyan/60" />

      {/* Play / pause hint, shown only on touch screens where hover does not exist */}
      {videoSrc && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-4 hidden h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm [@media(pointer:coarse)]:flex"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            {playing ? (
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
            ) : (
              <path d="M8 5.5v13l11-6.5z" />
            )}
          </svg>
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5 text-white lg:p-7">
        <h3 className="text-xl font-semibold leading-snug lg:text-2xl">
          {card.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-white/70 lg:text-base">
          {card.description}
        </p>
      </div>
    </article>
  );
}
