"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNest } from "@/lib/nest";
import {
  CATEGORY_GROUPS,
  CURRENT_USER,
  GENRES,
  LINK_TYPES,
  MAX_GALLERY,
  MAX_LINKS,
  MAX_ROLES,
  MAX_TEAMMATES,
  MAX_TOOLS,
  MOCK_DIRECTORY,
  PRESET_ROLES,
  PROVINCES,
  UPLOAD_I18N,
  createEmptyUploadForm,
  fmtBytes,
  getCategoryMeta,
  isAutoCategory,
  makeCanvasBlob,
  makeUuid,
  safeHostname,
  validateImageFile,
  validateUploadUrl,
  validateVideoFile,
  type UploadForm,
  type UploadMediaFile,
} from "@/lib/upload-data";

const ChevIcon = () => (
  <svg className="up-disc__chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const EyeIcon = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const LockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export default function Upload() {
  const { lang } = useNest();
  const copy = UPLOAD_I18N[lang];

  const [form, setForm] = useState<UploadForm>(() => createEmptyUploadForm());
  const [stageView, setStageView] = useState<"cover" | "video">("cover");
  const [pvOpen, setPvOpen] = useState(false);
  const [pvSlide, setPvSlide] = useState(0);
  const [ticketPop, setTicketPop] = useState(0);

  const [submitted, setSubmitted] = useState(false);
  const [submissionKey, setSubmissionKey] = useState("");
  const [projectId, setProjectId] = useState("");

  const [simulateDup, setSimulateDup] = useState(false);
  const [dupCleared, setDupCleared] = useState(false);
  const [dupJoinSent, setDupJoinSent] = useState(false);
  const [possibleDuplicateOf, setPossibleDuplicateOf] = useState("");

  const [autoSubtitle, setAutoSubtitle] = useState(false);
  const [openSchool, setOpenSchool] = useState(false);
  const [openExtras, setOpenExtras] = useState(false);
  const [openTeam, setOpenTeam] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toolInput, setToolInput] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [memberOpen, setMemberOpen] = useState(false);
  const [customRoleDrafts, setCustomRoleDrafts] = useState<Record<string, string>>({});
  const [dragOver, setDragOver] = useState<"cover" | "video" | "gallery" | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const objectUrlsRef = useRef<Set<string>>(new Set());
  const studioRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const pvOpenBtnRef = useRef<HTMLButtonElement>(null);
  const pvCloseBtnRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number>(0);

  const trackUrl = useCallback((url: string) => {
    if (url.startsWith("blob:")) objectUrlsRef.current.add(url);
    return url;
  }, []);

  const revokeUrl = useCallback((url?: string) => {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  }, []);

  const revokeAllUrls = useCallback(() => {
    objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    objectUrlsRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      revokeAllUrls();
      window.clearTimeout(copyTimerRef.current);
    };
  }, [revokeAllUrls]);

  useEffect(() => {
    if (!pvOpen) return;
    pvCloseBtnRef.current?.focus();
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setPvOpen(false);
        pvOpenBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pvOpen]);

  const closePreview = () => {
    setPvOpen(false);
    pvOpenBtnRef.current?.focus();
  };

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const genreLabel = useCallback(
    (id: string) => {
      if (id === "other" && form.genreOther.trim()) return form.genreOther.trim();
      const g = GENRES.find((x) => x.id === id);
      return g ? (lang === "th" ? g.th : g.en) : "";
    },
    [form.genreOther, lang],
  );

  const linkTypeLabel = useCallback(
    (id: string) => {
      const it = LINK_TYPES.find((x) => x.id === id);
      return it ? (lang === "th" ? it.th : it.en) : id;
    },
    [lang],
  );

  const resetAll = useCallback(() => {
    revokeAllUrls();
    setForm(createEmptyUploadForm());
    setStageView("cover");
    setSubmitted(false);
    setSubmissionKey("");
    setProjectId("");
    setDupCleared(false);
    setDupJoinSent(false);
    setPossibleDuplicateOf("");
    setAutoSubtitle(false);
    setOpenSchool(false);
    setOpenExtras(false);
    setOpenTeam(false);
    setErrors({});
    setToolInput("");
    setMemberQuery("");
    setMemberOpen(false);
    setCustomRoleDrafts({});
    setPvSlide(0);
  }, [revokeAllUrls]);

  const fillSample = useCallback(async () => {
    revokeAllUrls();
    const [coverBlob, g1, g2] = await Promise.all([
      makeCanvasBlob("Orbital Noodle Express", "#2A123D", "#140D1B", "#D494F9"),
      makeCanvasBlob("Kitchen HUD", "#1C2E1A", "#10170F", "#B3D468"),
      makeCanvasBlob("Zero-G Map", "#0D2B36", "#0A171C", "#5CD4EC"),
    ]);
    const vBlob = new Blob([new Uint8Array(1024 * 64)], { type: "video/mp4" });
    const coverUrl = coverBlob ? trackUrl(URL.createObjectURL(coverBlob)) : "";
    const posterUrl = coverBlob ? trackUrl(URL.createObjectURL(coverBlob)) : "";
    const vUrl = trackUrl(URL.createObjectURL(vBlob));

    const images: UploadMediaFile[] = [];
    if (g1) images.push({ name: "hud.png", size: g1.size, type: "image/png", url: trackUrl(URL.createObjectURL(g1)) });
    if (g2) images.push({ name: "map.png", size: g2.size, type: "image/png", url: trackUrl(URL.createObjectURL(g2)) });

    setForm({
      title: "Orbital Noodle Express",
      genre: "game",
      genreOther: "",
      category: "game_jam",
      subtitle: "Hamster Game Jam 2026",
      shortDescription: "Cook and sling hot ramen across zero-gravity space stations.",
      description: "Built in 48 hours for Hamster Game Jam 2026. Balance thruster momentum, broth heat, and docking timers across 12 orbital kitchens.",
      school: "Triam Udom Suksa School",
      province: "กรุงเทพมหานคร",
      tools: ["Godot 4", "GDScript", "Aseprite"],
      links: [
        { type: "itch", url: "https://hamsterjam.itch.io/orbital-noodle" },
        { type: "github", url: "https://github.com/studio-meekrob/orbital-noodle" },
      ],
      periodFrom: "2026-11-14",
      periodTo: "2026-12-18",
      cover: coverBlob ? { name: "cover.png", size: coverBlob.size, type: "image/png", url: coverUrl } : null,
      video: { name: "trailer.mp4", size: 6_420_000, type: "video/mp4", url: vUrl, poster: posterUrl, synthetic: true },
      images,
      teamName: "Studio Mee-Krob",
      leader: "me",
      myRoles: ["Code", "Design"],
      myContribution: "Zero-G physics and level loop.",
      members: [
        { memberId: "m-102", name: "Pimchanok Srisai", nickname: "Pim", username: "pimart", hue: 332, roles: ["Art"], pending: true },
        { memberId: "m-103", name: "Kittipat Rattana", nickname: "Ton", username: "ton_sfx", hue: 28, roles: ["Audio"], pending: true },
      ],
      leaderCheck: true,
      ageGroup: "under20",
      guardianOk: true,
      accepted: true,
    });
    setStageView("cover");
    setSubmitted(false);
    setAutoSubtitle(false);
    setErrors({});
    setPvSlide(0);
  }, [revokeAllUrls, trackUrl]);

  const payload = useMemo(() => {
    const catMeta = getCategoryMeta(form.category);
    const isAuto = isAutoCategory(form.category);
    const out: Record<string, unknown> = {
      title: form.title.trim(),
      category: isAuto ? "other" : form.category || "other",
      description: form.description.trim(),
      teamName: form.teamName.trim(),
      teamMemberIds: form.members.map((m) => m.memberId),
      submissionKey,
      cover: form.cover
        ? {
            key: `uploads/cover/${form.cover.name}`,
            url: `https://cdn.hamsterhub.co/nest/${form.cover.name}`,
            fileName: form.cover.name,
            mimeType: form.cover.type || "image/png",
          }
        : null,
      video: form.video
        ? {
            key: `uploads/video/${form.video.name}`,
            url: `https://cdn.hamsterhub.co/nest/${form.video.name}`,
            fileName: form.video.name,
            mimeType: form.video.type || "video/mp4",
          }
        : null,
      details: {
        school: form.school.trim(),
        province: form.province.trim(),
        subtitle: isAuto && catMeta ? catMeta.autoSubtitle || "" : form.subtitle.trim(),
        genre: form.genre === "other" ? form.genreOther.trim() : form.genre,
        shortDescription: form.shortDescription.trim(),
        links: form.links.filter((l) => l.url.trim()).map((l) => ({ type: l.type, url: l.url.trim() })),
        tools: [...form.tools],
        period: { from: form.periodFrom, to: form.periodTo },
        leader: form.leader,
        me: { roles: [...form.myRoles], contribution: form.myContribution.trim() },
        members: form.members.map((m) => ({ memberId: m.memberId, roles: [...m.roles] })),
        ...(form.images.length
          ? {
              images: form.images.map((im, i) => ({
                key: `uploads/gallery/${i + 1}-${im.name}`,
                url: `https://cdn.hamsterhub.co/nest/${im.name}`,
                fileName: im.name,
                mimeType: im.type || "image/png",
              })),
            }
          : {}),
      },
    };
    if (possibleDuplicateOf) out.possibleDuplicateOf = possibleDuplicateOf;
    if (form.category.startsWith("course:") && catMeta?.autoSubtitle) {
      out.courseName = catMeta.autoSubtitle;
      out.sheetName = catMeta.autoSubtitle;
    }
    return out;
  }, [form, possibleDuplicateOf, submissionKey]);

  const handlePublish = () => {
    const errs: Record<string, string> = {};
    if (!form.cover) errs.cover = copy.errCover;
    if (!form.video) errs.video = copy.errVideo;
    if (!form.title.trim()) errs.title = copy.errRequired;
    if (!form.genre) errs.genre = copy.errRequired;
    if (form.genre === "other" && !form.genreOther.trim()) errs.genreOther = copy.errRequired;
    if (!form.category) errs.category = copy.errRequired;
    if (form.category === "other" && !form.subtitle.trim()) errs.subtitle = copy.errRequired;
    if (!form.shortDescription.trim()) errs.shortDescription = copy.errRequired;
    if (!form.school.trim()) errs.school = copy.errRequired;
    if (!form.province.trim()) errs.province = copy.errRequired;
    else if (!PROVINCES.includes(form.province.trim())) errs.province = copy.errProvince;
    form.links.forEach((lk, i) => {
      if (lk.url.trim()) {
        const msg = validateUploadUrl(lk.url.trim(), lk.type, copy);
        if (msg) errs[`link_${i}`] = msg;
      }
    });
    if (form.periodFrom && form.periodTo && form.periodFrom > form.periodTo) errs.period = copy.errPeriod;
    if (!form.leaderCheck) errs.leaderCheck = copy.errLeader;
    if (form.ageGroup === "under20" && !form.guardianOk) errs.guardianOk = copy.errGuardian;
    if (!form.accepted) errs.accepted = copy.errAccepted;

    if (errs.school || errs.province) setOpenSchool(true);
    if (errs.period || Object.keys(errs).some((k) => k.startsWith("link_"))) setOpenExtras(true);

    setErrors(errs);
    if (Object.keys(errs).length) {
      window.setTimeout(() => {
        studioRef.current?.querySelector<HTMLElement>(".up-fl.is-err input, .up-fl.is-err select, .up-fl.is-err textarea")?.focus();
      }, 0);
      return;
    }

    const key = makeUuid();
    setSubmissionKey(key);
    setProjectId(`prj_${key.slice(0, 8)}`);
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleCategoryChange = (nextCat: string) => {
    const prevAuto = isAutoCategory(form.category);
    const prevMeta = getCategoryMeta(form.category);
    const meta = getCategoryMeta(nextCat);
    let nextSub = form.subtitle;
    let nextAutoSub = autoSubtitle;

    if (isAutoCategory(nextCat) && meta?.autoSubtitle) {
      nextSub = meta.autoSubtitle;
      nextAutoSub = true;
    } else if (prevAuto || autoSubtitle || (prevMeta?.autoSubtitle && form.subtitle === prevMeta.autoSubtitle)) {
      nextSub = "";
      nextAutoSub = false;
    }

    setForm((f) => ({ ...f, category: nextCat, subtitle: nextSub }));
    setAutoSubtitle(nextAutoSub);
    clearError("category");
    clearError("subtitle");
  };

  const handleCoverFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const file = files[0];
    const err = validateImageFile(file, copy);
    if (err) {
      setErrors((prev) => ({ ...prev, cover: err }));
      return;
    }
    clearError("cover");
    const url = trackUrl(URL.createObjectURL(file));
    setForm((f) => {
      if (f.cover) revokeUrl(f.cover.url);
      return { ...f, cover: { name: file.name, size: file.size, type: file.type, url } };
    });
    setStageView("cover");
  };

  const handleVideoFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const file = files[0];
    const err = validateVideoFile(file, copy);
    if (err) {
      setErrors((prev) => ({ ...prev, video: err }));
      return;
    }
    clearError("video");
    const url = trackUrl(URL.createObjectURL(file));
    setForm((f) => {
      if (f.video) {
        revokeUrl(f.video.url);
        revokeUrl(f.video.poster);
      }
      return { ...f, video: { name: file.name, size: file.size, type: file.type, url, synthetic: false } };
    });
  };

  const handleGalleryFiles = (files: FileList | null) => {
    if (!files?.length) return;
    clearError("images");
    setForm((f) => {
      const next = [...f.images];
      let firstErr = "";
      for (const file of Array.from(files)) {
        if (next.length >= MAX_GALLERY) {
          firstErr = copy.errGalMax;
          break;
        }
        const err = validateImageFile(file, copy);
        if (err) {
          firstErr = err;
          continue;
        }
        next.push({ name: file.name, size: file.size, type: file.type, url: trackUrl(URL.createObjectURL(file)) });
      }
      if (firstErr) setErrors((prev) => ({ ...prev, images: firstErr }));
      return { ...f, images: next };
    });
  };

  const handleLinkChange = (idx: number, patch: { type?: string; url?: string }) => {
    setForm((f) => {
      const nextLinks = f.links.map((lk, i) => (i === idx ? { ...lk, ...patch } : lk));
      const updated = nextLinks[idx];
      const key = `link_${idx}`;
      if (errors[key]) {
        const val = updated.url.trim();
        const msg = val ? validateUploadUrl(val, updated.type, copy) : null;
        setErrors((prev) => {
          const next = { ...prev };
          if (!msg) delete next[key];
          else next[key] = msg;
          return next;
        });
      }
      return { ...f, links: nextLinks };
    });
  };

  const addToolsFromRaw = (raw: string) => {
    const parts = raw.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    setForm((f) => {
      const next = [...f.tools];
      for (const p of parts) {
        const clean = p.slice(0, 60);
        if (next.length >= MAX_TOOLS) break;
        if (!next.some((x) => x.toLowerCase() === clean.toLowerCase())) next.push(clean);
      }
      return { ...f, tools: next };
    });
    setToolInput("");
  };

  const toggleRole = (target: "me" | number, val: string) => {
    const preset = PRESET_ROLES.find((p) => p.en === val || p.th === val);
    const updateList = (arr: string[]) => {
      const idx = preset ? arr.findIndex((x) => x === preset.en || x === preset.th) : arr.indexOf(val);
      if (idx >= 0) return arr.filter((_, i) => i !== idx);
      if (arr.length >= MAX_ROLES) return arr;
      return [...arr, val];
    };
    setForm((f) =>
      target === "me"
        ? { ...f, myRoles: updateList(f.myRoles) }
        : { ...f, members: f.members.map((m, i) => (i === target ? { ...m, roles: updateList(m.roles) } : m)) },
    );
  };

  const addCustomRole = (target: "me" | number, key: string) => {
    const val = (customRoleDrafts[key] || "").trim().slice(0, 80);
    if (!val) return;
    const append = (arr: string[]) => (arr.length < MAX_ROLES && !arr.includes(val) ? [...arr, val] : arr);
    setForm((f) =>
      target === "me"
        ? { ...f, myRoles: append(f.myRoles) }
        : { ...f, members: f.members.map((m, i) => (i === target ? { ...m, roles: append(m.roles) } : m)) },
    );
    setCustomRoleDrafts((prev) => ({ ...prev, [key]: "" }));
  };

  const memberHits = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return [];
    return MOCK_DIRECTORY.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.nickname.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.discord.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [memberQuery]);

  const activeRoom = form.genre || "game";
  const catMeta = getCategoryMeta(form.category);
  const isAuto = isAutoCategory(form.category);
  const showSub = !!form.category && !isAuto;
  const schoolDone = !!(form.school.trim() && form.province.trim() && PROVINCES.includes(form.province.trim()));
  const linkCount = form.links.filter((l) => l.url.trim()).length;
  const extrasSummary = [
    linkCount > 0 ? (lang === "th" ? `${linkCount} ลิงก์` : `${linkCount} ${linkCount === 1 ? "link" : "links"}`) : "",
    form.tools.length > 0 ? (lang === "th" ? `${form.tools.length} เครื่องมือ` : `${form.tools.length} ${form.tools.length === 1 ? "tool" : "tools"}`) : "",
    form.periodFrom || form.periodTo ? (lang === "th" ? "ช่วงเวลา" : "Dates") : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const myName = lang === "th" ? CURRENT_USER.nameTh : CURRENT_USER.name;
  const emptySlots = Math.max(0, MAX_GALLERY - form.images.length);
  const showVideoOnStage = stageView === "video" && !!form.video;

  const slides = useMemo(() => {
    const list: { kind: "video" | "image"; url: string; poster?: string; synthetic?: boolean }[] = [];
    if (form.video) list.push({ kind: "video", url: form.video.url, poster: form.video.poster, synthetic: form.video.synthetic });
    if (form.cover) list.push({ kind: "image", url: form.cover.url });
    form.images.forEach((im) => list.push({ kind: "image", url: im.url }));
    return list;
  }, [form.cover, form.images, form.video]);

  const safeSlide = pvSlide >= slides.length ? 0 : pvSlide;
  const activeSlide = slides[safeSlide];
  const validLinks = form.links.filter((l) => l.url.trim() && !validateUploadUrl(l.url.trim(), l.type, copy));
  const sourceLabel =
    isAuto && catMeta?.autoSubtitle
      ? catMeta.autoSubtitle
      : form.subtitle.trim() || (catMeta ? (lang === "th" ? catMeta.th : catMeta.en) : "");
  const teamAll = [
    { id: "me", name: myName, hue: CURRENT_USER.hue, roles: form.myRoles, pending: false },
    ...form.members.map((m) => ({ id: m.memberId, name: m.name, hue: m.hue, roles: m.roles, pending: m.pending })),
  ];

  const renderRoles = (target: "me" | number, selected: string[]) => {
    const key = target === "me" ? "me" : `m:${target}`;
    const custom = selected.filter((r) => !PRESET_ROLES.some((p) => p.en === r || p.th === r));
    return (
      <div style={{ display: "grid", gap: 8 }}>
        <div className="up-rchips">
          {PRESET_ROLES.map((p) => {
            const lbl = lang === "th" ? p.th : p.en;
            const on = selected.includes(p.en) || selected.includes(p.th);
            return (
              <button key={p.id} type="button" className="up-rchip" aria-pressed={on} onClick={() => toggleRole(target, lbl)}>
                {lbl}
              </button>
            );
          })}
          {custom.map((r) => (
            <button key={r} type="button" className="up-rchip" aria-pressed={true} onClick={() => toggleRole(target, r)}>
              {r} ×
            </button>
          ))}
        </div>
        <div className="up-rcust">
          <input
            className="up-well"
            type="text"
            maxLength={80}
            value={customRoleDrafts[key] || ""}
            placeholder={copy.phCustomRole}
            style={{ height: 32, fontSize: 13 }}
            onChange={(e) => setCustomRoleDrafts((prev) => ({ ...prev, [key]: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustomRole(target, key);
              }
            }}
          />
          <button type="button" className="up-pill-btn" style={{ height: 32 }} onClick={() => addCustomRole(target, key)}>
            {copy.add}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="up-page" data-room={activeRoom}>
      <div className="up-wash" aria-hidden="true" />

      <div className="up-studio" ref={studioRef}>
        {submitted ? (
          <section className="up-receipt">
            <div className="up-receipt__head">
              <h2>{copy.doneTitle}</h2>
              {form.members.length > 0 && (
                <span className="up-badge up-badge--pend">{copy.pendingCount(form.members.length)}</span>
              )}
            </div>
            <div className="up-share-bar">
              <code>{`https://hamsterhub.co/nest/p/${projectId}`}</code>
              <button
                type="button"
                className="up-pub-btn"
                style={{ height: 36, padding: "0 16px", fontSize: 13 }}
                onClick={() => {
                  (navigator.clipboard ? navigator.clipboard.writeText(`https://hamsterhub.co/nest/p/${projectId}`) : Promise.reject()).catch(() => {});
                  setCopiedUrl(true);
                  window.clearTimeout(copyTimerRef.current);
                  copyTimerRef.current = window.setTimeout(() => setCopiedUrl(false), 1200);
                }}
              >
                {copiedUrl ? copy.copied : copy.copyLink}
              </button>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" className="up-pill-btn" onClick={() => setSubmitted(false)}>
                {copy.backToEdit}
              </button>
              <button type="button" className="up-pill-btn" onClick={resetAll}>
                {copy.uploadAnother}
              </button>
            </div>
            <details className="up-disc">
              <summary style={{ fontSize: 14, color: "var(--t2)" }}>
                <span>{copy.receiptDetails}</span>
                <ChevIcon />
              </summary>
              <div className="up-disc__body">
                <div className="up-share-bar">
                  <span><b>{copy.refId}</b></span>
                  <code>{submissionKey}</code>
                </div>
                <pre className="up-payload-pre">{JSON.stringify(payload, null, 2)}</pre>
              </div>
            </details>
          </section>
        ) : (
          <>
            <div className="up-room-bar">
              <h1>{copy.heading}</h1>
              <div className="up-room-actions">
                <div className="up-rooms" role="group" aria-label={copy.roomGroupLabel}>
                  {GENRES.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      className="up-rbtn"
                      aria-pressed={form.genre === g.id}
                      onClick={() => {
                        setForm((f) => ({ ...f, genre: g.id, genreOther: g.id !== "other" ? "" : f.genreOther }));
                        clearError("genre");
                        setTicketPop((n) => n + 1);
                      }}
                    >
                      <span className="up-rdot" style={{ background: g.dot }} />
                      <span>{lang === "th" ? g.th : g.en}</span>
                    </button>
                  ))}
                </div>
                <button
                  ref={pvOpenBtnRef}
                  type="button"
                  className="up-pill-btn"
                  onClick={() => setPvOpen(true)}
                >
                  <EyeIcon size={14} />
                  <span>{copy.fullPreview}</span>
                </button>
              </div>
            </div>

            <section className="up-stage">
              <div className="up-media-col">
                <div className={`up-fl${errors.cover ? " is-err" : ""}`}>
                  <div
                    className={`up-card-stage${!form.cover && !showVideoOnStage ? " is-empty" : ""}${dragOver === "cover" ? " is-over" : ""}`}
                    onDragEnter={(e) => { e.preventDefault(); setDragOver("cover"); }}
                    onDragOver={(e) => { e.preventDefault(); setDragOver("cover"); }}
                    onDragLeave={(e) => { e.preventDefault(); setDragOver(null); }}
                    onDrop={(e) => { e.preventDefault(); setDragOver(null); handleCoverFiles(e.dataTransfer.files); }}
                  >
                    <span
                      key={ticketPop}
                      className={`up-ticket${ticketPop > 0 ? " is-pop" : ""}`}
                      data-genre={activeRoom}
                    >
                      {genreLabel(activeRoom)}
                    </span>
                    {showVideoOnStage && form.video ? (
                      form.video.synthetic && form.video.poster ? (
                        <img src={form.video.poster} alt="Video clip" />
                      ) : (
                        <video src={form.video.url} controls muted playsInline />
                      )
                    ) : form.cover ? (
                      <img src={form.cover.url} alt="Project cover" />
                    ) : (
                      <>
                        <input
                          className="up-drop-cover-in"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                          aria-label={copy.dropCover}
                          onChange={(e) => { handleCoverFiles(e.target.files); e.target.value = ""; }}
                        />
                        <div className="up-drop-prompt">
                          <b>{copy.dropCover}</b>
                          <span>{copy.dropCoverSub}</span>
                        </div>
                      </>
                    )}
                    {form.cover && (
                      <div className="up-stage-bar">
                        <label className="up-stage-pill">
                          {copy.replaceCover}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                            onChange={(e) => { handleCoverFiles(e.target.files); e.target.value = ""; }}
                          />
                        </label>
                        {form.video && (
                          <button
                            type="button"
                            className="up-stage-pill up-stage-pill--acc"
                            onClick={() => setStageView((v) => (v === "video" ? "cover" : "video"))}
                          >
                            {showVideoOnStage ? copy.showCover : copy.watchClip}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  {errors.cover && <p className="up-ferr">{errors.cover}</p>}
                </div>

                <div className={`up-fl${errors.video ? " is-err" : ""}`}>
                  <div
                    className={`up-vid-row${!form.video ? " is-empty" : ""}${dragOver === "video" ? " is-over" : ""}`}
                    onDragEnter={(e) => { e.preventDefault(); setDragOver("video"); }}
                    onDragOver={(e) => { e.preventDefault(); setDragOver("video"); }}
                    onDragLeave={(e) => { e.preventDefault(); setDragOver(null); }}
                    onDrop={(e) => { e.preventDefault(); setDragOver(null); handleVideoFiles(e.dataTransfer.files); }}
                  >
                    {!form.video && (
                      <input
                        className="up-vid-row__in"
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska,video/x-m4v,.mp4,.webm,.mov,.m4v,.avi,.mkv"
                        aria-label={copy.addVideo}
                        onChange={(e) => { handleVideoFiles(e.target.files); e.target.value = ""; }}
                      />
                    )}
                    <div className="up-vid-row__l">
                      <b>
                        {form.video ? (
                          form.video.name
                        ) : (
                          <>
                            {copy.addVideo}
                            <span className="up-req">*</span>
                          </>
                        )}
                      </b>
                      <span>{form.video ? fmtBytes(form.video.size) : copy.videoSpec}</span>
                    </div>
                    {form.video && (
                      <div className="up-vid-row__acts">
                        <button
                          type="button"
                          className="up-pill-btn"
                          style={{ height: 28 }}
                          onClick={() => {
                            if (form.video) {
                              revokeUrl(form.video.url);
                              revokeUrl(form.video.poster);
                            }
                            setForm((f) => ({ ...f, video: null }));
                            setStageView("cover");
                          }}
                        >
                          {copy.remove}
                        </button>
                      </div>
                    )}
                  </div>
                  {errors.video && <p className="up-ferr">{errors.video}</p>}
                </div>

                <div className={`up-fl${errors.images ? " is-err" : ""}`}>
                  <div className="up-gal-head">
                    <span>{copy.galleryLbl}</span>
                    <span>{form.images.length}/5 · 2 MB</span>
                  </div>
                  <div className="up-strip">
                    {form.images.map((im, i) => (
                      <div key={`${im.url}-${i}`} className="up-strip-item">
                        <img src={im.url} alt={`Gallery ${i + 1}`} />
                        <div className="up-strip-ctl">
                          <button
                            type="button"
                            disabled={i === 0}
                            aria-label={copy.moveLeft}
                            onClick={() =>
                              setForm((f) => {
                                const next = [...f.images];
                                [next[i - 1], next[i]] = [next[i], next[i - 1]];
                                return { ...f, images: next };
                              })
                            }
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            disabled={i === form.images.length - 1}
                            aria-label={copy.moveRight}
                            onClick={() =>
                              setForm((f) => {
                                const next = [...f.images];
                                [next[i + 1], next[i]] = [next[i], next[i + 1]];
                                return { ...f, images: next };
                              })
                            }
                          >
                            →
                          </button>
                          <button
                            type="button"
                            aria-label={copy.remove}
                            onClick={() => {
                              revokeUrl(im.url);
                              setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }));
                              clearError("images");
                            }}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                    {emptySlots > 0 && (
                      <label
                        className={`up-strip-add${dragOver === "gallery" ? " is-over" : ""}`}
                        onDragEnter={(e) => { e.preventDefault(); setDragOver("gallery"); }}
                        onDragOver={(e) => { e.preventDefault(); setDragOver("gallery"); }}
                        onDragLeave={(e) => { e.preventDefault(); setDragOver(null); }}
                        onDrop={(e) => { e.preventDefault(); setDragOver(null); handleGalleryFiles(e.dataTransfer.files); }}
                      >
                        <input
                          type="file"
                          multiple
                          accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                          onChange={(e) => { handleGalleryFiles(e.target.files); e.target.value = ""; }}
                        />
                        <span>{copy.addFrame}</span>
                      </label>
                    )}
                  </div>
                  {errors.images && <p className="up-ferr">{errors.images}</p>}
                </div>
              </div>

              <div className="up-copy-col">
                {form.genre === "other" && (
                  <div className={`up-fl${errors.genreOther ? " is-err" : ""}`}>
                    <div className="up-ed-meta">
                      <label htmlFor="up-genre-other">{copy.lblGenreOther}<span className="up-req">*</span></label>
                      <span className="up-mono">{form.genreOther.length}/80</span>
                    </div>
                    <input
                      className="up-well"
                      id="up-genre-other"
                      type="text"
                      maxLength={80}
                      value={form.genreOther}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, genreOther: e.target.value }));
                        clearError("genreOther");
                      }}
                    />
                    {errors.genreOther && <p className="up-ferr">{errors.genreOther}</p>}
                  </div>
                )}

                <div className={`up-ed-field up-fl${errors.title ? " is-err" : ""}`}>
                  <div className="up-ed-meta">
                    <label htmlFor="up-title">{copy.phTitle}<span className="up-req">*</span></label>
                    <span className="up-mono">{form.title.length}/120</span>
                  </div>
                  <input
                    ref={titleRef}
                    className="up-ed-title"
                    id="up-title"
                    type="text"
                    maxLength={120}
                    value={form.title}
                    placeholder={copy.phTitle}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, title: e.target.value }));
                      clearError("title");
                    }}
                  />
                  {errors.title && <p className="up-ferr">{errors.title}</p>}
                </div>

                <div className={`up-ed-field up-fl${errors.shortDescription ? " is-err" : ""}`}>
                  <div className="up-ed-meta">
                    <label htmlFor="up-short">{copy.lblTagline}<span className="up-req">*</span></label>
                    <span className="up-mono">{form.shortDescription.length}/150</span>
                  </div>
                  <textarea
                    className="up-ed-tagline"
                    id="up-short"
                    rows={2}
                    maxLength={150}
                    value={form.shortDescription}
                    placeholder={copy.phTagline}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, shortDescription: e.target.value }));
                      clearError("shortDescription");
                    }}
                  />
                  {errors.shortDescription && <p className="up-ferr">{errors.shortDescription}</p>}
                </div>

                <div className={`up-fl${errors.category ? " is-err" : ""}`}>
                  <div className="up-ed-meta">
                    <label htmlFor="up-category">{copy.lblOrigin}<span className="up-req">*</span></label>
                  </div>
                  <select
                    className="up-well"
                    id="up-category"
                    value={form.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                  >
                    <option value="">{copy.phSelect}</option>
                    {CATEGORY_GROUPS.map((grp) => (
                      <optgroup key={grp.labelEn} label={lang === "th" ? grp.labelTh : grp.labelEn}>
                        {grp.items.map((it) => (
                          <option key={it.id} value={it.id}>{lang === "th" ? it.th : it.en}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {errors.category && <p className="up-ferr">{errors.category}</p>}
                </div>

                {showSub ? (
                  <div className={`up-fl${errors.subtitle ? " is-err" : ""}`}>
                    <div className="up-ed-meta">
                      <label htmlFor="up-subtitle">
                        {copy.lblSubtitle}
                        {form.category === "other" && <span className="up-req">*</span>}
                      </label>
                      <span className="up-mono">{form.subtitle.length}/80</span>
                    </div>
                    <input
                      className="up-well"
                      id="up-subtitle"
                      type="text"
                      maxLength={80}
                      value={form.subtitle}
                      placeholder={copy.phSubtitle}
                      onChange={(e) => {
                        setAutoSubtitle(false);
                        setForm((f) => ({ ...f, subtitle: e.target.value }));
                        clearError("subtitle");
                      }}
                    />
                    {errors.subtitle && <p className="up-ferr">{errors.subtitle}</p>}
                  </div>
                ) : isAuto && catMeta?.autoSubtitle ? (
                  <div className="up-auto-pill">
                    <span>{catMeta.autoSubtitle}</span>
                    <small>{copy.autoChip}</small>
                  </div>
                ) : null}

                <div className="up-fl">
                  <div className="up-ed-meta">
                    <label htmlFor="up-desc">{copy.lblStory}</label>
                    <span className="up-mono">{form.description.length}/600</span>
                  </div>
                  <textarea
                    className="up-well up-well--ta"
                    id="up-desc"
                    rows={3}
                    maxLength={600}
                    value={form.description}
                    placeholder={copy.phStory}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>
              </div>
            </section>

            <section className="up-sec">
              <details
                className="up-disc"
                open={openSchool}
                onToggle={(e) => setOpenSchool(e.currentTarget.open)}
              >
                <summary>
                  <span>{copy.secSchool}</span>
                  <span className="up-disc__r">
                    <span className={`up-stat-chip ${schoolDone ? "up-stat-chip--ok" : "up-stat-chip--req"}`}>
                      {schoolDone ? form.province.trim() : copy.required}
                    </span>
                    <ChevIcon />
                  </span>
                </summary>
                <div className="up-disc__body">
                  <div className="up-row2">
                    <div className={`up-fl${errors.school ? " is-err" : ""}`}>
                      <div className="up-ed-meta">
                        <label htmlFor="up-school">{copy.lblSchool}<span className="up-req">*</span></label>
                        <span className="up-mono">{form.school.length}/120</span>
                      </div>
                      <input
                        className="up-well"
                        id="up-school"
                        type="text"
                        maxLength={120}
                        value={form.school}
                        placeholder={copy.phSchool}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, school: e.target.value }));
                          clearError("school");
                        }}
                      />
                      {errors.school && <p className="up-ferr">{errors.school}</p>}
                    </div>
                    <div className={`up-fl${errors.province ? " is-err" : ""}`}>
                      <div className="up-ed-meta">
                        <label htmlFor="up-province">{copy.lblProvince}<span className="up-req">*</span></label>
                      </div>
                      <input
                        className="up-well"
                        id="up-province"
                        type="text"
                        maxLength={80}
                        list="up-thai-provinces"
                        value={form.province}
                        placeholder={copy.phProvince}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, province: e.target.value }));
                          clearError("province");
                        }}
                      />
                      <datalist id="up-thai-provinces">
                        {PROVINCES.map((p) => (
                          <option key={p} value={p} />
                        ))}
                      </datalist>
                      {errors.province && <p className="up-ferr">{errors.province}</p>}
                    </div>
                  </div>
                </div>
              </details>
            </section>

            <section className="up-sec">
              <details
                className="up-disc"
                open={openExtras}
                onToggle={(e) => setOpenExtras(e.currentTarget.open)}
              >
                <summary>
                  <span>{copy.secExtras}</span>
                  <span className="up-disc__r">
                    <span className="up-stat-chip">{extrasSummary || copy.optional}</span>
                    <ChevIcon />
                  </span>
                </summary>
                <div className="up-disc__body">
                  <div className="up-fl">
                    <div className="up-ed-meta">
                      <span>{copy.lblLinks}</span>
                      <span className="up-mono">{form.links.length}/5</span>
                    </div>
                    <div className="up-link-list">
                      {form.links.map((lk, i) => (
                        <div key={i} className="up-link-row">
                          <select
                            className="up-well"
                            aria-label={`Link type ${i + 1}`}
                            value={lk.type}
                            onChange={(e) => handleLinkChange(i, { type: e.target.value })}
                          >
                            {LINK_TYPES.map((lt) => (
                              <option key={lt.id} value={lt.id}>{lang === "th" ? lt.th : lt.en}</option>
                            ))}
                          </select>
                          <input
                            className="up-well"
                            type="url"
                            maxLength={2048}
                            value={lk.url}
                            placeholder={copy.phUrl}
                            aria-label={`Link URL ${i + 1}`}
                            onChange={(e) => handleLinkChange(i, { url: e.target.value })}
                          />
                          <button
                            type="button"
                            className="up-pill-btn"
                            style={{ height: 40 }}
                            disabled={form.links.length <= 1 && !lk.url}
                            onClick={() => {
                              setForm((f) => {
                                if (f.links.length > 1) return { ...f, links: f.links.filter((_, j) => j !== i) };
                                return { ...f, links: [{ type: "website", url: "" }] };
                              });
                              clearError(`link_${i}`);
                            }}
                          >
                            ×
                          </button>
                          {errors[`link_${i}`] && <p className="up-ferr up-link-row__err">{errors[`link_${i}`]}</p>}
                        </div>
                      ))}
                    </div>
                    <div>
                      <button
                        type="button"
                        className="up-pill-btn"
                        disabled={form.links.length >= MAX_LINKS}
                        onClick={() => setForm((f) => ({ ...f, links: [...f.links, { type: "website", url: "" }] }))}
                      >
                        {copy.addLink}
                      </button>
                    </div>
                  </div>

                  <div className="up-fl">
                    <div className="up-ed-meta">
                      <label htmlFor="up-tools-in">{copy.lblTools}</label>
                      <span className="up-mono">{form.tools.length}/30</span>
                    </div>
                    <div className="up-tag-well">
                      {form.tools.map((tool, i) => (
                        <span key={`${tool}-${i}`} className="up-chip-t">
                          <span>{tool}</span>
                          <button
                            type="button"
                            aria-label={`${copy.remove} ${tool}`}
                            onClick={() => setForm((f) => ({ ...f, tools: f.tools.filter((_, j) => j !== i) }))}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      <input
                        id="up-tools-in"
                        type="text"
                        maxLength={60}
                        value={toolInput}
                        placeholder={copy.phTools}
                        onChange={(e) => setToolInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            if (toolInput.trim()) addToolsFromRaw(toolInput);
                          } else if (e.key === "Backspace" && !toolInput && form.tools.length) {
                            setForm((f) => ({ ...f, tools: f.tools.slice(0, -1) }));
                          }
                        }}
                        onBlur={() => {
                          if (toolInput.trim()) addToolsFromRaw(toolInput);
                        }}
                      />
                    </div>
                  </div>

                  <div className={`up-fl${errors.period ? " is-err" : ""}`}>
                    <div className="up-ed-meta"><span>{copy.lblPeriod}</span></div>
                    <div className="up-row2">
                      <input
                        className="up-well"
                        type="date"
                        aria-label={copy.lblStartDate}
                        value={form.periodFrom}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, periodFrom: e.target.value }));
                          clearError("period");
                        }}
                      />
                      <input
                        className="up-well"
                        type="date"
                        aria-label={copy.lblFinishDate}
                        value={form.periodTo}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, periodTo: e.target.value }));
                          clearError("period");
                        }}
                      />
                    </div>
                    {errors.period && <p className="up-ferr">{errors.period}</p>}
                  </div>
                </div>
              </details>
            </section>

            <section className="up-sec">
              <details
                className="up-disc"
                open={openTeam}
                onToggle={(e) => setOpenTeam(e.currentTarget.open)}
              >
                <summary>
                  <span>{copy.secTeam}</span>
                  <span className="up-disc__r">
                    <span className="up-stat-chip">{form.members.length + 1}/20</span>
                    <ChevIcon />
                  </span>
                </summary>
                <div className="up-disc__body">
                  <div className="up-row2">
                    <div className="up-fl">
                      <div className="up-ed-meta">
                        <label htmlFor="up-team-name">{copy.lblTeamName}</label>
                        <span className="up-mono">{form.teamName.length}/80</span>
                      </div>
                      <input
                        className="up-well"
                        id="up-team-name"
                        type="text"
                        maxLength={80}
                        value={form.teamName}
                        placeholder={copy.phTeamName}
                        onChange={(e) => setForm((f) => ({ ...f, teamName: e.target.value }))}
                      />
                    </div>
                    <div className="up-fl">
                      <div className="up-ed-meta">
                        <label htmlFor="up-contrib">{copy.lblContrib}</label>
                        <span className="up-mono">{form.myContribution.length}/500</span>
                      </div>
                      <input
                        className="up-well"
                        id="up-contrib"
                        type="text"
                        maxLength={500}
                        value={form.myContribution}
                        placeholder={copy.phContrib}
                        onChange={(e) => setForm((f) => ({ ...f, myContribution: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="up-team-row">
                    <div className="up-team-top">
                      <div className="up-team-who">
                        <span className="up-face" style={{ background: `hsl(${CURRENT_USER.hue} 45% 34%)` }} aria-hidden="true">S</span>
                        <b>{myName}</b>
                        {form.leader === "me" && <span className="up-badge up-badge--lead">{copy.leaderBadge}</span>}
                      </div>
                      <label className="up-lradio">
                        <input
                          type="radio"
                          name="up-leader"
                          value="me"
                          checked={form.leader === "me"}
                          onChange={() => setForm((f) => ({ ...f, leader: "me" }))}
                        />
                        <span>{copy.setLeader}</span>
                      </label>
                    </div>
                    {renderRoles("me", form.myRoles)}
                  </div>

                  {form.members.map((m, i) => (
                    <div key={m.memberId} className="up-team-row">
                      <div className="up-team-top">
                        <div className="up-team-who">
                          <span className="up-face" style={{ background: `hsl(${m.hue} 45% 34%)` }} aria-hidden="true">{m.name[0]}</span>
                          <b>{m.name}</b>
                          <span className="up-badge up-badge--pend">{copy.pendingBadge}</span>
                          {form.leader === m.memberId && <span className="up-badge up-badge--lead">{copy.leaderBadge}</span>}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <label className="up-lradio">
                            <input
                              type="radio"
                              name="up-leader"
                              value={m.memberId}
                              checked={form.leader === m.memberId}
                              onChange={() => setForm((f) => ({ ...f, leader: m.memberId }))}
                            />
                            <span>{copy.setLeader}</span>
                          </label>
                          <button
                            type="button"
                            className="up-pill-btn"
                            style={{ height: 28 }}
                            aria-label={copy.remove}
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                members: f.members.filter((_, j) => j !== i),
                                leader: f.leader === m.memberId ? "me" : f.leader,
                              }))
                            }
                          >
                            ×
                          </button>
                        </div>
                      </div>
                      {renderRoles(i, m.roles)}
                    </div>
                  ))}

                  <div className="up-fl">
                    <div className="up-ed-meta">
                      <label htmlFor="up-member-search">{copy.lblInvite}</label>
                      <span className="up-mono">{form.members.length}/19</span>
                    </div>
                    <div className="up-m-search">
                      <input
                        className="up-well"
                        id="up-member-search"
                        type="text"
                        maxLength={100}
                        autoComplete="off"
                        value={memberQuery}
                        disabled={form.members.length >= MAX_TEAMMATES}
                        placeholder={copy.phInvite}
                        onFocus={() => setMemberOpen(true)}
                        onChange={(e) => {
                          setMemberQuery(e.target.value);
                          setMemberOpen(true);
                        }}
                      />
                      {memberOpen && memberQuery.trim() && (
                        <div className="up-s-pop">
                          {memberHits.length ? (
                            memberHits.map((u) => {
                              const added = form.members.some((m) => m.memberId === u.memberId);
                              return (
                                <button
                                  key={u.memberId}
                                  type="button"
                                  className="up-s-opt"
                                  disabled={added}
                                  onClick={() => {
                                    if (form.members.length >= MAX_TEAMMATES) return;
                                    setForm((f) => ({
                                      ...f,
                                      members: [...f.members, { memberId: u.memberId, name: u.name, nickname: u.nickname, username: u.username, hue: u.hue, roles: [], pending: true }],
                                    }));
                                    setMemberQuery("");
                                    setMemberOpen(false);
                                  }}
                                >
                                  <span className="up-face" style={{ width: 26, height: 26, fontSize: 11, background: `hsl(${u.hue} 45% 34%)` }} aria-hidden="true">
                                    {u.name[0]}
                                  </span>
                                  <span style={{ minWidth: 0, flex: 1 }}>
                                    <b>{u.name} ({u.nickname})</b>
                                    <small>@{u.username}</small>
                                  </span>
                                  {added && <span className="up-badge up-badge--pend">{copy.added}</span>}
                                </button>
                              );
                            })
                          ) : (
                            <div style={{ padding: 8, fontSize: 12, color: "var(--t3)" }}>{copy.noMatch}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </details>
            </section>

            <section className="up-sec up-signoff">
              <div className="up-sign-row">
                <div className={`up-fl${errors.leaderCheck ? " is-err" : ""}`}>
                  <label className="up-chk-line">
                    <input
                      type="checkbox"
                      checked={form.leaderCheck}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, leaderCheck: e.target.checked }));
                        clearError("leaderCheck");
                      }}
                    />
                    <span>
                      <b>{copy.leaderToggle}</b>
                      <small>{copy.leaderHint}</small>
                    </span>
                  </label>
                  {errors.leaderCheck && <p className="up-ferr">{errors.leaderCheck}</p>}
                </div>
                <div className="up-age-seg" role="group" aria-label={copy.ageLabel}>
                  <button
                    type="button"
                    aria-pressed={form.ageGroup === "20+"}
                    onClick={() => {
                      setForm((f) => ({ ...f, ageGroup: "20+" }));
                      clearError("guardianOk");
                    }}
                  >
                    {copy.ageAdult}
                  </button>
                  <button
                    type="button"
                    aria-pressed={form.ageGroup === "under20"}
                    onClick={() => setForm((f) => ({ ...f, ageGroup: "under20" }))}
                  >
                    {copy.ageMinor}
                  </button>
                </div>
              </div>

              {form.ageGroup === "under20" && (
                <div className={`up-fl${errors.guardianOk ? " is-err" : ""}`}>
                  <label className="up-chk-line">
                    <input
                      type="checkbox"
                      checked={form.guardianOk}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, guardianOk: e.target.checked }));
                        clearError("guardianOk");
                      }}
                    />
                    <span>
                      {copy.guardianLabel}
                      <small>{copy.guardianNote}</small>
                    </span>
                  </label>
                  {errors.guardianOk && <p className="up-ferr">{errors.guardianOk}</p>}
                </div>
              )}

              <div className="up-vis-strip">
                <div className="up-vis-row">
                  <span className="up-vis-lbl"><EyeIcon /><span>{copy.visPubLabel}</span></span>
                  {copy.visPubChips.map((c) => (
                    <span key={c} className="up-vis-chip up-vis-chip--pub">{c}</span>
                  ))}
                </div>
                <div className="up-vis-row">
                  <span className="up-vis-lbl up-vis-lbl--priv"><LockIcon /><span>{copy.visPrivLabel}</span></span>
                  {copy.visPrivChips.map((c) => (
                    <span key={c} className="up-vis-chip">{c}</span>
                  ))}
                </div>
              </div>

              {simulateDup && (
                <div className="up-dup-strip">
                  <div><b>{copy.dupText}:</b> {form.title || "Orbital Noodle Express"} (2025)</div>
                  <div className="up-dup-acts">
                    <button type="button" className="up-pill-btn" onClick={() => setDupJoinSent(true)}>
                      {copy.dupJoin}
                    </button>
                    <button type="button" className="up-pill-btn" onClick={() => titleRef.current?.focus()}>
                      {copy.dupEdit}
                    </button>
                    <button
                      type="button"
                      className="up-pub-btn"
                      style={{ height: 34, padding: "0 14px", fontSize: 13 }}
                      onClick={() => {
                        setDupCleared(true);
                        setPossibleDuplicateOf("prj_8492");
                      }}
                    >
                      {copy.dupContinue}
                    </button>
                  </div>
                  {dupCleared && <div style={{ flexBasis: "100%", color: "var(--up-ok)", fontWeight: 500 }}>{copy.dupCleared}</div>}
                  {dupJoinSent && <div style={{ flexBasis: "100%", color: "var(--up-acc)", fontWeight: 500 }}>{copy.dupJoinSent}</div>}
                </div>
              )}

              <div className="up-pub-row">
                <div className={`up-fl${errors.accepted ? " is-err" : ""}`}>
                  <label className="up-chk-line">
                    <input
                      type="checkbox"
                      checked={form.accepted}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, accepted: e.target.checked }));
                        clearError("accepted");
                      }}
                    />
                    <span>{copy.acceptedLabel}</span>
                  </label>
                  {errors.accepted && <p className="up-ferr">{errors.accepted}</p>}
                </div>
                <button type="button" className="up-pub-btn" onClick={handlePublish}>
                  {copy.publish}
                </button>
              </div>

              <details className="up-terms-link">
                <summary>{copy.termsToggle}</summary>
                <ol className="up-terms-ol">
                  {copy.termsClauses.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ol>
              </details>
            </section>
          </>
        )}

        <footer className="up-dev-foot" aria-label="Prototype tools">
          <span>{copy.proto}:</span>
          <button type="button" onClick={fillSample}>{copy.fillSample}</button>
          <button
            type="button"
            aria-pressed={simulateDup}
            onClick={() => {
              setSimulateDup((prev) => {
                const next = !prev;
                if (!next) {
                  setDupCleared(false);
                  setPossibleDuplicateOf("");
                  setDupJoinSent(false);
                }
                return next;
              });
            }}
          >
            {copy.simDup}
          </button>
          <button type="button" onClick={resetAll}>{copy.reset}</button>
        </footer>
      </div>

      {!submitted && (
        <div className="up-mob-pub">
          <button type="button" className="up-pub-btn" onClick={handlePublish}>
            {copy.publish}
          </button>
        </div>
      )}

      {pvOpen && (
        <div
          className="up-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="up-pv-modal-h"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreview();
          }}
        >
          <div className="up-modal__box">
            <div className="up-modal__top">
              <b id="up-pv-modal-h">{copy.fullPreviewTitle}</b>
              <button
                ref={pvCloseBtnRef}
                type="button"
                className="up-ibtn"
                aria-label={copy.closePreview}
                onClick={closePreview}
              >
                <CloseIcon />
              </button>
            </div>
            <div>
              <div className="up-pv-wt">
                <h3>{form.title.trim() || copy.phTitle}</h3>
                <span className="up-ticket" style={{ position: "static" }} data-genre={activeRoom}>
                  {genreLabel(activeRoom)}
                </span>
              </div>
              <p style={{ margin: "6px 0 0", color: "var(--t2)" }}>
                {form.shortDescription.trim() || copy.phTagline}
              </p>
              <div className="up-pv-stage">
                {!activeSlide ? (
                  <span style={{ color: "var(--t3)", fontSize: 13 }}>{copy.dropCover}</span>
                ) : activeSlide.kind === "video" && !activeSlide.synthetic ? (
                  <video src={activeSlide.url} controls muted playsInline />
                ) : (
                  <img src={activeSlide.poster || activeSlide.url} alt="" />
                )}
              </div>
              {slides.length > 1 && (
                <div className="up-pv-thumbs">
                  {slides.map((s, i) => (
                    <button
                      key={`${s.url}-${i}`}
                      type="button"
                      aria-current={i === safeSlide ? "true" : undefined}
                      aria-label={`Slide ${i + 1}`}
                      onClick={() => setPvSlide(i)}
                    >
                      {s.kind === "image" || s.poster ? <img src={s.poster || s.url} alt="" /> : <span>VID</span>}
                    </button>
                  ))}
                </div>
              )}
              <div className="up-pv-grid">
                <div>
                  <p style={{ margin: 0, whiteSpace: "pre-wrap", color: "var(--t2)" }}>
                    {form.description.trim() || copy.phStory}
                  </p>
                  {form.tools.length > 0 && (
                    <div className="up-rchips" style={{ marginTop: 14 }}>
                      {form.tools.map((x, i) => (
                        <span key={`${x}-${i}`} className="up-stat-chip">{x}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
                  {validLinks.length > 0 && (
                    <div style={{ display: "grid", gap: 6 }}>
                      {validLinks.map((lk, i) => (
                        <div
                          key={`${lk.url}-${i}`}
                          className="up-pill-btn"
                          style={{
                            justifyContent: "space-between",
                            ...(i === 0 ? { background: "var(--up-acc)", color: "var(--up-on-acc)" } : {}),
                          }}
                        >
                          <span>{linkTypeLabel(lk.type)}</span>
                          <span style={{ fontFamily: "var(--mono)", fontSize: 11, opacity: 0.8 }}>
                            {safeHostname(lk.url.trim())}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {sourceLabel && (
                    <div style={{ fontSize: 13 }}>
                      <b>{sourceLabel}</b>
                      {form.school.trim() && (
                        <div style={{ color: "var(--t3)" }}>
                          {form.school.trim()}
                          {form.province.trim() ? ` · ${form.province.trim()}` : ""}
                        </div>
                      )}
                    </div>
                  )}
                  <div style={{ display: "grid", gap: 8 }}>
                    {teamAll.map((m) => (
                      <div key={m.id} className="up-team-who">
                        <span className="up-face" style={{ width: 28, height: 28, fontSize: 12, background: `hsl(${m.hue} 45% 34%)` }} aria-hidden="true">
                          {m.name[0]}
                        </span>
                        <div>
                          <b style={{ fontSize: 13 }}>{m.name}</b>{" "}
                          {form.leader === m.id && <span className="up-badge up-badge--lead">{copy.leaderBadge}</span>}{" "}
                          {m.pending && <span className="up-badge up-badge--pend">{copy.pendingBadge}</span>}
                          {m.roles.length > 0 && <div style={{ fontSize: 12, color: "var(--t3)" }}>{m.roles.join(", ")}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
