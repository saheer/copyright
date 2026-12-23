import { Fragment } from "react";
import Image from "next/image";
import {
  hotspotStyle,
  type Hotspot,
  type ServiceHeroMedia,
  type ServiceHeroText,
} from "@/lib/services";

type Props = {
  title: string;
  // Full page heading (kept for search engines and screen readers, not shown in the banner)
  titleWhite?: string | null;
  titleBlue?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  hotspot?: Hotspot;
} & ServiceHeroText &
  ServiceHeroMedia;

// Full-screen media banner. The header floats on top of it; at the bottom a thin rule,
// the service's short name in large capitals and the caption beside it.
export default function ServiceHero({
  title,
  titleWhite,
  titleBlue,
  shortTitle,
  caption,
  image,
  imageAlt,
  hotspot,
  mediaType,
  video,
  videoMime,
  poster,
  posterHotspot,
}: Props) {
  const name = shortTitle?.trim() || title;
  // The long page heading is still the <h1> for search engines and screen readers
  const fullHeading =
    [titleBlue ? titleWhite : titleWhite || title, titleBlue].filter(Boolean).join(" ") || title;
  const text = caption?.trim();

  // The title scales with the viewport (clamp) and steps down for longer names, so it always
  // fits inside its own column. Top sizes (6.5rem / 4.75rem / 4rem) are the bold scale of the
  // design: short names such as "Live" on one line, "Investigations" on one line, and a long
  // one such as "Personality/Image Rights" on two tight lines.
  const nameSize =
    name.length <= 8
      ? "text-[clamp(3rem,8vw,6.5rem)]"
      : name.length <= 14
        ? "text-[clamp(2rem,5.6vw,4.75rem)]"
        : "text-[clamp(1.75rem,4.5vw,4rem)]";
  // Allow a line break before a "/" ("Personality" / "/Image Rights"); combined with
  // text-balance below, a long title splits into two even lines like the design.
  const nameParts = name.split(/(?=\/)/);

  // Video only when it is selected AND a file exists; otherwise the image is used as before.
  const videoSrc = mediaType === "video" ? video : null;
  // Shown while the video loads, and instead of it for reduced-motion visitors.
  const stillSrc = videoSrc && poster ? poster : image;
  const stillHotspot = videoSrc && poster ? posterHotspot : hotspot;

  return (
    <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-[#031236] lg:min-h-[100svh]">
      {stillSrc && (
        <Image
          src={stillSrc}
          alt={videoSrc ? "" : imageAlt || ""}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          style={hotspotStyle(stillHotspot)}
          className="object-cover"
        />
      )}
      {videoSrc && (
        <video
          className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
          style={hotspotStyle(stillHotspot)}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={stillSrc || undefined}
          disablePictureInPicture
          aria-hidden="true"
        >
          <source src={videoSrc} type={videoMime || "video/mp4"} />
        </video>
      )}
      {/* navy tint over the media */}
      <div className="absolute inset-0 bg-[#041640]/45" />
      {/* darker at the bottom for the caption, and at the top so the header stays readable */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#031236]/85 via-[#031236]/25 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#031236]/60 to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 pb-10 pt-40 lg:px-12 lg:pb-14">
        {/* Mobile (< md): title above caption. md and up: always one row, title | caption,
            with the title column wider (1.3 : 1) so long titles are not squeezed.
            min-w-0 on both columns lets the text wrap INSIDE its column, so a long title can
            never push the caption onto a new row. */}
        <div
          className={`grid grid-cols-1 gap-6 border-t border-white/20 pt-8 md:items-center md:gap-8 md:pt-10 lg:gap-14 ${
            text ? "md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" : ""
          }`}
        >
          <h1 className="min-w-0">
            <span
              aria-hidden="true"
              className={`${nameSize} block animate-fade-up text-balance break-words font-bold uppercase leading-[0.86] tracking-[-0.045em] text-white motion-reduce:animate-none`}
            >
              {nameParts.map((part, i) => (
                <Fragment key={i}>
                  {i > 0 && <wbr />}
                  {part}
                </Fragment>
              ))}
            </span>
            <span className="sr-only">{fullHeading}</span>
          </h1>

          {text && (
            <p
              style={{ animationDelay: "150ms" }}
              className="min-w-0 max-w-[34rem] animate-fade-up text-base leading-[1.7] text-white/75 motion-reduce:animate-none"
            >
              {text}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
