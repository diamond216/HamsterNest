"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useNest } from "@/lib/nest";
import SelectDropdown, { type SelectGroup } from "@/components/SelectDropdown";
import { works, type Work } from "@/lib/data/works";
import { SampleDetails } from "@/lib/data/details";
import { BASE, Paths } from "@/lib/paths";
import {
  CATEGORY_GROUPS,
  CURRENT_USER,
  GENRES,
  LINK_TYPES,
  MAX_GALLERY,
  MAX_LINKS,
  MAX_TEAMMATES,
  MAX_TOOLS,
  MOCK_DIRECTORY,
  PRESET_ROLES,
  PROVINCES,
  UPLOAD_I18N,
  fmtBytes,
  getCategoryMeta,
  isAutoCategory,
  validateImageFile,
  validateUploadUrl,
  validateVideoFile,
} from "@/lib/upload-data";

type EditMedia = {
  name: string;
  size: number;
  url: string;
  poster?: string;
  synthetic?: boolean;
};

type EditLink = {
  type: string;
  url: string;
};

type EditMember = {
  memberId: string;
  name: string;
  nickname: string;
  username: string;
  hue: number;
  roles: string[];
  pending: boolean;
};

type EditProjectData = {
  slug: string;
  published: boolean;
  lastSavedAt: string;
  genre: string;
  genreOther: string;
  title: string;
  shortDescription: string;
  category: string;
  subtitle: string;
  description: string;
  cover: EditMedia | null;
  video: EditMedia | null;
  images: EditMedia[];
  school: string;
  province: string;
  links: EditLink[];
  tools: string[];
  periodFrom: string;
  periodTo: string;
  teamName: string;
  leader: string;
  myRoles: string[];
  myContribution: string;
  members: EditMember[];
};

const STORAGE_PREFIX = "hamsterNest.projectEdit.";

const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o));

function makeFallbackPoster(title: string, accent: string, label: string): string {
  const safeTitle = title.replace(/[<>&"]/g, "");
  const safeLabel = label.replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1A1520"/>
        <stop offset="60%" stop-color="${accent}" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#0F0F12"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#g)"/>
    <text x="72" y="348" fill="#FAF9F6" font-family="system-ui,sans-serif" font-size="68" font-weight="700">${safeTitle}</text>
    <text x="72" y="408" fill="#FAF9F6" fill-opacity="0.72" font-family="monospace" font-size="28">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function genreIdOf(room: string): string {
  const r = room.toLowerCase();
  if (r === "iot") return "iot";
  if (r === "web" || r === "website") return "website";
  if (r === "ai") return "ai";
  if (r === "idea") return "idea";
  if (r === "game") return "game";
  return "other";
}

function linkTypeFromLabel(label: string, url: string): string {
  const s = `${label} ${url}`.toLowerCase();
  if (s.includes("itch")) return "itch";
  if (s.includes("steam")) return "steam";
  if (s.includes("github")) return "github";
  if (s.includes("youtube") || s.includes("youtu.be")) return "youtube";
  if (s.includes("roblox")) return "roblox";
  if (s.includes("http")) return "website";
  return "other";
}

function normalizeDate(val: string | undefined, fallback: string): string {
  const s = (val || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}$/.test(s)) return `${s}-01`;
  return fallback;
}

function buildInitialFromWork(work: Work): EditProjectData {
  const genre = genreIdOf(work.room);
  const dot = GENRES.find((g) => g.id === genre)?.dot || "#8C0DCE";
  const isReslash = work.id === "re-slash";
  const coverUrl = isReslash
    ? `${BASE}/hero/reslash/reslash-1920.jpg`
    : makeFallbackPoster(work.name, dot, "COVER 16:9");

  const video: EditMedia | null = work.video
    ? {
        name: `${work.id}-trailer.mp4`,
        size: 11420000,
        poster: isReslash ? `${BASE}/hero/reslash/reslash-1920.jpg` : makeFallbackPoster(work.name, dot, "VIDEO 0:42"),
        url: isReslash ? `${BASE}/hero/reslash/reslash-1920.jpg` : makeFallbackPoster(work.name, dot, "VIDEO 0:42"),
        synthetic: true,
      }
    : null;

  const images: EditMedia[] = [];
  const sampleCount = Math.min(Math.max(work.frames - 1, 2), 3);
  for (let i = 0; i < sampleCount; i++) {
    images.push({
      name: `${work.id}-frame-${i + 1}.jpg`,
      size: 460000 + i * 38000,
      url: makeFallbackPoster(work.name, dot, `FRAME 0${i + 1}`),
    });
  }

  const members: EditMember[] = (work.team || [])
    .slice(1)
    .map(([name, role], i) => ({
      memberId: `w-${i + 1}`,
      name,
      nickname: name,
      username: name.toLowerCase().replace(/[^a-z0-9]+/g, ""),
      hue: (190 + i * 55) % 360,
      roles: role ? [role] : [],
      pending: false,
    }));

  const links: EditLink[] = (work.links || []).map(([label, url]) => ({
    type: linkTypeFromLabel(label, url),
    url,
  }));

  const srcText =
    typeof work.source === "string"
      ? work.source
      : work.source?.label || "";

  return {
    slug: work.id,
    published: true,
    lastSavedAt: "Dec 24, 2026",
    genre,
    genreOther: "",
    title: work.name,
    shortDescription: work.shortDescription || work.blurb || "",
    category: "game_jam",
    subtitle: work.subtitle || work.originSubtitle || work.event || srcText || "Hamster Game Jam 2026",
    description: work.description || new SampleDetails(work).description().join("\n\n"),
    cover: { name: isReslash ? "reslash-1920.jpg" : `${work.id}-cover.jpg`, size: 612400, url: coverUrl },
    video,
    images,
    school: "Triam Udom Suksa School",
    province: "กรุงเทพมหานคร",
    links: links.length > 0 ? links : [{ type: "website", url: `https://hamsterhub.co/nest/p/${work.id}` }],
    tools: work.platforms?.length ? [...work.platforms] : ["Unity", "C#"],
    periodFrom: normalizeDate(work.period?.from, "2026-09-12"),
    periodTo: normalizeDate(work.period?.to, "2026-12-20"),
    teamName: work.teamName || "",
    leader: "me",
    myRoles: work.team?.[0]?.[1] ? [work.team[0][1]] : ["Code"],
    myContribution: "",
    members,
  };
}

function loadSaved(slug: string): EditProjectData | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + slug);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EditProjectData;
    if (!parsed || typeof parsed.title !== "string") return null;
    return {
      ...parsed,
      periodFrom: normalizeDate(parsed.periodFrom, "2026-09-12"),
      periodTo: normalizeDate(parsed.periodTo, "2026-12-20"),
    };
  } catch {
    return null;
  }
}

