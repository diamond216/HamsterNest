import type { Metadata } from "next";
import Upload from "@/components/pages/Upload";

export const metadata: Metadata = { title: "Publish - Hamster Nest" };

export default function Page() {
  return <Upload />;
}
