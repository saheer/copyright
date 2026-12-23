"use client";

import type { MouseEvent } from "react";

export const SELECT_ROLE_EVENT = "careers:select-role";
export const APPLY_SECTION_ID = "apply";
export const ROLE_SELECT_ID = "careers-role";

type Props = {
  roleId: string;
  roleTitle: string;
  label: string;
  className?: string;
};

/**
 * "Apply for this role": smoothly scrolls to the application section and pre-selects
 * this role in the form. Without JavaScript it is a plain #apply link.
 */
export default function ApplyRoleButton({
  roleId,
  roleTitle,
  label,
  className,
}: Props) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    const section = document.getElementById(APPLY_SECTION_ID);
    if (!section) return; // let the browser follow the #apply link
    e.preventDefault();

    window.dispatchEvent(
      new CustomEvent(SELECT_ROLE_EVENT, { detail: { roleId } }),
    );

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    history.replaceState(null, "", `#${APPLY_SECTION_ID}`);

    // Move keyboard / screen-reader focus to the role field once the scroll has settled
    window.setTimeout(
      () =>
        document
          .getElementById(ROLE_SELECT_ID)
          ?.focus({ preventScroll: true }),
      reduce ? 0 : 700,
    );
  }

  return (
    <a
      href={`#${APPLY_SECTION_ID}`}
      onClick={onClick}
      aria-label={`${label}: ${roleTitle}`}
      className={`group/apply ${className ?? ""}`}
    >
      {label}
      <span
        aria-hidden
        className="transition-transform duration-300 group-hover/apply:translate-x-1 motion-reduce:transition-none"
      >
        →
      </span>
    </a>
  );
}