function saveToStorage(slug: string, data: EditProjectData) {
  try {
    localStorage.setItem(STORAGE_PREFIX + slug, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

function dropStorage(slug: string) {
  try {
    localStorage.removeItem(STORAGE_PREFIX + slug);
  } catch {
    // ignore
  }
}

/* Icons */
const BackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const ExternalBoxIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
  </svg>
);

const SaveFloppyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <path d="M17 21v-8H7v8" />
    <path d="M7 3v5h8" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const ChevIcon = () => (
  <svg className="up-disc__chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const PlaySlotIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ opacity: 0.72, marginBottom: 10 }}>
    <path d="M8 5v14l11-7z" />
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const I18N = {
  en: {
    backTo: (t: string) => `Back to ${t || "project"}`,
    pageTitle: (t: string) => `Edit ${t || "Project"} - Hamster Nest`,
    statusLive: "Live / Public",
    dirtyState: "Unsaved changes",
    savedState: "Saved just now",
    cleanState: "All changes saved",
    heading: "Edit project",
    lastSaved: (t: string) => `Last saved ${t}`,
    viewLive: "View live",
    saveChanges: "Save changes",
    savedBtn: "Saved",
    discard: "Discard",
    roomLbl: "Room",
    cover: "Cover",
    video: "Video",
    gallery: "Gallery",
    addFrame: "+ Frame",
    replace: "Replace",
    remove: "Remove",
    makeCover: "Make cover",
    moveLeft: "Left",
    moveRight: "Right",
    dropTitle: "Drop cover, video, or gallery frames",
    chooseFiles: "Choose files",
    specImg: "JPG, PNG, WebP, GIF (max 2 MB)",
    specVid: "MP4, MOV, WebM (max 30 MB)",
    titleLbl: "Title",
    phTitle: "Project title",
    taglineLbl: "Tagline",
    phTagline: "One short line on what your project does...",
    lblGenreOther: "Custom genre",
    lblOrigin: "Origin",
    phSelect: "Select origin",
    autoChip: "Auto",
    lblSubtitle: "Event or course",
    phSubtitle: "e.g. Hamster Game Jam 2026",
    lblStory: "Description",
    phStory: "How you built it and what makes it fun.",
    secSchool: "School & province",
    lblSchool: "School",
    phSchool: "Triam Udom Suksa School",
    lblProvince: "Province (77)",
    phProvince: "Search Thai province...",
    required: "Required",
    optional: "Optional",
    secExtras: "Links, tools & build dates",
    lblLinks: "Links (max 5)",
    addLink: "+ Add link",
    phUrl: "https://...",
    lblTools: "Tools (max 30)",
    phTools: "Godot, React... (Enter)",
    lblPeriod: "Build period",
    lblStartDate: "Start date",
    lblFinishDate: "Finish date",
    secTeam: "Team",
    tmPhTeamName: "Team name (optional)",
    tmRows: "Rows",
    tmGrid: "Grid",
    tmAddMember: "+ Add teammate",
    tmDone: "Done",
    tmLblInvite: "Invite teammates (max 19)",
    tmPhSearch: "Name, @user, or Discord",
    tmAdded: "Added",
    tmNoMatch: "No match",
    leader: "Leader",
    confirmed: "Confirmed",
    waiting: "Waiting",
    setLeader: "Make leader",
    copyInvite: "Copy invite",
    copied: "Copied",
    yourContrib: "Your contribution",
    phContrib: "Short note on what you built (max 500)...",
    dangerTitle: "Danger zone",
    dangerLead: "Visibility and permanent removal actions live here, away from Save changes.",
    unpubTitle: "Unpublish project",
    unpubDesc: "Temporarily take this project down from Browse, Search, and your public profile. You can republish anytime.",
    unpubBtn: "Unpublish project",
    repubTitle: "Republish project",
    repubDesc: "Make this project visible again in Browse, Search, and your public profile.",
    repubBtn: "Republish project",
    delTitle: "Delete project permanently",
    delDesc: "Removes all media, links, and team credits for this project. This action cannot be undone.",
    delBtn: "Delete project",
    delModalTitle: "Delete project permanently",
    delModalWarn: (t: string) => `Type "${t}" below to confirm permanent deletion.`,
    delModalPh: (t: string) => `Type ${t}`,
    delConfirmBtn: "Delete permanently",
    cancel: "Cancel",
    leaveTitle: "Unsaved changes",
    leaveBody: "You have edits that have not been saved yet. What would you like to do?",
    leaveStay: "Keep editing",
    leaveDiscard: "Discard & leave",
    leaveSave: "Save & leave",
    errRequired: "Required.",
    errCover: "Add a 16:9 cover image.",
    errProvince: "Pick one of the 77 Thai provinces.",
    errUrl: "Use http:// or https:// URL.",
    errPeriod: "Start must be before finish.",
    toastSaved: (t: string) => `Changes saved to ${t}`,
    toastNoChanges: "All changes are already saved",
    toastDiscarded: "Unsaved edits discarded",
    toastUnpub: "Project unpublished from public view",
    toastRepub: "Project is live again",
    toastInvite: (n: string) => `Copied invite link for ${n}`,
    toastDeleted: "Project deleted (reset to default sample)",
    justNow: "just now",
    videoBadge: "VIDEO",
  },
  th: {
    backTo: (t: string) => `กลับไปหน้า ${t || "ผลงาน"}`,
    pageTitle: (t: string) => `แก้ไข ${t || "ผลงาน"} - Hamster Nest`,
    statusLive: "เผยแพร่แล้ว / สาธารณะ",
    dirtyState: "มีการแก้ไขที่ยังไม่บันทึก",
    savedState: "บันทึกเมื่อสักครู่",
    cleanState: "บันทึกครบแล้ว",
    heading: "แก้ไขผลงาน",
    lastSaved: (t: string) => `บันทึกล่าสุด ${t}`,
    viewLive: "ดูหน้าผลงานจริง",
    saveChanges: "บันทึกการแก้ไข",
    savedBtn: "บันทึกแล้ว",
    discard: "ยกเลิกการแก้",
    roomLbl: "หมวด",
    cover: "ปก",
    video: "วิดีโอ",
    gallery: "แกลเลอรี",
    addFrame: "+ เพิ่มภาพ",
    replace: "เปลี่ยน",
    remove: "ลบ",
    makeCover: "ตั้งเป็นภาพปก",
    moveLeft: "ซ้าย",
    moveRight: "ขวา",
    dropTitle: "วางภาพปก วิดีโอ หรือภาพแกลเลอรี",
    chooseFiles: "เลือกไฟล์",
    specImg: "JPG, PNG, WebP, GIF (สูงสุด 2 MB)",
    specVid: "MP4, MOV, WebM (สูงสุด 30 MB)",
    titleLbl: "ชื่อ",
    phTitle: "ชื่อโปรเจกต์",
    taglineLbl: "คำอธิบายสั้น",
    phTagline: "สรุปสั้น ๆ ว่าโปรเจกต์นี้ทำอะไร...",
    lblGenreOther: "ระบุประเภท",
    lblOrigin: "ที่มา",
    phSelect: "เลือกที่มา",
    autoChip: "อัตโนมัติ",
    lblSubtitle: "ชื่อกิจกรรมหรือคอร์ส",
    phSubtitle: "เช่น Hamster Game Jam 2026",
    lblStory: "รายละเอียด",
    phStory: "เล่าวิธีสร้างและจุดเด่นของผลงาน",
    secSchool: "โรงเรียนและจังหวัด",
    lblSchool: "โรงเรียน",
    phSchool: "โรงเรียนเตรียมอุดมศึกษา",
    lblProvince: "จังหวัด (77)",
    phProvince: "ค้นหาจังหวัด...",
    required: "จำเป็น",
    optional: "ไม่บังคับ",
    secExtras: "ลิงก์ เครื่องมือ และช่วงเวลา",
    lblLinks: "ลิงก์ (สูงสุด 5)",
    addLink: "+ เพิ่มลิงก์",
    phUrl: "https://...",
    lblTools: "เครื่องมือ (สูงสุด 30)",
    phTools: "Godot, React... (Enter)",
    lblPeriod: "ช่วงเวลาทำ",
    lblStartDate: "วันเริ่ม",
    lblFinishDate: "วันเสร็จ",
    secTeam: "ทีม",
    tmPhTeamName: "ชื่อทีม (ไม่บังคับ)",
    tmRows: "แถว",
    tmGrid: "ตาราง",
    tmAddMember: "+ เพิ่มเพื่อน",
    tmDone: "เสร็จ",
    tmLblInvite: "เชิญเพื่อนร่วมทีม (สูงสุด 19)",
    tmPhSearch: "ค้นหาชื่อ, @user, Discord",
    tmAdded: "เพิ่มแล้ว",
    tmNoMatch: "ไม่พบ",
    leader: "หัวหน้า",
    confirmed: "ยืนยันแล้ว",
    waiting: "รอยืนยัน",
    setLeader: "ตั้งเป็นหัวหน้า",
    copyInvite: "คัดลอกคำเชิญ",
    copied: "คัดลอกแล้ว",
    yourContrib: "ส่วนที่คุณทำ",
    phContrib: "สรุปสั้น ๆ ว่าคุณทำส่วนไหน (สูงสุด 500)...",
    dangerTitle: "พื้นที่จัดการขั้นสูง",
    dangerLead: "การเปลี่ยนสถานะเผยแพร่หรือลบผลงานจะแยกออกจากปุ่มบันทึกด้านบน",
    unpubTitle: "ยกเลิกการเผยแพร่",
    unpubDesc: "ซ่อนผลงานจากหน้าค้นหาและโปรไฟล์สาธารณะชั่วคราว สามารถกลับมาเผยแพร่ได้ทุกเมื่อ",
    unpubBtn: "ยกเลิกการเผยแพร่",
    repubTitle: "เผยแพร่ผลงานอีกครั้ง",
    repubDesc: "เปิดการแสดงผลงานนี้ในหน้าค้นหาและโปรไฟล์สาธารณะบน Hamster Nest อีกครั้ง",
    repubBtn: "เผยแพร่อีกครั้ง",
    delTitle: "ลบผลงานถาวร",
    delDesc: "ลบภาพ วิดีโอ ลิงก์ และรายชื่อทีมของผลงานนี้ทั้งหมด ไม่สามารถกู้คืนได้",
    delBtn: "ลบผลงาน",
    delModalTitle: "ยืนยันการลบผลงานถาวร",
    delModalWarn: (t: string) => `พิมพ์คำว่า "${t}" ด้านล่างเพื่อยืนยันการลบถาวร`,
    delModalPh: (t: string) => `พิมพ์ ${t}`,
    delConfirmBtn: "ลบถาวร",
    cancel: "ยกเลิก",
    leaveTitle: "มีการแก้ไขที่ยังไม่บันทึก",
    leaveBody: "คุณมีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก ต้องการทำอย่างไรต่อ",
    leaveStay: "แก้ไขต่อ",
    leaveDiscard: "ทิ้งการแก้ไขแล้วออก",
    leaveSave: "บันทึกแล้วออก",
    errRequired: "จำเป็นต้องกรอก",
    errCover: "กรุณาเพิ่มภาพปก 16:9",
    errProvince: "เลือกจาก 77 จังหวัดของไทย",
    errUrl: "ต้องขึ้นต้นด้วย http:// หรือ https://",
    errPeriod: "วันเริ่มต้องไม่เกินวันเสร็จ",
    toastSaved: (t: string) => `บันทึกการแก้ไข ${t} แล้ว`,
    toastNoChanges: "บันทึกการแก้ไขทั้งหมดแล้ว",
    toastDiscarded: "ยกเลิกการแก้ไขที่ยังไม่บันทึกแล้ว",
    toastUnpub: "ยกเลิกการเผยแพร่แล้ว",
    toastRepub: "เผยแพร่ผลงานอีกครั้งแล้ว",
    toastInvite: (n: string) => `คัดลอกลิงก์เชิญสำหรับ ${n} แล้ว`,
    toastDeleted: "ลบผลงานเรียบร้อย (รีเซ็ตข้อมูลตัวอย่างแล้ว)",
    justNow: "เมื่อสักครู่",
    videoBadge: "วิดีโอ",
  },
};

export default function EditProject() {
  const { lang } = useNest();
  const router = useRouter();
  const copy = I18N[lang];

  const [slug, setSlug] = useState("re-slash");
  const [savedData, setSavedData] = useState<EditProjectData>(() =>
    buildInitialFromWork(works.find((w) => w.id === "re-slash") || works[0]),
  );
  const [draft, setDraft] = useState<EditProjectData>(() =>
    clone(buildInitialFromWork(works.find((w) => w.id === "re-slash") || works[0])),
  );
  const [activeSlot, setActiveSlot] = useState<"cover" | "video" | number>("cover");
  const [justSaved, setJustSaved] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [openSchool, setOpenSchool] = useState(false);
  const [openExtras, setOpenExtras] = useState(false);
  const [openTeam, setOpenTeam] = useState(false);
  const [teamLayout, setTeamLayout] = useState<"rows" | "grid">("rows");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteQuery, setInviteQuery] = useState("");
  const [toolInput, setToolInput] = useState("");
  const [copiedInviteId, setCopiedInviteId] = useState("");

  const [delModalOpen, setDelModalOpen] = useState(false);
  const [delConfirmText, setDelConfirmText] = useState("");
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  const [toastMsg, setToastMsg] = useState("");
  const [toastOn, setToastOn] = useState(false);
  const toastTimerRef = useRef<number>(0);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOn(false), 2400);
  }, []);

  // Sync slug from hash on mount & hashchange
  useEffect(() => {
    const sync = () => {
      const h = (window.location.hash || "").replace(/^#/, "").split("&")[0].trim();
      const targetSlug = h && works.some((w) => w.id === h) ? h : h || "re-slash";
      const work = works.find((w) => w.id === targetSlug) || works.find((w) => w.id === "re-slash") || works[0];
      const loaded = loadSaved(targetSlug) || buildInitialFromWork(work);
      setSlug(targetSlug);
      setSavedData(clone(loaded));
      setDraft(clone(loaded));
      setActiveSlot("cover");
      setErrors({});
      setJustSaved(false);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    document.title = copy.pageTitle(draft.title || savedData.title);
  }, [copy, draft.title, savedData.title]);

  const isDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(savedData), [draft, savedData]);

  // Warn before browser tab unload when dirty
  useEffect(() => {
    if (!isDirty) return;
    const onBefore = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBefore);
    return () => window.removeEventListener("beforeunload", onBefore);
  }, [isDirty]);

  const updateDraft = <K extends keyof EditProjectData>(key: K, val: EditProjectData[K]) => {
    setJustSaved(false);
    setDraft((prev) => ({ ...prev, [key]: val }));
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!draft.title.trim()) next.title = copy.errRequired;
    if (!draft.shortDescription.trim()) next.shortDescription = copy.errRequired;
    if (!draft.cover) next.cover = copy.errCover;
    if (draft.province && !PROVINCES.includes(draft.province)) next.province = copy.errProvince;
    draft.links.forEach((lk, i) => {
      if (lk.url.trim() && validateUploadUrl(lk.url, lk.type, UPLOAD_I18N[lang])) next[`link-${i}`] = copy.errUrl;
    });
    if (draft.periodFrom && draft.periodTo && draft.periodFrom > draft.periodTo) {
      next.period = copy.errPeriod;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (): boolean => {
    if (!isDirty) {
      showToast(copy.toastNoChanges);
      return true;
    }
    if (!validate()) return false;
    const next: EditProjectData = {
      ...clone(draft),
      lastSavedAt: "justNow",
    };
    saveToStorage(slug, next);
    setSavedData(clone(next));
    setDraft(clone(next));
    setJustSaved(true);
    showToast(copy.toastSaved(next.title || slug));
    return true;
  };

  const handleDiscard = () => {
    setDraft(clone(savedData));
    setErrors({});
    setJustSaved(false);
    showToast(copy.toastDiscarded);
  };

  const handleBack = () => {
    if (isDirty) {
      setLeaveModalOpen(true);
      return;
    }
    router.push(Paths.project(slug));
  };

  const handleTogglePublish = () => {
    const nextPub = !savedData.published;
    const nextSaved: EditProjectData = { ...clone(savedData), published: nextPub };
    saveToStorage(slug, nextSaved);
    setSavedData(nextSaved);
    setDraft((prev) => ({ ...prev, published: nextPub }));
    showToast(nextPub ? copy.toastRepub : copy.toastUnpub);
  };

  const handleDeleteConfirm = () => {
    const targetTitle = savedData.title || slug;
    if (delConfirmText.trim() !== targetTitle.trim()) return;
    dropStorage(slug);
    const work = works.find((w) => w.id === slug) || works[0];
    const fresh = buildInitialFromWork(work);
    setSavedData(clone(fresh));
    setDraft(clone(fresh));
    setDelModalOpen(false);
    setDelConfirmText("");
    showToast(copy.toastDeleted);
  };

  // Media handlers
  const handleReplaceMedia = (file: File, target: "cover" | "video" | number) => {
    if (target === "video") {
      const err = validateVideoFile(file, UPLOAD_I18N[lang]);
      if (err) {
        showToast(err);
        return;
      }
      const url = URL.createObjectURL(file);
      updateDraft("video", { name: file.name, size: file.size, url });
      setActiveSlot("video");
      return;
    }
    const err = validateImageFile(file, UPLOAD_I18N[lang]);
    if (err) {
      showToast(err);
      return;
    }
    const url = URL.createObjectURL(file);
    if (target === "cover") {
      updateDraft("cover", { name: file.name, size: file.size, url });
      setActiveSlot("cover");
    } else {
      const next = [...draft.images];
      next[target] = { name: file.name, size: file.size, url };
      updateDraft("images", next);
      setActiveSlot(target);
    }
  };

  const handleAddGallery = (files: FileList | null) => {
    if (!files) return;
    const next = [...draft.images];
    for (const f of Array.from(files)) {
      if (next.length >= MAX_GALLERY) break;
      if (validateImageFile(f, UPLOAD_I18N[lang])) continue;
      next.push({ name: f.name, size: f.size, url: URL.createObjectURL(f) });
    }
    updateDraft("images", next);
    if (next.length > 0) setActiveSlot(next.length - 1);
  };

  const handleMakeCover = (idx: number) => {
    const img = draft.images[idx];
    if (!img) return;
    const prevCover = draft.cover;
    const nextImages = draft.images.filter((_, i) => i !== idx);
    if (prevCover) nextImages.splice(idx, 0, prevCover);
    setJustSaved(false);
    setDraft((prev) => ({ ...prev, cover: img, images: nextImages }));
    setActiveSlot("cover");
  };

  const handleMoveFrame = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.images.length) return;
    const next = [...draft.images];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateDraft("images", next);
    setActiveSlot(target);
  };

  const handleRemoveActive = () => {
    if (activeSlot === "cover") {
      updateDraft("cover", null);
    } else if (activeSlot === "video") {
      updateDraft("video", null);
      setActiveSlot("cover");
    } else {
      const next = draft.images.filter((_, i) => i !== activeSlot);
      updateDraft("images", next);
      setActiveSlot(next.length > 0 ? Math.max(0, activeSlot - 1) : "cover");
    }
  };

  // Dropdown options
  const originGroups: SelectGroup[] = useMemo(
    () =>
      CATEGORY_GROUPS.map((g) => ({
        label: lang === "th" ? g.labelTh : g.labelEn,
        twoColumn: g.labelEn === "Standard",
        items: g.items.map((it) => ({
          id: it.id,
          label: lang === "th" ? it.th : it.en,
          badge: it.autoSubtitle ? copy.autoChip : undefined,
        })),
      })),
    [lang, copy.autoChip],
  );

  const provinceGroups: SelectGroup[] = useMemo(
    () => [{ items: PROVINCES.map((p) => ({ id: p, label: p })) }],
    [],
  );

  const linkTypeGroups: SelectGroup[] = useMemo(
    () => [{ items: LINK_TYPES.map((lt) => ({ id: lt.id, label: lang === "th" ? lt.th : lt.en })) }],
    [lang],
  );

  const activeMedia: EditMedia | null =
    activeSlot === "cover"
      ? draft.cover
      : activeSlot === "video"
        ? draft.video
        : draft.images[activeSlot] || null;

  const activeGenre = GENRES.find((g) => g.id === draft.genre) || GENRES[0];
  const ticketLabel =
    draft.genre === "other" && draft.genreOther.trim()
      ? draft.genreOther.trim()
      : lang === "th"
        ? activeGenre.th
        : activeGenre.en;

  const catMeta = getCategoryMeta(draft.category);
  const autoCat = isAutoCategory(draft.category);

  const filteredDirectory = useMemo(() => {
    const q = inviteQuery.trim().toLowerCase();
    return MOCK_DIRECTORY.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.nickname.toLowerCase().includes(q) ||
        m.username.toLowerCase().includes(q) ||
        m.discord.toLowerCase().includes(q),
    );
  }, [inviteQuery]);

  const roleLabel = (raw: string) => {
    const preset = PRESET_ROLES.find((p) => p.en === raw || p.th === raw);
    return preset ? (lang === "th" ? preset.th : preset.en) : raw;
  };

  const toggleRole = (who: "me" | string, roleEn: string) => {
    if (who === "me") {
      const has = draft.myRoles.includes(roleEn);
      updateDraft("myRoles", has ? draft.myRoles.filter((r) => r !== roleEn) : [...draft.myRoles, roleEn]);
      return;
    }
    const next = draft.members.map((m) => {
      if (m.memberId !== who) return m;
      const has = m.roles.includes(roleEn);
      return { ...m, roles: has ? m.roles.filter((r) => r !== roleEn) : [...m.roles, roleEn] };
    });
    updateDraft("members", next);
  };

  const addTool = () => {
    const t = toolInput.trim();
    if (!t || draft.tools.length >= MAX_TOOLS || draft.tools.includes(t)) return;
    updateDraft("tools", [...draft.tools, t]);
    setToolInput("");
  };

  const myName = lang === "th" ? CURRENT_USER.nameTh : CURRENT_USER.name;
  const projectHref = Paths.project(slug);
  const targetTitle = savedData.title || slug;
  const delMatches = delConfirmText.trim() === targetTitle.trim();

  return (
    <main className="up-page ed-page" data-room={draft.genre}>
      <div className="up-wash" aria-hidden="true" />
      <div className="ed-studio">
        <div className="ed-back-row">
          <button type="button" className="ed-back-btn" onClick={handleBack}>
            <BackIcon />
            <span>{copy.backTo(draft.title || targetTitle)}</span>
          </button>
        </div>

        <header className="ed-head">
          <div className="ed-head__copy">
            <div className="ed-status-row">
              <span className="ed-status-pill">
                <span className="ed-status-dot" aria-hidden="true" />
                <span>{copy.statusLive}</span>
              </span>
              <span className={`ed-dirty-pill${isDirty ? " is-dirty" : justSaved ? " is-saved" : ""}`}>
                {isDirty ? copy.dirtyState : justSaved ? copy.savedState : copy.cleanState}
              </span>
            </div>
            <h1>{copy.heading}</h1>
            <p className="ed-head__meta">
              <span>
                {copy.lastSaved(
                  draft.lastSavedAt === "justNow" || draft.lastSavedAt === "just now"
                    ? copy.justNow
                    : draft.lastSavedAt,
                )}
              </span>
              <span className="ed-head__slug">/project/#{slug}</span>
            </p>
          </div>
          <div className="ed-head__actions">
            <a className="ed-head-btn ed-head-btn--ghost" href={projectHref}>
              <ExternalBoxIcon />
              <span>{copy.viewLive}</span>
            </a>
            {isDirty && (
              <button type="button" className="ed-head-btn ed-head-btn--secondary" onClick={handleDiscard}>
                {copy.discard}
              </button>
            )}
            <button
              type="button"
              className={`ed-head-btn ${isDirty ? "ed-head-btn--primary" : "ed-head-btn--clean"}`}
              onClick={handleSave}
            >
              {isDirty ? <SaveFloppyIcon /> : <CheckCircleIcon />}
              <span>{isDirty ? copy.saveChanges : copy.savedBtn}</span>
            </button>
          </div>
        </header>

        {/* Room selector */}
        <div className="up-room-bar">
          <span className="up-room-lbl">{copy.roomLbl}</span>
          <div className="up-rooms" role="group" aria-label={copy.roomLbl}>
            {GENRES.map((g) => (
              <button
                key={g.id}
                type="button"
                className="up-rbtn"
                aria-pressed={draft.genre === g.id}
                onClick={() => updateDraft("genre", g.id)}
              >
                <span className="up-rdot" style={{ background: g.dot }} aria-hidden="true" />
                <span>{lang === "th" ? g.th : g.en}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Editorial Stage */}
        <section className="up-stage">
          <div className="up-media-col">
            <div className={`up-card-stage${!activeMedia ? " is-empty" : ""}`}>
              <span className="up-crop up-crop--tl" aria-hidden="true" />
              <span className="up-crop up-crop--tr" aria-hidden="true" />
              <span className="up-crop up-crop--bl" aria-hidden="true" />
              <span className="up-crop up-crop--br" aria-hidden="true" />
              <span className="up-ticket" data-genre={draft.genre}>
                {ticketLabel}
              </span>
              {activeSlot === "video" && draft.video && (
                <span className="up-vid-badge">{copy.videoBadge}</span>
              )}

              {activeMedia ? (
                activeSlot === "video" && !activeMedia.synthetic ? (
                  <video src={activeMedia.url} poster={activeMedia.poster} controls playsInline />
                ) : (
                  <img src={activeSlot === "video" ? activeMedia.poster || activeMedia.url : activeMedia.url} alt={activeMedia.name} />
                )
              ) : (
                <div className="up-drop-empty">
                  <h2>{copy.dropTitle}</h2>
                  <label className="up-drop-pick">
                    <span>{copy.chooseFiles}</span>
                    <input
                      type="file"
                      accept={activeSlot === "video" ? "video/*" : "image/*"}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleReplaceMedia(f, activeSlot);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <p className="up-drop-spec">
                    <span>{activeSlot === "video" ? copy.specVid : copy.specImg}</span>
                  </p>
                </div>
              )}

              {activeMedia && (
                <div className="ed-stage-filebar">
                  <div className="ed-stage-filebar__info">
                    <span className="ed-stage-filebar__name">{activeMedia.name}</span>
                    <span className="ed-stage-filebar__sz">{fmtBytes(activeMedia.size)}</span>
                  </div>
                  <div className="ed-stage-filebar__btns">
                    <label className="ed-stage-filebar__lbl is-main">
                      <span>{copy.replace}</span>
                      <input
                        type="file"
                        accept={activeSlot === "video" ? "video/*" : "image/*"}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleReplaceMedia(f, activeSlot);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {typeof activeSlot === "number" && (
                      <>
                        <button type="button" onClick={() => handleMakeCover(activeSlot)}>
                          {copy.makeCover}
                        </button>
                        <button type="button" disabled={activeSlot === 0} onClick={() => handleMoveFrame(activeSlot, -1)}>
                          {copy.moveLeft}
                        </button>
                        <button
                          type="button"
                          disabled={activeSlot >= draft.images.length - 1}
                          onClick={() => handleMoveFrame(activeSlot, 1)}
                        >
                          {copy.moveRight}
                        </button>
                      </>
                    )}
                    <button type="button" onClick={handleRemoveActive}>
                      {copy.remove}
                    </button>
                  </div>
                </div>
              )}
            </div>
            {errors.cover && <p className="up-ferr">{errors.cover}</p>}

            {/* Media Tray */}
            <div className="ed-tray">
              <div className="ed-tray-grp">
                <span className="ed-tray-lbl">
                  <span>{copy.cover} / {copy.video}</span>
                </span>
                <div className="ed-tray-row">
                  <button
                    type="button"
                    className={`ed-slot${activeSlot === "cover" ? " is-sel" : ""}${!draft.cover ? " is-err" : ""}`}
                    onClick={() => setActiveSlot("cover")}
                    aria-label={copy.cover}
                  >
                    {draft.cover && <img src={draft.cover.url} alt="" />}
                    <span className="ed-slot__tag">{copy.cover}</span>
                  </button>
                  <button
                    type="button"
                    className={`ed-slot${activeSlot === "video" ? " is-sel" : ""}`}
                    onClick={() => setActiveSlot("video")}
                    aria-label={copy.video}
                  >
                    {draft.video ? (
                      <img src={draft.video.poster || draft.video.url} alt="" />
                    ) : (
                      <PlaySlotIcon />
                    )}
                    <span className="ed-slot__tag">{copy.video}</span>
                  </button>
                </div>
              </div>

              <div className="ed-tray-grp ed-tray-grp--frames">
                <span className="ed-tray-lbl">
                  <span>{copy.gallery}</span>
                  <span className="up-mono">{draft.images.length}/{MAX_GALLERY}</span>
                </span>
                <div className="ed-tray-row">
                  {draft.images.map((im, idx) => (
                    <button
                      key={`${im.name}-${idx}`}
                      type="button"
                      className={`ed-slot${activeSlot === idx ? " is-sel" : ""}`}
                      onClick={() => setActiveSlot(idx)}
                      aria-label={`${copy.gallery} ${idx + 1}`}
                    >
                      <img src={im.url} alt="" />
                      <span className="ed-slot__tag">{idx + 1}</span>
                    </button>
                  ))}
                  {draft.images.length < MAX_GALLERY && (
                    <label className="ed-slot ed-slot--add">
                      <span>{copy.addFrame}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          handleAddGallery(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right editorial copy column */}
          <div className="up-copy-col">
            <div className={`up-caption${errors.title || errors.shortDescription ? " is-err" : ""}`}>
              <div className="up-ed-field">
                <div className="up-ed-meta">
                  <label htmlFor="ed-title">{copy.titleLbl}</label>
                  <span className="up-mono">{draft.title.length}/80</span>
                </div>
                <input
                  id="ed-title"
                  className="up-ed-title"
                  maxLength={80}
                  value={draft.title}
                  placeholder={copy.phTitle}
                  onChange={(e) => updateDraft("title", e.target.value)}
                />
                {errors.title && <p className="up-ferr">{errors.title}</p>}
              </div>

              <div className="up-ed-field">
                <div className="up-ed-meta">
                  <label htmlFor="ed-tagline">{copy.taglineLbl}</label>
                  <span className="up-mono">{draft.shortDescription.length}/140</span>
                </div>
                <textarea
                  id="ed-tagline"
                  className="up-ed-tagline"
                  rows={2}
                  maxLength={140}
                  value={draft.shortDescription}
                  placeholder={copy.phTagline}
                  onChange={(e) => updateDraft("shortDescription", e.target.value)}
                />
                {errors.shortDescription && <p className="up-ferr">{errors.shortDescription}</p>}
              </div>
            </div>

            {draft.genre === "other" && (
              <div className="up-fl">
                <label className="up-ed-meta" htmlFor="ed-genre-other">
                  <span>{copy.lblGenreOther}</span>
                </label>
                <input
                  id="ed-genre-other"
                  className="up-well"
                  value={draft.genreOther}
                  onChange={(e) => updateDraft("genreOther", e.target.value)}
                />
              </div>
            )}

            <div className="up-fl">
              <span className="up-ed-meta" id="ed-origin-lbl">
                <span>{copy.lblOrigin}</span>
              </span>
              <SelectDropdown
                ariaLabelledBy="ed-origin-lbl"
                value={draft.category}
                placeholder={copy.phSelect}
                groups={originGroups}
                autoBadge={autoCat ? copy.autoChip : undefined}
                showDot
                onChange={(val) => {
                  const meta = getCategoryMeta(val);
                  setJustSaved(false);
                  setDraft((prev) => ({
                    ...prev,
                    category: val,
                    subtitle: meta?.autoSubtitle ? meta.autoSubtitle : prev.subtitle,
                  }));
                }}
              />
            </div>

            <div className="up-fl">
              <label className="up-ed-meta" htmlFor="ed-subtitle">
                <span>{copy.lblSubtitle}</span>
              </label>
              <input
                id="ed-subtitle"
                className="up-well"
                value={draft.subtitle}
                disabled={autoCat}
                placeholder={copy.phSubtitle}
                onChange={(e) => updateDraft("subtitle", e.target.value)}
              />
              {autoCat && catMeta?.autoSubtitle && (
                <span className="up-ed-meta">
                  <span>{catMeta.autoSubtitle}</span>
                </span>
              )}
            </div>

            <div className="up-fl">
              <div className="up-ed-meta">
                <label htmlFor="ed-story">{copy.lblStory}</label>
                <span className="up-mono">{draft.description.length}/2000</span>
              </div>
              <textarea
                id="ed-story"
                className="up-well up-well--ta"
                rows={4}
                maxLength={2000}
                value={draft.description}
                placeholder={copy.phStory}
                onChange={(e) => updateDraft("description", e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Disclosure: School & province */}
        <section className="up-sec">
          <details className="up-disc" open={openSchool} onToggle={(e) => setOpenSchool(e.currentTarget.open)}>
            <summary>
              <span>{copy.secSchool}</span>
              <span className="up-disc__r">
                <span className={`up-stat-chip${draft.school && draft.province ? " up-stat-chip--ok" : ""}`}>
                  {draft.province || copy.optional}
                </span>
                <ChevIcon />
              </span>
            </summary>
            <div className="up-disc__body">
              <div className="up-row2">
                <div className="up-fl">
                  <label className="up-ed-meta" htmlFor="ed-school">
                    <span>{copy.lblSchool}</span>
                  </label>
                  <input
                    id="ed-school"
                    className="up-well"
                    value={draft.school}
                    placeholder={copy.phSchool}
                    onChange={(e) => updateDraft("school", e.target.value)}
                  />
                </div>
                <div className="up-fl">
                  <span className="up-ed-meta" id="ed-prov-lbl">
                    <span>{copy.lblProvince}</span>
                  </span>
                  <SelectDropdown
                    ariaLabelledBy="ed-prov-lbl"
                    value={draft.province}
                    placeholder={copy.phProvince}
                    groups={provinceGroups}
                    searchable
                    searchPlaceholder={copy.phProvince}
                    noMatchText={copy.tmNoMatch}
                    error={!!errors.province}
                    onChange={(val) => updateDraft("province", val)}
                  />
                  {errors.province && <p className="up-ferr">{errors.province}</p>}
                </div>
              </div>
            </div>
          </details>
        </section>

        {/* Disclosure: Links, tools & build dates */}
        <section className="up-sec">
          <details className="up-disc" open={openExtras} onToggle={(e) => setOpenExtras(e.currentTarget.open)}>
            <summary>
              <span>{copy.secExtras}</span>
              <span className="up-disc__r">
                <span className="up-stat-chip">
                  {lang === "th"
                    ? `${draft.links.length} ลิงก์, ${draft.tools.length} เครื่องมือ`
                    : `${draft.links.length} ${draft.links.length === 1 ? "link" : "links"}, ${draft.tools.length} ${draft.tools.length === 1 ? "tool" : "tools"}`}
                </span>
                <ChevIcon />
              </span>
            </summary>
            <div className="up-disc__body">
              <div className="up-fl">
                <div className="up-ed-meta">
                  <span>{copy.lblLinks}</span>
                  {draft.links.length < MAX_LINKS && (
                    <button
                      type="button"
                      className="up-pill-btn"
                      onClick={() => updateDraft("links", [...draft.links, { type: "website", url: "" }])}
                    >
                      {copy.addLink}
                    </button>
                  )}
                </div>
                <div className="up-link-list">
                  {draft.links.map((lk, idx) => (
                    <div key={idx} className="up-link-row">
                      <SelectDropdown
                        ariaLabel={`${copy.lblLinks} ${idx + 1}`}
                        value={lk.type}
                        placeholder="Type"
                        groups={linkTypeGroups}
                        onChange={(val) => {
                          const next = [...draft.links];
                          next[idx] = { ...lk, type: val };
                          updateDraft("links", next);
                        }}
                      />
                      <input
                        className="up-well"
                        type="url"
                        placeholder={copy.phUrl}
                        value={lk.url}
                        onChange={(e) => {
                          const next = [...draft.links];
                          next[idx] = { ...lk, url: e.target.value };
                          updateDraft("links", next);
                        }}
                      />
                      <button
                        type="button"
                        className="up-pill-btn ed-link-rm"
                        onClick={() => updateDraft("links", draft.links.filter((_, i) => i !== idx))}
                      >
                        {copy.remove}
                      </button>
                      {errors[`link-${idx}`] && <p className="up-ferr up-link-row__err">{errors[`link-${idx}`]}</p>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="up-fl">
                <label className="up-ed-meta" htmlFor="ed-tool-in">
                  <span>{copy.lblTools}</span>
                  <span className="up-mono">{draft.tools.length}/{MAX_TOOLS}</span>
                </label>
                <div className="up-tag-well">
                  {draft.tools.map((t) => (
                    <span key={t} className="up-chip-t">
                      <span>{t}</span>
                      <button
                        type="button"
                        aria-label={`${copy.remove} ${t}`}
                        onClick={() => updateDraft("tools", draft.tools.filter((x) => x !== t))}
                      >
                        <CloseIcon />
                      </button>
                    </span>
                  ))}
                  <input
                    id="ed-tool-in"
                    value={toolInput}
                    placeholder={copy.phTools}
                    onChange={(e) => setToolInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addTool();
                      }
                    }}
                  />
                </div>
              </div>

              <div className="up-row2">
                <div className="up-fl">
                  <label className="up-ed-meta" htmlFor="ed-from">
                    <span>{copy.lblStartDate}</span>
                  </label>
                  <input
                    id="ed-from"
                    type="date"
                    className="up-well"
                    value={draft.periodFrom}
                    onChange={(e) => updateDraft("periodFrom", e.target.value)}
                  />
                </div>
                <div className="up-fl">
                  <label className="up-ed-meta" htmlFor="ed-to">
                    <span>{copy.lblFinishDate}</span>
                  </label>
                  <input
                    id="ed-to"
                    type="date"
                    className="up-well"
                    value={draft.periodTo}
                    onChange={(e) => updateDraft("periodTo", e.target.value)}
                  />
                </div>
              </div>
              {errors.period && <p className="up-ferr">{errors.period}</p>}
            </div>
          </details>
        </section>

        {/* Disclosure: Team */}
        <section className="up-sec">
          <details className="up-disc" open={openTeam} onToggle={(e) => setOpenTeam(e.currentTarget.open)}>
            <summary>
              <span>{copy.secTeam}</span>
              <span className="up-disc__r">
                <span className="up-stat-chip">
                  {1 + draft.members.length}/{1 + MAX_TEAMMATES}
                </span>
                <ChevIcon />
              </span>
            </summary>
            <div className="up-disc__body">
              <div className="up-tm-head">
                <div className="up-tm-head__l">
                  <input
                    className="up-tm-name-in"
                    value={draft.teamName}
                    placeholder={copy.tmPhTeamName}
                    onChange={(e) => updateDraft("teamName", e.target.value)}
                  />
                </div>
                <div className="up-tm-head__r">
                  <div className="up-tm-layout-grp" role="group" aria-label="Team view">
                    <button type="button" aria-pressed={teamLayout === "rows"} onClick={() => setTeamLayout("rows")}>
                      {copy.tmRows}
                    </button>
                    <button type="button" aria-pressed={teamLayout === "grid"} onClick={() => setTeamLayout("grid")}>
                      {copy.tmGrid}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="up-tm-add-btn"
                    onClick={() => setInviteOpen((v) => !v)}
                  >
                    {inviteOpen ? copy.tmDone : copy.tmAddMember}
                  </button>
                </div>
              </div>

              {inviteOpen && (
                <div className="up-tm-invite-bar">
                  <div className="up-tm-invite-wrap">
                    <input
                      className="up-tm-invite-in"
                      value={inviteQuery}
                      placeholder={copy.tmPhSearch}
                      onChange={(e) => setInviteQuery(e.target.value)}
                    />
                  </div>
                  <div className="up-s-pop">
                    {filteredDirectory.length === 0 ? (
                      <div className="up-s-opt">{copy.tmNoMatch}</div>
                    ) : (
                      filteredDirectory.map((m) => {
                        const already = draft.members.some((x) => x.memberId === m.memberId);
                        return (
                          <button
                            key={m.memberId}
                            type="button"
                            className="up-s-opt"
                            disabled={already || draft.members.length >= MAX_TEAMMATES}
                            onClick={() => {
                              updateDraft("members", [
                                ...draft.members,
                                {
                                  memberId: m.memberId,
                                  name: m.name,
                                  nickname: m.nickname,
                                  username: m.username,
                                  hue: m.hue,
                                  roles: [],
                                  pending: true,
                                },
                              ]);
                              setInviteQuery("");
                              setInviteOpen(false);
                            }}
                          >
                            <span className="up-face" style={{ background: `hsl(${m.hue} 45% 34%)` }} aria-hidden="true">
                              {Array.from(m.name)[0]}
                            </span>
                            <span>
                              <b>{m.name} {already ? `(${copy.tmAdded})` : ""}</b>
                              <small>@{m.username}</small>
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              <div className={teamLayout === "grid" ? "up-tm-agrid" : "up-tm-roster"}>
                {/* You */}
                <div className={teamLayout === "grid" ? "up-tm-acard" : "up-tm-rrow"}>
                  <div className={teamLayout === "grid" ? "up-tm-acard__top" : "up-tm-rtop"}>
                    <div className="up-tm-rwho">
                      <span className="up-face" style={{ background: `hsl(${CURRENT_USER.hue} 45% 34%)` }} aria-hidden="true">
                        {Array.from(myName)[0]}
                      </span>
                      <div className="up-tm-rname">
                        <b>{myName}</b>
                        {draft.leader === "me" && <span className="up-badge up-badge--lead">{copy.leader}</span>}
                        <span className="up-badge up-badge--ok">{copy.confirmed}</span>
                      </div>
                    </div>
                  </div>
                  <div className={teamLayout === "grid" ? "" : "up-tm-rroles"}>
                    <div className="up-rchips">
                      {PRESET_ROLES.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          className="up-rchip"
                          aria-pressed={draft.myRoles.includes(r.en)}
                          onClick={() => toggleRole("me", r.en)}
                        >
                          {lang === "th" ? r.th : r.en}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={teamLayout === "grid" ? "" : "up-tm-contrib-wrap"}>
                    <details className="up-tm-contrib-det">
                      <summary>{copy.yourContrib}</summary>
                      <textarea
                        className="up-tm-contrib-ta"
                        maxLength={500}
                        placeholder={copy.phContrib}
                        value={draft.myContribution}
                        onChange={(e) => updateDraft("myContribution", e.target.value)}
                      />
                    </details>
                  </div>
                </div>

                {/* Members */}
                {draft.members.map((m) => (
                  <div key={m.memberId} className={teamLayout === "grid" ? "up-tm-acard" : "up-tm-rrow"}>
                    <div className={teamLayout === "grid" ? "up-tm-acard__top" : "up-tm-rtop"}>
                      <div className="up-tm-rwho">
                        <span className="up-face" style={{ background: `hsl(${m.hue} 45% 34%)` }} aria-hidden="true">
                          {Array.from(m.name)[0]}
                        </span>
                        <div className="up-tm-rname">
                          <b>{m.name}</b>
                          {draft.leader === m.memberId && <span className="up-badge up-badge--lead">{copy.leader}</span>}
                          <span className={`up-badge ${m.pending ? "up-badge--pend" : "up-badge--ok"}`}>
                            {m.pending ? copy.waiting : copy.confirmed}
                          </span>
                        </div>
                      </div>
                      <div className="up-tm-racts">
                        {draft.leader !== m.memberId && (
                          <button type="button" className="up-tm-qbtn" onClick={() => updateDraft("leader", m.memberId)}>
                            {copy.setLeader}
                          </button>
                        )}
                        {m.pending && (
                          <button
                            type="button"
                            className={`up-tm-qbtn${copiedInviteId === m.memberId ? " up-tm-qbtn--ok" : ""}`}
                            onClick={() => {
                              try {
                                navigator.clipboard?.writeText(`https://hamsterhub.co/nest/p/${slug}?invite=${m.memberId}`).catch(() => {});
                              } catch {}
                              setCopiedInviteId(m.memberId);
                              showToast(copy.toastInvite(m.nickname));
                              window.setTimeout(() => setCopiedInviteId((cur) => (cur === m.memberId ? "" : cur)), 1500);
                            }}
                          >
                            {copiedInviteId === m.memberId ? copy.copied : copy.copyInvite}
                          </button>
                        )}
                        <button
                          type="button"
                          className="up-tm-qbtn up-tm-qbtn--rm"
                          aria-label={`${copy.remove} ${m.name}`}
                          onClick={() => {
                            const next = draft.members.filter((x) => x.memberId !== m.memberId);
                            setJustSaved(false);
                            setDraft((prev) => ({
                              ...prev,
                              members: next,
                              leader: prev.leader === m.memberId ? "me" : prev.leader,
                            }));
                          }}
                        >
                          <CloseIcon />
                        </button>
                      </div>
                    </div>
                    <div className={teamLayout === "grid" ? "" : "up-tm-rroles"}>
                      <div className="up-rchips">
                        {PRESET_ROLES.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            className="up-rchip"
                            aria-pressed={m.roles.includes(r.en)}
                            onClick={() => toggleRole(m.memberId, r.en)}
                          >
                            {roleLabel(r.en)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </details>
        </section>

        {/* Separated Danger Zone */}
        <section className="ed-danger" aria-labelledby="ed-danger-h">
          <div className="ed-danger__head">
            <h2 id="ed-danger-h">{copy.dangerTitle}</h2>
            <p>{copy.dangerLead}</p>
          </div>
          <div className="ed-danger-list">
            <div className="ed-danger-row">
              <div className="ed-danger-row__copy">
                <b>{draft.published ? copy.unpubTitle : copy.repubTitle}</b>
                <p>{draft.published ? copy.unpubDesc : copy.repubDesc}</p>
              </div>
              <button type="button" className="ed-btn-warn" onClick={handleTogglePublish}>
                {draft.published ? copy.unpubBtn : copy.repubBtn}
              </button>
            </div>
            <div className="ed-danger-row ed-danger-row--delete">
              <div className="ed-danger-row__copy">
                <b>{copy.delTitle}</b>
                <p>{copy.delDesc}</p>
              </div>
              <button
                type="button"
                className="ed-btn-danger"
                onClick={() => {
                  setDelConfirmText("");
                  setDelModalOpen(true);
                }}
              >
                {copy.delBtn}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Floating Unsaved Bar */}
      <div className={`ed-savebar${isDirty ? " is-on" : ""}`} role="region" aria-label={copy.dirtyState}>
        <div className="ed-savebar__msg">
          <span className="ed-savebar__dot" aria-hidden="true" />
          <span>{copy.dirtyState}</span>
        </div>
        <div className="ed-savebar__acts">
          <button type="button" className="ed-head-btn ed-head-btn--secondary" onClick={handleDiscard}>
            {copy.discard}
          </button>
          <button type="button" className="ed-head-btn ed-head-btn--primary" onClick={handleSave}>
            <SaveFloppyIcon />
            <span>{copy.saveChanges}</span>
          </button>
        </div>
      </div>

      {/* Type-to-confirm Delete Modal */}
      <div className="up-modal" role="dialog" aria-modal="true" aria-labelledby="ed-del-h" hidden={!delModalOpen}>
        <div className="up-modal__box up-modal__box--sm">
          <div className="up-modal__top">
            <b id="ed-del-h">{copy.delModalTitle}</b>
            <button type="button" className="up-ibtn" aria-label={copy.cancel} onClick={() => setDelModalOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <p>{copy.delModalWarn(targetTitle)}</p>
          <input
            className="up-well"
            value={delConfirmText}
            placeholder={copy.delModalPh(targetTitle)}
            onChange={(e) => setDelConfirmText(e.target.value)}
          />
          <div className="up-modal__foot">
            <button type="button" className="ed-head-btn ed-head-btn--secondary" onClick={() => setDelModalOpen(false)}>
              {copy.cancel}
            </button>
            <button type="button" className="ed-btn-danger" disabled={!delMatches} onClick={handleDeleteConfirm}>
              {copy.delConfirmBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Leave with Unsaved Changes Modal */}
      <div className="up-modal" role="dialog" aria-modal="true" aria-labelledby="ed-leave-h" hidden={!leaveModalOpen}>
        <div className="up-modal__box up-modal__box--sm">
          <div className="up-modal__top">
            <b id="ed-leave-h">{copy.leaveTitle}</b>
            <button type="button" className="up-ibtn" aria-label={copy.cancel} onClick={() => setLeaveModalOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <p>{copy.leaveBody}</p>
          <div className="up-modal__foot">
            <button type="button" className="ed-head-btn ed-head-btn--secondary" onClick={() => setLeaveModalOpen(false)}>
              {copy.leaveStay}
            </button>
            <button
              type="button"
              className="ed-head-btn ed-head-btn--secondary"
              onClick={() => {
                setLeaveModalOpen(false);
                router.push(Paths.project(slug));
              }}
            >
              {copy.leaveDiscard}
            </button>
            <button
              type="button"
              className="ed-head-btn ed-head-btn--primary"
              onClick={() => {
                if (handleSave()) {
                  setLeaveModalOpen(false);
                  router.push(Paths.project(slug));
                }
              }}
            >
              {copy.leaveSave}
            </button>
          </div>
        </div>
      </div>

      {/* Toast */}
      <div className={`up-toast${toastOn ? " is-on" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </main>
  );
}
