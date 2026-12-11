"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "subtle";
  size?: "md" | "sm";
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
};

/**
 * One button for the whole app. Hover/press feedback is pure CSS
 * (transform + opacity only) so it stays cheap and works without JS.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  fullWidth = false,
  className = "",
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = [
    "btn",
    `btn-${variant}`,
    size === "sm" ? "btn-sm" : "",
    fullWidth ? "btn-block" : "",
    loading ? "is-loading" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="btn-spinner" aria-hidden /> : icon ? <span className="btn-icon">{icon}</span> : null}
      <span className="btn-label">{children}</span>
    </button>
  );
}

type AnimatedNumberProps = {
  value: number;
  format: (value: number) => string;
};

/** Counts smoothly from the previous value to the next one. */
export function AnimatedNumber({ value, format }: AnimatedNumberProps) {
  const motionValue = useMotionValue(0);
  const text = useTransform(motionValue, (latest) => format(Math.round(latest)));

  useEffect(() => {
    const controls = animate(motionValue, value, { duration: 0.9, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [motionValue, value]);

  return <motion.span>{text}</motion.span>;
}
