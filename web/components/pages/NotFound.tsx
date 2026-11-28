"use client";

import Link from "@/components/NestLink";
import { useNest } from "@/lib/nest";
import { Paths } from "@/lib/paths";

export default function NotFound() {
  const { t } = useNest();
  return (
    <section className="gate">
      <span className="gate__ic" aria-hidden="true">?</span>
      <h1>{t("Page not found")}</h1>
      <p>{t("This page doesn't exist or has moved.")}</p>
      <div className="gate__acts">
        <Link className="post btn btn--acc" href={Paths.browse()}>{t("Go to Browse")}</Link>
        <Link className="ghost3 btn btn--line" href={Paths.home()}>{t("Back to Home")}</Link>
      </div>
    </section>
  );
}
