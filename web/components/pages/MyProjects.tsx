"use client";

import Link from "@/components/NestLink";
import { useEffect, useMemo, useState } from "react";
import { useNest } from "@/lib/nest";
import SelectDropdown, { type SelectGroup } from "@/components/SelectDropdown";
import { works, type Work } from "@/lib/data/works";
import { Session } from "@/lib/session";
import { draw } from "@/lib/art";
import { BASE, Paths } from "@/lib/paths";
import { thaiLang } from "@/lib/i18n";

type SortMode = "updated" | "newest" | "title";

const ROOM_DOT: Record<string, string> = {
  Game: "#8C0DCE",
  IoT: "#7AA12E",
  Web: "#009FC0",
};

const ROOM_TH: Record<string, string> = {
  Game: "เกม",
  IoT: "IoT",
  Web: "เว็บ",
};

const BackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const EditIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const ExternalBoxIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const CloseIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const FolderIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  </svg>
);

const COPY = {
  en: {
    pageTitle: "My projects - Hamster Nest",
    backLbl: "Back to Nest",
    scopePill: "Your projects",
    countTotal: (n: number) => `${n} ${n === 1 ? "project" : "projects"}`,
    heading: "My projects",
    lead: (name: string, handle: string) => `Signed in as ${name} (@${handle}). Only projects you created or lead appear here.`,
    leadOut: "Log in to view and manage your own projects.",
    newProject: "New project",
    phSearch: "Search your projects...",
    clearSearch: "Clear search",
    sortUpdated: "Updated",
    sortNewest: "Newest",
    sortTitle: "Title A to Z",
    sortAria: "Sort projects",
    statusLive: "Live",
    updatedPrefix: (w: string) => `Updated ${w}`,
    editBtn: "Edit",
    viewLiveBtn: "View live",
    emptyTitle: "No matching projects",
    emptyBody: (q: string) => `Nothing in your projects matches "${q}". Try another word or reset search.`,
    resetFilters: "Reset search",
    signedOutTitle: "You are not logged in",
    signedOutBody: "Log in to view and manage only the projects you created or lead.",
    logInBtn: "Log in",
  },
  th: {
    pageTitle: "ผลงานของฉัน - Hamster Nest",
    backLbl: "กลับไปหน้าหลัก",
    scopePill: "ผลงานของคุณ",
    countTotal: (n: number) => `ทั้งหมด ${n} ชิ้น`,
    heading: "ผลงานของฉัน",
    lead: (name: string, handle: string) => `เข้าสู่ระบบในชื่อ ${name} (@${handle}) แสดงเฉพาะผลงานที่คุณสร้างหรือเป็นหัวหน้าทีม`,
    leadOut: "เข้าสู่ระบบเพื่อดูและจัดการผลงานของคุณ",
    newProject: "สร้างผลงานใหม่",
    phSearch: "ค้นหาผลงานของคุณ...",
    clearSearch: "ล้างคำค้นหา",
    sortUpdated: "อัปเดตล่าสุด",
    sortNewest: "ใหม่สุด",
    sortTitle: "ชื่อ ก-ฮ / A-Z",
    sortAria: "เรียงลำดับผลงาน",
    statusLive: "เผยแพร่แล้ว",
    updatedPrefix: (w: string) => `อัปเดต ${w}`,
    editBtn: "แก้ไข",
    viewLiveBtn: "ดูหน้าจริง",
    emptyTitle: "ไม่พบผลงานที่ตรงกัน",
    emptyBody: (q: string) => `ไม่มีผลงานของคุณที่ตรงกับ "${q}" ลองคำอื่นหรือล้างการค้นหา`,
    resetFilters: "ล้างการค้นหา",
    signedOutTitle: "ยังไม่ได้เข้าสู่ระบบ",
    signedOutBody: "เข้าสู่ระบบเพื่อดูและจัดการเฉพาะผลงานที่คุณสร้างหรือเป็นหัวหน้าทีม",
    logInBtn: "เข้าสู่ระบบ",
  },
};

const AGE_RANK: Record<string, number> = {
  today: 0,
  yesterday: 1,
};

