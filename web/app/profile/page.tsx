import type { Metadata } from "next";
import Stub from "@/components/pages/Stub";

export const metadata: Metadata = { title: "Profile · Hamster Nest" };

export default function Page() {
  return <Stub title="Profile" back />;
}
