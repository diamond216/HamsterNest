"use client";

import { useSearchParams } from "next/navigation";
import { Feed } from "@/components/Feed";

export default function Browse() {
  const sp = useSearchParams();
  return (
    <div id="feed">
      <Feed key={sp.toString()} title="Browse" h="h1" />
    </div>
  );
}