function updateAge(w: Work): number {
  const s = String(w.update?.when || "").toLowerCase();
  if (s in AGE_RANK) return AGE_RANK[s];
  const m = s.match(/^(\d+)\s+(day|week|month|year)s?\s+ago$/);
  if (m) {
    const unit = { day: 1, week: 7, month: 30, year: 365 }[m[2]] || 1;
    return Number(m[1]) * unit;
  }
  const l = s.match(/^last\s+(week|month|year)$/);
  if (l) return { week: 7, month: 30, year: 365 }[l[1]] || 30;
  return 9999;
}

function formatUpdatedWhen(raw: string, lang: "en" | "th"): string {
  if (lang !== "th") return raw;
  const s = String(raw || "").trim().toLowerCase();
  if (s === "today") return "วันนี้";
  if (s === "yesterday") return "เมื่อวาน";
  if (s === "last week") return "สัปดาห์ที่แล้ว";
  if (s === "last month") return "เดือนที่แล้ว";
  if (s === "last year") return "ปีที่แล้ว";
  const m = s.match(/^(\d+)\s+(day|week|month|year)s?\s+ago$/);
  if (m) {
    const unit = { day: "วัน", week: "สัปดาห์", month: "เดือน", year: "ปี" }[m[2]] || m[2];
    return `${m[1]} ${unit}ที่แล้ว`;
  }
  return raw;
}

function originOf(w: Work): string {
  if (w.originSubtitle) return w.originSubtitle;
  if (w.event) return w.event;
  if (typeof w.source === "string") return w.source;
  if (w.source?.label) return w.source.label;
  return w.genre || "";
}

