import type { Metadata } from "next";
import Devlogs from "@/components/pages/Devlogs";

export const metadata: Metadata = { title: "Dev logs · Hamster Nest" };

export default function Page() {
  return <Devlogs />;
}
