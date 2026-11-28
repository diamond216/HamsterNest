import type { Metadata } from "next";
import { Suspense } from "react";
import Browse from "@/components/pages/Browse";

export const metadata: Metadata = { title: "Browse · Hamster Nest" };

export default function Page() {
  return (
    <Suspense fallback={<div id="feed" />}>
      <Browse />
    </Suspense>
  );
}