export default function MyProjects() {
  const { lang, user, me, signedIn } = useNest();
  const copy = COPY[lang];

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("updated");

  useEffect(() => {
    document.title = copy.pageTitle;
  }, [copy.pageTitle]);

  // Owner-only: strictly empty when signed out, else the signed-in user's own projects
  const ownProjects = useMemo(
    () => (signedIn ? works.filter((w) => w.maker === user.name || w.leader === user.name) : []),
    [signedIn, user.name],
  );

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = ownProjects.filter((w) => {
      if (!q) return true;
      const roomTh = ROOM_TH[w.room] || w.room;
      const origin = originOf(w);
      return (
        w.name.toLowerCase().includes(q) ||
        w.blurb.toLowerCase().includes(q) ||
        origin.toLowerCase().includes(q) ||
        w.room.toLowerCase().includes(q) ||
        roomTh.toLowerCase().includes(q)
      );
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === "title") return a.name.localeCompare(b.name);
      if (sortBy === "newest") return b.posted.localeCompare(a.posted);
      return updateAge(a) - updateAge(b);
    });
  }, [ownProjects, query, sortBy]);

  const sortGroups: SelectGroup[] = useMemo(
    () => [
      {
        items: [
          { id: "updated", label: copy.sortUpdated },
          { id: "newest", label: copy.sortNewest },
          { id: "title", label: copy.sortTitle },
        ],
      },
    ],
    [copy.sortUpdated, copy.sortNewest, copy.sortTitle],
  );

  const displayName = me.name || user.name;

  return (
    <main className="up-page mp-page">
      <div className="up-wash" aria-hidden="true" />
      <div className="mp-studio">
        <div className="ed-back-row">
          <Link className="ed-back-btn" href={Paths.home()}>
            <BackIcon />
            <span>{copy.backLbl}</span>
          </Link>
        </div>

        <header className="ed-head">
          <div className="ed-head__copy">
            <div className="ed-status-row">
              <span className="mp-scope-pill">
                <span className="mp-scope-dot" aria-hidden="true" />
                <span>{copy.scopePill}</span>
              </span>
              {signedIn && <span className="mp-count-pill">{copy.countTotal(ownProjects.length)}</span>}
            </div>
            <h1>{copy.heading}</h1>
            <p className="mp-head__lead">
              {signedIn ? copy.lead(displayName, user.handle) : copy.leadOut}
            </p>
          </div>
          {signedIn && (
            <div className="ed-head__actions">
              <Link className="ed-head-btn ed-head-btn--primary" href={Paths.upload()}>
                <PlusIcon />
                <span>{copy.newProject}</span>
              </Link>
            </div>
          )}
        </header>

        {/* Signed-out gate OR owner project workspace */}
        {!signedIn ? (
          <div className="mp-empty">
            <div className="mp-empty__ico">
              <FolderIcon />
            </div>
            <h2>{copy.signedOutTitle}</h2>
            <p>{copy.signedOutBody}</p>
            <button type="button" className="ed-head-btn ed-head-btn--primary" onClick={() => Session.signIn()}>
              {copy.logInBtn}
            </button>
          </div>
        ) : (
          <>
            {/* Compact Search & Sort Bar */}
            <div className="mp-bar">
              <div className="mp-search">
                <SearchIcon />
                <input
                  type="search"
                  value={query}
                  placeholder={copy.phSearch}
                  aria-label={copy.phSearch}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    className="mp-search__clear"
                    aria-label={copy.clearSearch}
                    onClick={() => setQuery("")}
                  >
                    <CloseIcon />
                  </button>
                )}
              </div>
              <div className="mp-sort-wrap">
                <SelectDropdown
                  ariaLabel={copy.sortAria}
                  value={sortBy}
                  placeholder={copy.sortAria}
                  groups={sortGroups}
                  onChange={(val) => setSortBy(val as SortMode)}
                />
              </div>
            </div>

            {/* Project Rows or Empty State */}
            {visibleProjects.length > 0 ? (
              <div className="mp-list">
                {visibleProjects.map((w, i) => {
                  const dot = ROOM_DOT[w.room] || "#766D63";
                  const roomLabel = lang === "th" ? ROOM_TH[w.room] || w.room : w.room;
                  const origin = originOf(w);
                  const isReslash = w.id === "re-slash";
                  const thumbSvg = draw(w, i % 7).replace("<svg ", '<svg style="width:100%;height:100%;display:block" ');
                  return (
                    <article key={w.id} className="mp-card">
                      <Link className="mp-thumb" href={Paths.project(w.id)} aria-label={w.name}>
                        {isReslash ? (
                          <img src={`${BASE}/hero/reslash/reslash-1920.jpg`} alt={w.name} />
                        ) : (
                          <span
                            role="img"
                            aria-label={w.name}
                            style={{ display: "block", width: "100%", height: "100%" }}
                            dangerouslySetInnerHTML={{ __html: thumbSvg }}
                          />
                        )}
                      </Link>
                      <div className="mp-body">
                        <div className="mp-title-row">
                          <h2 lang={thaiLang(w.name)}>{w.name}</h2>
                          <span className="mp-status mp-status--live">
                            <i aria-hidden="true" />
                            <span>{copy.statusLive}</span>
                          </span>
                        </div>
                        <p className="mp-tagline">{w.shortDescription || w.blurb}</p>
                        <div className="mp-meta">
                          <span className="mp-cat">
                            <span className="mp-cat__dot" style={{ background: dot }} aria-hidden="true" />
                            <span>{roomLabel}</span>
                          </span>
                          {origin && <span className="mp-origin">{origin}</span>}
                          <span className="mp-date">{copy.updatedPrefix(formatUpdatedWhen(w.update.when, lang))}</span>
                        </div>
                      </div>
                      <div className="mp-acts">
                        <Link className="ed-head-btn ed-head-btn--secondary mp-btn-sm" href={Paths.edit(w.id)}>
                          <EditIcon />
                          <span>{copy.editBtn}</span>
                        </Link>
                        <Link className="ed-head-btn ed-head-btn--ghost mp-btn-sm" href={Paths.project(w.id)}>
                          <ExternalBoxIcon />
                          <span>{copy.viewLiveBtn}</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mp-empty">
                <div className="mp-empty__ico">
                  <FolderIcon />
                </div>
                <h2>{copy.emptyTitle}</h2>
                <p>{copy.emptyBody(query.trim())}</p>
                <button type="button" className="ed-head-btn ed-head-btn--secondary" onClick={() => setQuery("")}>
                  {copy.resetFilters}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
