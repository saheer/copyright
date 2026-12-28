import type { ReactNode } from "react";
import Image from "next/image";
import { hotspotStyle, type Hotspot } from "@/lib/services";

export type HeroVideoFields = {
  heroMediaType?: "video" | "image" | null;
  heroVideo?: string | null;
  heroVideoMime?: string | null;
  heroPoster?: string | null;
  heroPosterHotspot?: Hotspot;
};

type Props = {
  source?: HeroVideoFields | null;
  image?: string | null;
  imageAlt?: string | null;
  hotspot?: Hotspot;
  // Tint drawn over a picture (or the plain background). A video gets the lighter
  // shared tint instead, so the footage stays visible.
  overlay?: ReactNode;
};

// A video loaded from a URL has no mime type from Sanity, so infer it
const guessMime = (url: string) =>
  /\.webm(\?|$)/i.test(url) ? "video/webm" : "video/mp4";

const MEDIA_CLASS = "absolute inset-0 h-full w-full object-cover";

// Background layer for a hero: a muted looping video (default) or an image.
// The hero's height comes from the outer wrapper (.hero-height); media only fills it.
export default function HeroMedia({
  source,
  image,
  imageAlt,
  hotspot,
  overlay,
}: Props) {
  const video = source?.heroVideo;
  const wantsVideo = (source?.heroMediaType ?? "video") === "video";
  // Also used when "Image" is selected but no image was added, so the hero is never empty
  const useVideo = !!video && (wantsVideo || !image);
  const poster = useVideo ? source?.heroPoster : null;
  // The still sits under the video: seen while it loads, with reduced motion,
  // or if the video cannot play
  const stillSrc = poster || image;
  const style = hotspotStyle(poster ? source?.heroPosterHotspot : hotspot);

  return (
    <>
      {stillSrc && (
        <Image
          src={stillSrc}
          alt={useVideo ? "" : imageAlt || ""}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          style={style}
          className={MEDIA_CLASS}
        />
      )}
      {useVideo && (
        <video
          className={`${MEDIA_CLASS} motion-reduce:hidden`}
          style={style}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          aria-hidden="true"
        >
          <source src={video} type={source?.heroVideoMime || guessMime(video)} />
        </video>
      )}
      {overlay &&
        (useVideo ? (
          <div className="absolute inset-0 bg-gradient-to-r from-[#031236]/80 via-[#031236]/55 to-[#031236]/35" />
        ) : (
          overlay
        ))}
    </>
  );
}
