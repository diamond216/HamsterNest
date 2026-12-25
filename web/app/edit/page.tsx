import type { Metadata } from "next";
import EditProject from "@/components/pages/EditProject";

export const metadata: Metadata = { title: "Edit project - Hamster Nest" };

export default function Page() {
  return <EditProject />;
}
