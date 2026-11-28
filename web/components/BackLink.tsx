"use client";

import { useNest } from "@/lib/nest";
import { Back } from "@/lib/back";
import { BASE } from "@/lib/paths";
import { Ico } from "./atoms";

export function BackLink({ href, label }: { href: string; label: string }) {
  const { t } = useNest();
  return (
    <a className="backl" href={BASE + href}>
      <Ico k="back" />
      <span>{t(Back.label() || label)}</span>
    </a>
  );
}
