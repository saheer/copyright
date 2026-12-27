import Image from "next/image";
import { hotspotStyle, type Hotspot } from "@/lib/services";

type Props = {
  mediaType?: "video" | "image" | null;
  image?: string | null;
  imageAlt?: string | null;
  hotspot?: Hotspot;
  video?: string | null;
  videoMime?: string | null;
  poster?: string | null;
  posterHotspot?: Hotspot;
};

// A video loaded from a URL has no mime type from Sanity, so infer it
const guessMime = (url: string) =>
  /\.webm(\?|$)/i.test(url) ? "video/webm" : "video/mp4";

// Background layer for a hero: a muted looping video (default) or an image.
// Renders only the media; the navy overlay and the text stay in the page.
export default function HeroMedia({
  mediaType,
  image,
  imageAlt,
  hotspot,
  video,
  videoMime,
  poster,
  posterHotspot,
}: Props) {
  const wantsVideo = (mediaType ?? "video") === "video";
  // Video when it is selected (the default) and exists. Also used when "Image" is
  // selected but no image was added, so the hero is never empty.
  const useVideo = !!video && (wantsVideo || !image);
  // The still sits under the video: it is what visitors see while the video loads,
  // with reduced motion, or if the video cannot play.
  const stillSrc = useVideo ? poster || image : image;
  const stillHotspot = useVideo && poster ? posterHotspot : hotspot;

  // Dev-only hint: Video is selected but no video URL reached the page
  if (wantsVideo && !video && process.env.NODE_ENV !== "production") {
    console.warn(
      "[HeroMedia] Hero background is 'video' but no video URL was returned from Sanity; showing the image instead.",
    );
  }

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
          style={hotspotStyle(stillHotspot)}
          className="object-cover"
        />
      )}
      {useVideo && (
        <>
          <video
            className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
            style={hotspotStyle(stillHotspot)}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            disablePictureInPicture
            aria-hidden="true"
          >
            <source src={video!} type={videoMime || guessMime(video!)} />
          </video>
          {/* extra uniform dimming so white copy stays readable over moving footage */}
          <div className="absolute inset-0 bg-[#031236]/35" />
        </>
      )}
    </>
  );
}
