"use client";

import type { ComponentPropsWithoutRef, MouseEvent } from "react";

type SmoothAnchorProps = ComponentPropsWithoutRef<"a"> & {
  href: `#${string}`;
};

export default function SmoothAnchor({
  href,
  onClick,
  children,
  ...props
}: SmoothAnchorProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;

    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    window.history.pushState(null, "", href);
  }

  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
