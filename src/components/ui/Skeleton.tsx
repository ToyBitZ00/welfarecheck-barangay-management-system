import type { CSSProperties, ReactNode } from "react";

type SkeletonProps = {
  className?: string;
  style?: CSSProperties;
};

/** Single pulse bar/block. Decorative; wrap groups in SkeletonStatus. */
export function Skeleton({ className = "", style }: SkeletonProps) {
  return (
    <div
      className={["wc-skeleton", className].filter(Boolean).join(" ")}
      style={style}
      aria-hidden
    />
  );
}

type SkeletonStatusProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/** Accessible loading region: role=status, aria-busy, sr-only label. */
export function SkeletonStatus({
  children,
  className = "",
  style,
}: SkeletonStatusProps) {
  return (
    <div role="status" aria-busy="true" className={className} style={style}>
      <span className="sr-only">Loading</span>
      {children}
    </div>
  );
}
