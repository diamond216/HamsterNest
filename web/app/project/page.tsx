import type { Metadata } from "next";
import Project from "@/components/pages/Project";

export const metadata: Metadata = { title: "Project · Hamster Nest" };

export default function Page() {
  return <Project />;
}
