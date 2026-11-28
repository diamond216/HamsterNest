import type { Metadata } from "next";
import Profile from "@/components/pages/Profile";

export const metadata: Metadata = { title: "Profile · Hamster Nest" };

export default function Page() {
  return <Profile />;
}
