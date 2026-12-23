"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { hotspotStyle, type Hotspot } from "@/lib/services";

type Props = {
  title: string;
  still?: string | null; // poster, or the featured image when there is no poster
  hotspot?: Hotspot;
  video: string;
  videoMime?: string | null;
  priority?: boolean;
};

// Only one card plays at a time: a card announces itself, the others pause.
const PLAY_EVENT = "service-card-play";

// Media pane of a /services card whose "Card media" is set to Video. It fills the pane
// (<ServiceListItem> keeps the wrapper) and listens on the whole <article>, so hovering
// anywhere on the card plays the video. Image cards never load this component.
export default function ServiceCardMedia({
  title,
  still,
  hotspot,
  video,
  videoMime,
  priority = false,
}: Props) {
  const id = useId();
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastPointer = useRef<string>("mouse");
  const reduceMotion = useRef(false);
  // true only once frames are really on screen, so the poster never flashes away
  const [playing, setPlaying] = useState(false);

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
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: id }));
    // play() can be rejected (blocked / interrupted by a quick mouse-out): keep the poster then.
    v.play().catch(() => {});
  }, [id]);

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (v && !v.paused) stop();
    else play();
  }, [play, stop]);

  useEffect(() => {
    const card = videoRef.current?.closest("article");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reduceMotion.current = mq.matches;
    };
    update();
    mq.addEventListener("change", update);

    // Mouse: hovering the card plays, leaving pauses. Touch has no hover (see the button).
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !reduceMotion.current) play();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") stop();
    };
    card?.addEventListener("pointerenter", onEnter);
    card?.addEventListener("pointerleave", onLeave);

    const onOtherPlays = (e: Event) => {
      if ((e as CustomEvent<string>).detail === id) return;
      // only touch a video that is actually playing
      if (videoRef.current && !videoRef.current.paused) stop();
    };
    window.addEventListener(PLAY_EVENT, onOtherPlays);

    return () => {
      mq.removeEventListener("change", update);
      card?.removeEventListener("pointerenter", onEnter);
      card?.removeEventListener("pointerleave", onLeave);
      window.removeEventListener(PLAY_EVENT, onOtherPlays);
    };
  }, [id, play, stop]);

  const objectPosition = hotspotStyle(hotspot);

  return (
    <>
      {still && (
        <Image
          src={still}
          alt=""
          fill
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          sizes="(min-width: 1024px) 42vw, 100vw"
          style={objectPosition}
          className="object-cover transition-transform duration-700 group-hover/card:scale-105 motion-reduce:transition-none"
        />
      )}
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
        className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 group-hover/card:scale-105 motion-reduce:transition-none ${
          playing ? "opacity-100" : "opacity-0"
        }`}
      >
        <source src={video} type={videoMime || "video/mp4"} />
      </video>

      {/* Touch / keyboard control: tap toggles on phones, focus plays, Enter or Space toggles */}
      <button
        type="button"
        aria-label={`Play or pause the video for ${title}`}
        onPointerDown={(e) => {
          lastPointer.current = e.pointerType;
        }}
        onClick={(e) => {
          // a mouse click is ignored (hover owns the mouse); touch, pen and keyboard toggle
          if (e.detail === 0 || lastPointer.current !== "mouse" || reduceMotion.current) {
            toggle();
          }
        }}
        onFocus={(e) => {
          if (!reduceMotion.current && e.currentTarget.matches(":focus-visible")) play();
        }}
        onBlur={stop}
        className="absolute inset-0 z-10 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sky-400"
      />

      {/* Play / pause hint, shown only on touch screens where hover does not exist */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-4 z-20 hidden h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm [@media(pointer:coarse)]:flex"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          {playing ? (
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          ) : (
            <path d="M8 5.5v13l11-6.5z" />
          )}
        </svg>
      </span>
    </>
  );
}
