import type { Metadata } from "next";
import MyProjects from "@/components/pages/MyProjects";

export const metadata: Metadata = { title: "My projects - Hamster Nest" };

export default function Page() {
  return <MyProjects />;
}
