"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useNest } from "@/lib/nest";

export default function NestLink(props: ComponentProps<typeof Link>) {
  const { motionOn } = useNest();
  return <Link transitionTypes={motionOn ? ["nav-forward"] : undefined} {...props} />;
}
