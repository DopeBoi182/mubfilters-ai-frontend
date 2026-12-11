"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * A template re-mounts on every navigation, which gives us an enter
 * transition between routes. Opacity only on purpose: a transform on this
 * wrapper would create a containing block for `position: fixed` descendants.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="route-transition"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
