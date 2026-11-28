import type { Metadata } from "next";
import Settings from "@/components/pages/Settings";

export const metadata: Metadata = { title: "Settings · Hamster Nest" };

export default function Page() {
  return <Settings />;
}
