import type { Metadata } from "next";
import Home from "@/components/pages/Home";

export const metadata: Metadata = {
  title: "Hamster Nest",
  description: "Hamster Nest shows student projects in games, websites and IoT. Browse the projects and get in touch with the students who made them.",
};

export default function Page() {
  return <Home />;
}
