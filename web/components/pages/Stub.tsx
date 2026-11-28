"use client";

import { useNest } from "@/lib/nest";
import { Paths } from "@/lib/paths";
import { BackLink } from "@/components/BackLink";

export default function Stub({ title, back = false }: { title: string; back?: boolean }) {
  const { t } = useNest();
  return (
    <div className="set" data-stub="">
      {back && <BackLink href={Paths.browse()} label="Back to Browse" />}
      <h1>{t(title)}</h1>
      <p className="set__lead">This page is moved to the new app in a later step.</p>
    </div>
  );
}
