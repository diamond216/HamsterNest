import type { Metadata } from "next";
import Stub from "@/components/pages/Stub";

export const metadata: Metadata = { title: "Not found · Hamster Nest" };

export default function NotFound() {
  return <Stub title="Not found" back />;
}
