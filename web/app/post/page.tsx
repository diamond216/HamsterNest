import type { Metadata } from "next";
import Post from "@/components/pages/Post";

export const metadata: Metadata = { title: "Build · Hamster Nest" };

export default function Page() {
  return <Post />;
}
