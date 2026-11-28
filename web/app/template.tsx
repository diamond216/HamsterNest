"use client";

import { ViewTransition, useEffect, useRef, type ReactNode } from "react";
import { Nav } from "@/lib/back";
import { useNest } from "@/lib/nest";

const ENTER = { "nav-forward": "page-in", default: "none" };
const EXIT = { "nav-forward": "page-out", default: "none" };

let mounts = 0;

export default function Template({ children }: { children: ReactNode }) {
  const { motionOn } = useNest();
  const first = useRef(true);
  useEffect(() => {
    if (!first.current) return;
    first.current = false;
    if (mounts++ === 0 || Nav.came) return;
    const m = document.getElementById("main");
    if (m && !m.contains(document.activeElement)) m.focus({ preventScroll: true });
  }, []);
  if (!motionOn) return children;
  return (
    <ViewTransition enter={ENTER} exit={EXIT} default="none">
      {children}
    </ViewTransition>
  );
}
