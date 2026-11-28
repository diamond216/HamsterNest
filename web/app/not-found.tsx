import type { Metadata } from "next";
import NotFound from "@/components/pages/NotFound";

export const metadata: Metadata = { title: "Not found · Hamster Nest" };

export default function Page() {
  return <NotFound />;
}
