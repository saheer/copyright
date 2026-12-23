import Studio from "./Studio";

export { metadata, viewport } from "next-sanity/studio";

// Cache Components is on, so `dynamic = "force-static"` is not allowed.
export function generateStaticParams() {
  return [{ tool: [] }];
}

export default function StudioPage() {
  return <Studio />;
}
