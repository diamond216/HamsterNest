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
  <svg className="up-disc__chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const EyeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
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

const CheckIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const CloseIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export default function Upload() {
  const { lang } = useNest();
  const copy = UPLOAD_I18N[lang];

  const [step, setStep] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);
  const [pvMode, setPvMode] = useState<"page" | "card">("page");
  const [pvSlide, setPvSlide] = useState(0);
  const [mobPreviewOpen, setMobPreviewOpen] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [submissionKey, setSubmissionKey] = useState("");
  const [projectId, setProjectId] = useState("");

  const [simulateDup, setSimulateDup] = useState(false);
  const [dupCleared, setDupCleared] = useState(false);
  const [dupJoinSent, setDupJoinSent] = useState(false);
  const [possibleDuplicateOf, setPossibleDuplicateOf] = useState("");

  const [autoSubtitle, setAutoSubtitle] = useState(false);
  const [openSchool, setOpenSchool] = useState(false);
  const [openMore, setOpenMore] = useState(false);
  const [openTeamMore, setOpenTeamMore] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<UploadForm>(() => createEmptyUploadForm());

  const [toolInput, setToolInput] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [memberOpen, setMemberOpen] = useState(false);
  const [customRoleDrafts, setCustomRoleDrafts] = useState<Record<string, string>>({});

  const [dragOver, setDragOver] = useState<"cover" | "video" | "gallery" | null>(null);
  const [copiedKey, setCopiedKey] = useState<"url" | "key" | null>(null);

  const objectUrlsRef = useRef<Set<string>>(new Set());
  const stepPanelRef = useRef<HTMLDivElement>(null);
  const mobPvBtnRef = useRef<HTMLButtonElement>(null);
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
    if (!mobPreviewOpen) return;
    pvCloseBtnRef.current?.focus();
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setMobPreviewOpen(false);
        mobPvBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobPreviewOpen]);

  const closeMobPreview = () => {
    setMobPreviewOpen(false);
    mobPvBtnRef.current?.focus();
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

  const validateStep = useCallback(
    (stepIdx: number, f: UploadForm): { errs: Record<string, string>; openSchool?: boolean; openMore?: boolean } => {
      const errs: Record<string, string> = {};
      let needSchool = false;
      let needMore = false;

      if (stepIdx === 0) {
        if (!f.leaderCheck) errs.leaderCheck = copy.errLeader;
        if (f.ageGroup === "under20" && !f.guardianOk) errs.guardianOk = copy.errGuardian;
      } else if (stepIdx === 1) {
        if (!f.title.trim()) errs.title = copy.errRequired;
        else if (f.title.length > 120) errs.title = copy.errTitleLen;
        if (!f.genre) errs.genre = copy.errRequired;
        if (f.genre === "other" && !f.genreOther.trim()) errs.genreOther = copy.errRequired;
        if (!f.category) errs.category = copy.errRequired;
        if (f.category === "other" && !f.subtitle.trim()) errs.subtitle = copy.errRequired;
        if (!f.school.trim()) errs.school = copy.errRequired;
        if (!f.province.trim()) errs.province = copy.errRequired;
        else if (!PROVINCES.includes(f.province.trim())) errs.province = copy.errProvince;
        if (!f.shortDescription.trim()) errs.shortDescription = copy.errRequired;
        else if (f.shortDescription.length > 150) errs.shortDescription = copy.errShortLen;
        if (f.description.length > 600) errs.description = copy.errDescLen;
        f.links.forEach((lk, i) => {
          if (lk.url.trim()) {
            const msg = validateUploadUrl(lk.url.trim(), lk.type, copy);
            if (msg) errs[`link_${i}`] = msg;
          }
        });
        if (f.periodFrom && f.periodTo && f.periodFrom > f.periodTo) errs.period = copy.errPeriod;
        if (errs.school || errs.province) needSchool = true;
        if (errs.description || errs.period || Object.keys(errs).some((k) => k.startsWith("link_"))) needMore = true;
      } else if (stepIdx === 2) {
        if (!f.cover) errs.cover = copy.errCoverReq;
        if (!f.video) errs.video = copy.errVideoReq;
      } else if (stepIdx === 4) {
        if (!f.accepted) errs.accepted = copy.errAccepted;
      }

      return { errs, openSchool: needSchool, openMore: needMore };
    },
    [copy],
  );

  const resetAll = useCallback(() => {
    revokeAllUrls();
    setForm(createEmptyUploadForm());
    setStep(0);
    setMaxVisited(0);
    setSubmitted(false);
    setSubmissionKey("");
    setProjectId("");
    setDupCleared(false);
    setDupJoinSent(false);
    setPossibleDuplicateOf("");
    setAutoSubtitle(false);
    setOpenSchool(false);
    setOpenMore(false);
    setOpenTeamMore(false);
    setErrors({});
    setToolInput("");
    setMemberQuery("");
    setMemberOpen(false);
    setCustomRoleDrafts({});
    setPvSlide(0);
  }, [revokeAllUrls]);

  const fillSampleData = useCallback(async () => {
    revokeAllUrls();
    const [coverBlob, g1, g2] = await Promise.all([
      makeCanvasBlob("Orbital Noodle Express", "#1E2A2B", "#14120F", "#5BB3A8"),
      makeCanvasBlob("Kitchen HUD", "#261E31", "#161419", "#B896CA"),
      makeCanvasBlob("Zero-G Map", "#1B2E24", "#121714", "#8EC7A4"),
    ]);
    const vBlob = new Blob([new Uint8Array(1024 * 64)], { type: "video/mp4" });
    const coverUrl = coverBlob ? trackUrl(URL.createObjectURL(coverBlob)) : "";
    const posterUrl = coverBlob ? trackUrl(URL.createObjectURL(coverBlob)) : "";
    const vUrl = trackUrl(URL.createObjectURL(vBlob));

    const images: UploadMediaFile[] = [];
    if (g1) images.push({ name: "hud.png", size: g1.size, type: "image/png", url: trackUrl(URL.createObjectURL(g1)) });
    if (g2) images.push({ name: "map.png", size: g2.size, type: "image/png", url: trackUrl(URL.createObjectURL(g2)) });

    setForm({
      consent: true,
      leaderCheck: true,
      ageGroup: "under20",
      guardianOk: true,
      title: "Orbital Noodle Express",
      genre: "game",
      genreOther: "",
      category: "game_jam",
      subtitle: "Hamster Game Jam 2026",
      school: "Triam Udom Suksa School",
      province: "กรุงเทพมหานคร",
      shortDescription: "Cook and sling hot ramen across zero-gravity space stations.",
      description: "Built in 48 hours for Hamster Game Jam 2026. Balance thruster momentum, broth heat, and docking timers across 12 orbital kitchens.",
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
      accepted: true,
    });
    setMaxVisited(4);
    setSubmitted(false);
    setAutoSubtitle(false);
    setErrors({});
    setPvSlide(0);
  }, [revokeAllUrls, trackUrl]);

  const toggleDupSim = () => {
    setSimulateDup((prev) => {
      const next = !prev;
      if (!next) {
        setDupCleared(false);
        setPossibleDuplicateOf("");
        setDupJoinSent(false);
      }
      return next;
    });
  };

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

  const handleNext = () => {
    const res = validateStep(step, form);
    setErrors(res.errs);
    if (res.openSchool) setOpenSchool(true);
    if (res.openMore) setOpenMore(true);

    if (Object.keys(res.errs).length) {
      window.setTimeout(() => {
        stepPanelRef.current?.querySelector<HTMLElement>(".up-fl.is-err input, .up-fl.is-err select, .up-fl.is-err textarea")?.focus();
      }, 0);
      return;
    }

    if (step < 4) {
      const nextStep = step + 1;
      setStep(nextStep);
      setMaxVisited((m) => Math.max(m, nextStep));
      setErrors({});
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    for (const s of [0, 1, 2]) {
      const prev = validateStep(s, form);
      if (Object.keys(prev.errs).length) {
        setStep(s);
        setErrors(prev.errs);
        if (prev.openSchool) setOpenSchool(true);
        if (prev.openMore) setOpenMore(true);
        return;
      }
    }
    const key = makeUuid();
    setSubmissionKey(key);
    setProjectId(`prj_${key.slice(0, 8)}`);
    setSubmitted(true);
  };

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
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

  const addToolsFromRaw = (raw: string) => {
    const parts = raw.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    setForm((f) => {
      const next = [...f.tools];
      let hitMax = false;
      for (const p of parts) {
        const clean = p.slice(0, 60);
        if (next.length >= MAX_TOOLS) {
          hitMax = true;
          break;
        }
        if (!next.some((x) => x.toLowerCase() === clean.toLowerCase())) next.push(clean);
      }
      if (hitMax) setErrors((prev) => ({ ...prev, tools: copy.errToolsMax }));
      else clearError("tools");
      return { ...f, tools: next };
    });
    setToolInput("");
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

  const handleCopy = (kind: "url" | "key", text: string) => {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).catch(() => {});
    setCopiedKey(kind);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1200);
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

  const catMeta = getCategoryMeta(form.category);
  const isAuto = isAutoCategory(form.category);
  const showSub = !!form.category && !isAuto;
  const schoolDone = !!(form.school.trim() && form.province.trim() && PROVINCES.includes(form.province.trim()));
  const moreCount = [
    form.description.trim(),
    form.tools.length,
    form.links.some((l) => l.url.trim()),
    form.periodFrom || form.periodTo,
  ].filter(Boolean).length;
  const totalMedia = (form.cover ? 1 : 0) + (form.video ? 1 : 0) + form.images.length;
  const emptyGallerySlots = Math.max(0, MAX_GALLERY - form.images.length);
  const myName = lang === "th" ? CURRENT_USER.nameTh : CURRENT_USER.name;

  const slides = useMemo(() => {
    const list: { kind: "video" | "image"; url: string; poster?: string; synthetic?: boolean }[] = [];
    if (form.video) list.push({ kind: "video", url: form.video.url, poster: form.video.poster, synthetic: form.video.synthetic });
    if (form.cover) list.push({ kind: "image", url: form.cover.url });
    form.images.forEach((im) => list.push({ kind: "image", url: im.url }));
    return list;
  }, [form.cover, form.images, form.video]);

  const safeSlideIdx = pvSlide >= slides.length ? 0 : pvSlide;
  const activeSlide = slides[safeSlideIdx];
  const validLinks = form.links.filter((l) => l.url.trim() && !validateUploadUrl(l.url.trim(), l.type, copy));
  const sourceLabel =
    isAuto && catMeta?.autoSubtitle
      ? catMeta.autoSubtitle
      : form.subtitle.trim() || (catMeta ? (lang === "th" ? catMeta.th : catMeta.en) : "");
  const pvTitle = form.title.trim() || copy.pvUntitled;
  const pvTagline = form.shortDescription.trim() || copy.pvNoTagline;
  const pvGenreLabel = genreLabel(form.genre) || copy.genrePlaceholder;
  const pvGenreKey = form.genre || "idea";
  const teamAll = [
    { id: "me", name: myName, hue: CURRENT_USER.hue, roles: form.myRoles, pending: false },
    ...form.members.map((m) => ({ id: m.memberId, name: m.name, hue: m.hue, roles: m.roles, pending: m.pending })),
  ];

  const renderVisCard = () => (
    <div className="up-vis-card">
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
      <p className="up-vis-foot">{copy.visFoot}</p>
    </div>
  );

  const renderRoles = (target: "me" | number, selected: string[]) => {
    const key = target === "me" ? "me" : `m:${target}`;
    const custom = selected.filter((r) => !PRESET_ROLES.some((p) => p.en === r || p.th === r));
    return (
      <div style={{ display: "grid", gap: 7 }}>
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
            className="up-in"
            type="text"
            maxLength={80}
            value={customRoleDrafts[key] || ""}
            placeholder={copy.phCustomRole}
            style={{ height: 30, fontSize: 12 }}
            onChange={(e) => setCustomRoleDrafts((prev) => ({ ...prev, [key]: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustomRole(target, key);
              }
            }}
          />
          <button type="button" className="up-btn up-btn--line up-btn--sm" style={{ height: 30 }} onClick={() => addCustomRole(target, key)}>
            {copy.add}
          </button>
        </div>
      </div>
    );
  };

  const renderFooter = (idx: number) => (
    <div className="up-fbar">
      {idx > 0 ? (
        <button
          type="button"
          className="up-btn up-btn--line"
          onClick={() => {
            setStep(Math.max(0, idx - 1));
            setErrors({});
          }}
        >
          {copy.back}
        </button>
      ) : (
        <span />
      )}
      <button type="button" className="up-btn up-btn--acc" onClick={handleNext}>
        {idx === 4 ? copy.submit : copy.next}
      </button>
    </div>
  );

  return (
    <div className="up-page">
      <div className="up-head">
        <h1>{copy.pageTitle}</h1>
        <nav className="up-stepper" aria-label={copy.uploadSteps}>
          {copy.steps.map((label, i) => {
            const isCur = !submitted && step === i;
            const isDone = submitted || i < step;
            const dis = !submitted && i > maxVisited;
            return (
              <button
                key={label}
                type="button"
                className={`up-step-btn${isDone ? " is-done" : ""}`}
                aria-current={isCur ? "step" : undefined}
                disabled={dis}
                onClick={() => {
                  if (i <= maxVisited) {
                    setSubmitted(false);
                    setStep(i);
                    setErrors({});
                  }
                }}
              >
                <span className="up-step-num" aria-hidden="true">
                  {isDone ? <CheckIcon /> : i + 1}
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="up-tools">
        <div className="up-proto" role="group" aria-label={copy.protoTools}>
          <button type="button" className="up-btn up-btn--line up-btn--sm" onClick={fillSampleData}>
            {copy.fillSample}
          </button>
          <button
            type="button"
            className={`up-btn up-btn--line up-btn--sm${simulateDup ? " up-btn--active" : ""}`}
            aria-pressed={simulateDup}
            onClick={toggleDupSim}
          >
            {copy.dupSimBtn}
          </button>
          <button type="button" className="up-btn up-btn--ghost up-btn--sm" onClick={resetAll}>
            {copy.reset}
          </button>
        </div>
        <button
          ref={mobPvBtnRef}
          type="button"
          className="up-btn up-btn--line up-btn--sm up-mob-pv-btn"
          aria-expanded={mobPreviewOpen}
          aria-controls="up-pv-col"
          onClick={() => (mobPreviewOpen ? closeMobPreview() : setMobPreviewOpen(true))}
        >
          {copy.previewBtn}
        </button>
      </div>

      <div className="up-work">
        <section className="up-wiz" aria-live="polite">
          <div className="up-panel" ref={stepPanelRef}>
            {submitted ? (
              <div className="up-fgrid">
                <div className="up-ok-bar">
                  <b>{copy.doneTitle}</b>
                  {form.members.length > 0 && (
                    <span className="up-badge up-badge--pend">{copy.pendingCount(form.members.length)}</span>
                  )}
                </div>
                <div className="up-uuid-row">
                  <span><b>{copy.lblShareUrl}</b></span>
                  <code>{`https://hamsterhub.co/nest/p/${projectId}`}</code>
                  <button
                    type="button"
                    className="up-btn up-btn--acc up-btn--sm"
                    onClick={() => handleCopy("url", `https://hamsterhub.co/nest/p/${projectId}`)}
                  >
                    {copiedKey === "url" ? copy.copied : copy.copy}
                  </button>
                </div>
                <details className="up-disc">
                  <summary>
                    <span>{copy.receiptToggle}</span>
                    <ChevIcon />
                  </summary>
                  <div className="up-disc__body">
                    <div className="up-uuid-row">
                      <span><b>{copy.lblSubKey}</b></span>
                      <code>{submissionKey}</code>
                      <button
                        type="button"
                        className="up-btn up-btn--line up-btn--sm"
                        onClick={() => handleCopy("key", submissionKey)}
                      >
                        {copiedKey === "key" ? copy.copied : copy.copy}
                      </button>
                    </div>
                    <pre className="up-payload-pre">{JSON.stringify(payload, null, 2)}</pre>
                  </div>
                </details>
                <div className="up-fbar" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className="up-btn up-btn--line"
                    onClick={() => {
                      setSubmitted(false);
                      setStep(4);
                    }}
                  >
                    {copy.backToReview}
                  </button>
                  <button type="button" className="up-btn up-btn--acc" onClick={resetAll}>
                    {copy.newSub}
                  </button>
                </div>
              </div>
            ) : step === 0 ? (
              <>
                <div className="up-panel-h"><h2>{copy.s1Title}</h2></div>
                <div className="up-fgrid">
                  <div className="up-chip-strip">
                    {copy.ruleChips.map((c) => (
                      <span key={c} className="up-rule-chip">{c}</span>
                    ))}
                  </div>

                  <div className={`up-fl${errors.leaderCheck ? " is-err" : ""}`}>
                    <label className={`up-chk${errors.leaderCheck ? " is-err" : ""}`}>
                      <input
                        type="checkbox"
                        checked={form.leaderCheck}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setForm((f) => ({
                            ...f,
                            leaderCheck: checked,
                            consent: checked && (f.ageGroup === "20+" || f.guardianOk),
                          }));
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

                  <div className="up-age-row">
                    <span>{copy.ageLabel}</span>
                    <div className="up-age-pills" role="group" aria-label={copy.ageLabel}>
                      <button
                        type="button"
                        aria-pressed={form.ageGroup === "20+"}
                        onClick={() => {
                          setForm((f) => ({ ...f, ageGroup: "20+", consent: f.leaderCheck }));
                          clearError("guardianOk");
                        }}
                      >
                        {copy.ageAdult}
                      </button>
                      <button
                        type="button"
                        aria-pressed={form.ageGroup === "under20"}
                        onClick={() => setForm((f) => ({ ...f, ageGroup: "under20", consent: f.leaderCheck && f.guardianOk }))}
                      >
                        {copy.ageMinor}
                      </button>
                    </div>
                  </div>

                  {form.ageGroup === "under20" && (
                    <div className={`up-fl${errors.guardianOk ? " is-err" : ""}`}>
                      <label className={`up-chk${errors.guardianOk ? " is-err" : ""}`}>
                        <input
                          type="checkbox"
                          checked={form.guardianOk}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setForm((f) => ({ ...f, guardianOk: checked, consent: f.leaderCheck && checked }));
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

                  {renderVisCard()}

                  <details className="up-disc">
                    <summary>
                      <span>{copy.termsToggle}</span>
                      <ChevIcon />
                    </summary>
                    <ol className="up-terms-ol">
                      {copy.termsClauses.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ol>
                  </details>
                </div>
                {renderFooter(0)}
              </>
            ) : step === 1 ? (
              <>
                <div className="up-panel-h"><h2>{copy.s2Title}</h2></div>
                <div className="up-fgrid">
                  <div className={`up-fl${errors.title ? " is-err" : ""}`}>
                    <div className="up-fl-h">
                      <label className="up-fl-l" htmlFor="up-title">{copy.lblTitle}<span className="up-req">*</span></label>
                      <span className="up-chip-m">{form.title.length}/120</span>
                    </div>
                    <input
                      className="up-in"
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

                  <div className="up-frow2">
                    <div className={`up-fl${errors.genre ? " is-err" : ""}`}>
                      <div className="up-fl-h">
                        <label className="up-fl-l" htmlFor="up-genre">{copy.lblGenre}<span className="up-req">*</span></label>
                      </div>
                      <select
                        className="up-sel"
                        id="up-genre"
                        value={form.genre}
                        onChange={(e) => {
                          const v = e.target.value;
                          setForm((f) => ({ ...f, genre: v, genreOther: v !== "other" ? "" : f.genreOther }));
                          clearError("genre");
                        }}
                      >
                        <option value="">{copy.phSelect}</option>
                        {GENRES.map((g) => (
                          <option key={g.id} value={g.id}>{lang === "th" ? g.th : g.en}</option>
                        ))}
                      </select>
                      {errors.genre && <p className="up-ferr">{errors.genre}</p>}
                    </div>

                    <div className={`up-fl${errors.category ? " is-err" : ""}`}>
                      <div className="up-fl-h">
                        <label className="up-fl-l" htmlFor="up-category">{copy.lblCategory}<span className="up-req">*</span></label>
                      </div>
                      <select
                        className="up-sel"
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
                  </div>

                  {form.genre === "other" && (
                    <div className={`up-fl${errors.genreOther ? " is-err" : ""}`}>
                      <div className="up-fl-h">
                        <label className="up-fl-l" htmlFor="up-genre-other">{copy.lblGenreOther}<span className="up-req">*</span></label>
                        <span className="up-chip-m">{form.genreOther.length}/80</span>
                      </div>
                      <input
                        className="up-in"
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

                  {showSub ? (
                    <div className={`up-fl${errors.subtitle ? " is-err" : ""}`}>
                      <div className="up-fl-h">
                        <label className="up-fl-l" htmlFor="up-subtitle">
                          {copy.lblSubtitle}
                          {form.category === "other" && <span className="up-req">*</span>}
                        </label>
                        <span className="up-chip-m">{form.subtitle.length}/80</span>
                      </div>
                      <input
                        className="up-in"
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
                    <div className="up-auto-row">
                      <b>{catMeta.autoSubtitle}</b>
                      <span className="up-chip-m up-chip-m--acc">{copy.autoChip}</span>
                    </div>
                  ) : null}

                  <div className={`up-fl${errors.shortDescription ? " is-err" : ""}`}>
                    <div className="up-fl-h">
                      <label className="up-fl-l" htmlFor="up-short">{copy.lblShortDesc}<span className="up-req">*</span></label>
                      <span className="up-chip-m">{form.shortDescription.length}/150</span>
                    </div>
                    <textarea
                      className="up-ta"
                      id="up-short"
                      rows={2}
                      maxLength={150}
                      value={form.shortDescription}
                      placeholder={copy.phShortDesc}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, shortDescription: e.target.value }));
                        clearError("shortDescription");
                      }}
                    />
                    {errors.shortDescription && <p className="up-ferr">{errors.shortDescription}</p>}
                  </div>

                  <details
                    className="up-disc"
                    open={openSchool}
                    onToggle={(e) => setOpenSchool(e.currentTarget.open)}
                  >
                    <summary>
                      <span>
                        {copy.discSchool}
                        <span className="up-jit-ic" title={copy.visPubLabel} aria-hidden="true"><EyeIcon /></span>
                      </span>
                      <span className="up-disc__r">
                        <span className={`up-chip-m ${schoolDone ? "up-chip-m--ok" : "up-chip-m--req"}`}>
                          {schoolDone ? form.province.trim() : copy.required}
                        </span>
                        <ChevIcon />
                      </span>
                    </summary>
                    <div className="up-disc__body">
                      <div className="up-frow2">
                        <div className={`up-fl${errors.school ? " is-err" : ""}`}>
                          <div className="up-fl-h">
                            <label className="up-fl-l" htmlFor="up-school">{copy.lblSchool}<span className="up-req">*</span></label>
                            <span className="up-chip-m">{form.school.length}/120</span>
                          </div>
                          <input
                            className="up-in"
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
                          <div className="up-fl-h">
                            <label className="up-fl-l" htmlFor="up-province">{copy.lblProvince}<span className="up-req">*</span></label>
                            <span className="up-chip-m">77</span>
                          </div>
                          <input
                            className="up-in"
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

                  <details
                    className="up-disc"
                    open={openMore}
                    onToggle={(e) => setOpenMore(e.currentTarget.open)}
                  >
                    <summary>
                      <span>{copy.discMore}</span>
                      <span className="up-disc__r">
                        <span className="up-chip-m">{moreCount ? `${moreCount}/4` : copy.optional}</span>
                        <ChevIcon />
                      </span>
                    </summary>
                    <div className="up-disc__body">
                      <div className={`up-fl${errors.description ? " is-err" : ""}`}>
                        <div className="up-fl-h">
                          <label className="up-fl-l" htmlFor="up-desc">{copy.lblDesc}</label>
                          <span style={{ display: "flex", gap: 5 }}>
                            <span className="up-chip-m">{copy.plainChip}</span>
                            <span className="up-chip-m">{form.description.length}/600</span>
                          </span>
                        </div>
                        <textarea
                          className="up-ta up-ta--lg"
                          id="up-desc"
                          rows={3}
                          maxLength={600}
                          value={form.description}
                          placeholder={copy.phDesc}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, description: e.target.value }));
                            clearError("description");
                          }}
                        />
                        {errors.description && <p className="up-ferr">{errors.description}</p>}
                      </div>

                      <div className={`up-fl${errors.tools ? " is-err" : ""}`}>
                        <div className="up-fl-h">
                          <label className="up-fl-l" htmlFor="up-tools-in">{copy.lblTools}</label>
                          <span className="up-chip-m">{form.tools.length}/30</span>
                        </div>
                        <div className="up-tag-box">
                          {form.tools.map((tool, i) => (
                            <span key={`${tool}-${i}`} className="up-pill">
                              <span>{tool}</span>
                              <button
                                type="button"
                                aria-label={`${copy.remove} ${tool}`}
                                onClick={() => {
                                  setForm((f) => ({ ...f, tools: f.tools.filter((_, j) => j !== i) }));
                                  clearError("tools");
                                }}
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
                                clearError("tools");
                              }
                            }}
                            onBlur={() => {
                              if (toolInput.trim()) addToolsFromRaw(toolInput);
                            }}
                          />
                        </div>
                        {errors.tools && <p className="up-ferr">{errors.tools}</p>}
                      </div>

                      <div className="up-fl">
                        <div className="up-fl-h">
                          <span className="up-fl-l">{copy.lblLinks}</span>
                          <span className="up-chip-m">{form.links.length}/5</span>
                        </div>
                        <div className="up-link-list">
                          {form.links.map((lk, i) => (
                            <div key={i} className="up-link-row">
                              <select
                                className="up-sel"
                                aria-label={`Link type ${i + 1}`}
                                value={lk.type}
                                onChange={(e) => handleLinkChange(i, { type: e.target.value })}
                              >
                                {LINK_TYPES.map((lt) => (
                                  <option key={lt.id} value={lt.id}>{lang === "th" ? lt.th : lt.en}</option>
                                ))}
                              </select>
                              <input
                                className="up-in"
                                type="url"
                                maxLength={2048}
                                value={lk.url}
                                placeholder={copy.phUrl}
                                aria-label={`Link URL ${i + 1}`}
                                onChange={(e) => handleLinkChange(i, { url: e.target.value })}
                              />
                              <button
                                type="button"
                                className="up-btn up-btn--line"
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
                        <div style={{ marginTop: 8 }}>
                          <button
                            type="button"
                            className="up-btn up-btn--line up-btn--sm"
                            disabled={form.links.length >= MAX_LINKS}
                            onClick={() => setForm((f) => ({ ...f, links: [...f.links, { type: "website", url: "" }] }))}
                          >
                            {copy.addLink}
                          </button>
                        </div>
                      </div>

                      <div className={`up-fl${errors.period ? " is-err" : ""}`}>
                        <div className="up-fl-h"><span className="up-fl-l">{copy.lblPeriod}</span></div>
                        <div className="up-frow2">
                          <input
                            className="up-in"
                            type="date"
                            aria-label={copy.lblFrom}
                            value={form.periodFrom}
                            onChange={(e) => {
                              setForm((f) => ({ ...f, periodFrom: e.target.value }));
                              clearError("period");
                            }}
                          />
                          <input
                            className="up-in"
                            type="date"
                            aria-label={copy.lblTo}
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
                </div>
                {renderFooter(1)}
              </>
            ) : step === 2 ? (
              <>
                <div className="up-panel-h">
                  <h2>{copy.s3Title}</h2>
                  <span className="up-chip-m">{totalMedia}/7</span>
                </div>
                <div className="up-fgrid">
                  <div className="up-dropboard">
                    <div className={`up-slot-card up-fl${errors.cover ? " is-err" : ""}`}>
                      <div className="up-fl-h">
                        <span className="up-fl-l">{copy.lblCover}<span className="up-req">*</span></span>
                        <span className="up-chip-m">2 MB</span>
                      </div>
                      {form.cover ? (
                        <div className="up-tile-filled">
                          <div className="up-tile-filled__media">
                            <img src={form.cover.url} alt="Cover" />
                          </div>
                          <div className="up-tile-filled__bar">
                            <span className="up-tile-filled__meta">{form.cover.name} · {fmtBytes(form.cover.size)}</span>
                            <button
                              type="button"
                              className="up-btn up-btn--ghost up-btn--sm"
                              onClick={() => {
                                if (form.cover) revokeUrl(form.cover.url);
                                setForm((f) => ({ ...f, cover: null }));
                              }}
                            >
                              {copy.remove}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label
                          className={`up-tile-drop${dragOver === "cover" ? " is-over" : ""}`}
                          onDragEnter={(e) => { e.preventDefault(); setDragOver("cover"); }}
                          onDragOver={(e) => { e.preventDefault(); setDragOver("cover"); }}
                          onDragLeave={(e) => { e.preventDefault(); setDragOver(null); }}
                          onDrop={(e) => { e.preventDefault(); setDragOver(null); handleCoverFiles(e.dataTransfer.files); }}
                        >
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                            onChange={(e) => { handleCoverFiles(e.target.files); e.target.value = ""; }}
                          />
                          <span className="up-tile-drop__t">
                            {copy.dropCoverPre}<b>{copy.dropBrowse}</b>
                          </span>
                          <span className="up-tile-chips">
                            <span className="up-chip-m">JPG/PNG/WebP/GIF</span>
                            <span className="up-chip-m">2 MB</span>
                          </span>
                        </label>
                      )}
                      {errors.cover && <p className="up-ferr">{errors.cover}</p>}
                    </div>

                    <div className={`up-slot-card up-fl${errors.video ? " is-err" : ""}`}>
                      <div className="up-fl-h">
                        <span className="up-fl-l">{copy.lblVideo}<span className="up-req">*</span></span>
                        <span className="up-chip-m">30 MB</span>
                      </div>
                      {form.video ? (
                        <div className="up-tile-filled">
                          <div className="up-tile-filled__media">
                            {form.video.synthetic && form.video.poster ? (
                              <img src={form.video.poster} alt="Video" />
                            ) : (
                              <video src={form.video.url} controls muted playsInline />
                            )}
                          </div>
                          <div className="up-tile-filled__bar">
                            <span className="up-tile-filled__meta">{form.video.name} · {fmtBytes(form.video.size)}</span>
                            <button
                              type="button"
                              className="up-btn up-btn--ghost up-btn--sm"
                              onClick={() => {
                                if (form.video) {
                                  revokeUrl(form.video.url);
                                  revokeUrl(form.video.poster);
                                }
                                setForm((f) => ({ ...f, video: null }));
                              }}
                            >
                              {copy.remove}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label
                          className={`up-tile-drop${dragOver === "video" ? " is-over" : ""}`}
                          onDragEnter={(e) => { e.preventDefault(); setDragOver("video"); }}
                          onDragOver={(e) => { e.preventDefault(); setDragOver("video"); }}
                          onDragLeave={(e) => { e.preventDefault(); setDragOver(null); }}
                          onDrop={(e) => { e.preventDefault(); setDragOver(null); handleVideoFiles(e.dataTransfer.files); }}
                        >
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska,video/x-m4v,.mp4,.webm,.mov,.m4v,.avi,.mkv"
                            onChange={(e) => { handleVideoFiles(e.target.files); e.target.value = ""; }}
                          />
                          <span className="up-tile-drop__t">
                            {copy.dropVideoPre}<b>{copy.dropBrowse}</b>
                          </span>
                          <span className="up-tile-chips">
                            <span className="up-chip-m">MP4/MOV/WebM/M4V/AVI/MKV</span>
                            <span className="up-chip-m">30 MB</span>
                          </span>
                        </label>
                      )}
                      {errors.video && <p className="up-ferr">{errors.video}</p>}
                    </div>
                  </div>

                  <div className={`up-fl${errors.images ? " is-err" : ""}`}>
                    <div className="up-strip-head">
                      <span className="up-fl-l">{copy.lblGallery}</span>
                      <span style={{ display: "flex", gap: 5 }}>
                        <span className="up-chip-m">2 MB</span>
                        <span className="up-chip-m">{form.images.length}/5</span>
                      </span>
                    </div>
                    <div className="up-strip">
                      {form.images.map((im, i) => (
                        <div key={`${im.url}-${i}`} className="up-strip-item">
                          <div className="up-strip-pic">
                            <img src={im.url} alt={`Gallery ${i + 1}`} />
                            <span className="up-strip-idx">0{i + 1}</span>
                          </div>
                          <div className="up-strip-acts">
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
                      {emptyGallerySlots > 0 && (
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
                          <span>{copy.addSlot}</span>
                        </label>
                      )}
                    </div>
                    {errors.images && <p className="up-ferr">{errors.images}</p>}
                  </div>
                </div>
                {renderFooter(2)}
              </>
            ) : step === 3 ? (
              <>
                <div className="up-panel-h">
                  <h2>
                    {copy.s4Title}
                    <span className="up-jit-ic" title={copy.visPubLabel} aria-hidden="true"><EyeIcon /></span>
                  </h2>
                  <span className="up-chip-m">{form.members.length + 1}/20</span>
                </div>
                <div className="up-fgrid">
                  <div className="up-m-card">
                    <div className="up-m-top">
                      <div className="up-m-who">
                        <span className="up-face" style={{ background: `hsl(${CURRENT_USER.hue} 45% 32%)` }} aria-hidden="true">S</span>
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

                  <div className={`up-fl${errors.members ? " is-err" : ""}`}>
                    <div className="up-fl-h">
                      <label className="up-fl-l" htmlFor="up-member-search">{copy.lblAddMembers}</label>
                      <span className="up-chip-m">{form.members.length}/19</span>
                    </div>
                    <div className="up-m-search">
                      <input
                        className="up-in"
                        id="up-member-search"
                        type="text"
                        maxLength={100}
                        autoComplete="off"
                        value={memberQuery}
                        disabled={form.members.length >= MAX_TEAMMATES}
                        placeholder={copy.phSearchMember}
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
                                    if (form.members.length >= MAX_TEAMMATES) {
                                      setErrors((prev) => ({ ...prev, members: copy.errTeamMax }));
                                      return;
                                    }
                                    setForm((f) => ({
                                      ...f,
                                      members: [...f.members, { memberId: u.memberId, name: u.name, nickname: u.nickname, username: u.username, hue: u.hue, roles: [], pending: true }],
                                    }));
                                    setMemberQuery("");
                                    setMemberOpen(false);
                                    clearError("members");
                                  }}
                                >
                                  <span className="up-face" style={{ width: 26, height: 26, fontSize: 11, background: `hsl(${u.hue} 45% 32%)` }} aria-hidden="true">
                                    {u.name[0]}
                                  </span>
                                  <span style={{ minWidth: 0, flex: 1 }}>
                                    <b>{u.name} ({u.nickname})</b>
                                    <small>@{u.username}</small>
                                  </span>
                                  {added && <span className="up-badge up-badge--pend">{copy.alreadyAdded}</span>}
                                </button>
                              );
                            })
                          ) : (
                            <div style={{ padding: 8, fontSize: 12, color: "var(--t3)" }}>{copy.noMatches}</div>
                          )}
                        </div>
                      )}
                    </div>
                    {errors.members && <p className="up-ferr">{errors.members}</p>}
                  </div>

                  {form.members.map((m, i) => (
                    <div key={m.memberId} className="up-m-card">
                      <div className="up-m-top">
                        <div className="up-m-who">
                          <span className="up-face" style={{ background: `hsl(${m.hue} 45% 32%)` }} aria-hidden="true">{m.name[0]}</span>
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
                            className="up-btn up-btn--ghost up-btn--sm"
                            aria-label={copy.remove}
                            onClick={() => {
                              setForm((f) => ({
                                ...f,
                                members: f.members.filter((_, j) => j !== i),
                                leader: f.leader === m.memberId ? "me" : f.leader,
                              }));
                              clearError("members");
                            }}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                      {renderRoles(i, m.roles)}
                    </div>
                  ))}

                  <details
                    className="up-disc"
                    open={openTeamMore}
                    onToggle={(e) => setOpenTeamMore(e.currentTarget.open)}
                  >
                    <summary>
                      <span>{copy.discTeamMore}</span>
                      <span className="up-disc__r">
                        <span className="up-chip-m">
                          {form.teamName.trim() || form.myContribution.trim() ? form.teamName.trim() || "1" : copy.optional}
                        </span>
                        <ChevIcon />
                      </span>
                    </summary>
                    <div className="up-disc__body">
                      <div className="up-fl">
                        <div className="up-fl-h">
                          <label className="up-fl-l" htmlFor="up-team-name">{copy.lblTeamName}</label>
                          <span className="up-chip-m">{form.teamName.length}/80</span>
                        </div>
                        <input
                          className="up-in"
                          id="up-team-name"
                          type="text"
                          maxLength={80}
                          value={form.teamName}
                          placeholder={copy.phTeamName}
                          onChange={(e) => setForm((f) => ({ ...f, teamName: e.target.value }))}
                        />
                      </div>
                      <div className="up-fl">
                        <div className="up-fl-h">
                          <label className="up-fl-l" htmlFor="up-contrib">{copy.lblContribution}</label>
                          <span className="up-chip-m">{form.myContribution.length}/500</span>
                        </div>
                        <textarea
                          className="up-ta"
                          id="up-contrib"
                          rows={2}
                          maxLength={500}
                          value={form.myContribution}
                          placeholder={copy.phContribution}
                          onChange={(e) => setForm((f) => ({ ...f, myContribution: e.target.value }))}
                        />
                      </div>
                    </div>
                  </details>
                </div>
                {renderFooter(3)}
              </>
            ) : (
              <>
                <div className="up-panel-h"><h2>{copy.s5Title}</h2></div>
                <div className="up-fgrid">
                  <div className="up-rev-list">
                    <div className="up-rev-row">
                      <div className="up-rev-h">
                        <b>{copy.revInfo}</b>
                        <button type="button" className="up-btn up-btn--ghost up-btn--sm" onClick={() => { setStep(1); setErrors({}); }}>
                          {copy.edit}
                        </button>
                      </div>
                      <div className="up-rev-meta">
                        <span>{form.title || copy.revNone}</span>
                        <span>{genreLabel(form.genre) || copy.revNone}</span>
                        <span>{isAuto && catMeta?.autoSubtitle ? catMeta.autoSubtitle : form.subtitle.trim() || copy.revNone}</span>
                        <span>{form.province || copy.revNone}</span>
                      </div>
                    </div>
                    <div className="up-rev-row">
                      <div className="up-rev-h">
                        <b>{copy.revFiles}</b>
                        <button type="button" className="up-btn up-btn--ghost up-btn--sm" onClick={() => { setStep(2); setErrors({}); }}>
                          {copy.edit}
                        </button>
                      </div>
                      <div className="up-rev-meta">
                        <span>{copy.lblCover}: {form.cover ? form.cover.name : copy.revNone}</span>
                        <span>{copy.lblVideo}: {form.video ? form.video.name : copy.revNone}</span>
                        <span>{copy.lblGallery}: {form.images.length}/5</span>
                      </div>
                    </div>
                    <div className="up-rev-row">
                      <div className="up-rev-h">
                        <b>{copy.revTeam}</b>
                        <button type="button" className="up-btn up-btn--ghost up-btn--sm" onClick={() => { setStep(3); setErrors({}); }}>
                          {copy.edit}
                        </button>
                      </div>
                      <div className="up-rev-meta">
                        <span>
                          {copy.setLeader}:{" "}
                          {form.leader === "me" ? myName : form.members.find((m) => m.memberId === form.leader)?.name || copy.revNone}
                        </span>
                        <span>+{form.members.length}</span>
                        {form.teamName.trim() && <span>{form.teamName.trim()}</span>}
                      </div>
                    </div>
                  </div>

                  {renderVisCard()}

                  {simulateDup && (
                    <div className="up-dup-bar">
                      <div>
                        <b>{copy.dupText}:</b> {form.title || "Orbital Noodle Express"} (2025)
                      </div>
                      <div className="up-dup-acts">
                        <button type="button" className="up-btn up-btn--line up-btn--sm" onClick={() => setDupJoinSent(true)}>
                          {copy.dupJoin}
                        </button>
                        <button type="button" className="up-btn up-btn--line up-btn--sm" onClick={() => setStep(1)}>
                          {copy.dupEditTitle}
                        </button>
                        <button
                          type="button"
                          className="up-btn up-btn--acc up-btn--sm"
                          onClick={() => {
                            setDupCleared(true);
                            setPossibleDuplicateOf("prj_8492");
                          }}
                        >
                          {copy.dupContinue}
                        </button>
                      </div>
                      {dupCleared && <div style={{ flexBasis: "100%", color: "var(--up-ok)", fontWeight: 500 }}>{copy.dupCleared}</div>}
                      {dupJoinSent && <div style={{ flexBasis: "100%", color: "var(--acc-text)", fontWeight: 500 }}>{copy.dupJoinSent}</div>}
                    </div>
                  )}

                  <div className={`up-fl${errors.accepted ? " is-err" : ""}`}>
                    <label className={`up-chk${errors.accepted ? " is-err" : ""}`}>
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
                </div>
                {renderFooter(4)}
              </>
            )}
          </div>
        </section>

        <aside
          className={`up-pv-col${mobPreviewOpen ? " is-open" : ""}`}
          id="up-pv-col"
          aria-label={copy.livePreview}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeMobPreview();
          }}
        >
          <div className="up-pv-shell">
            <div className="up-pv-top">
              <span className="up-pv-top__l">{copy.livePreview}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div className="up-pv-tabs" role="group" aria-label={copy.previewMode}>
                  <button type="button" aria-pressed={pvMode === "page"} onClick={() => setPvMode("page")}>
                    {copy.pvPage}
                  </button>
                  <button type="button" aria-pressed={pvMode === "card"} onClick={() => setPvMode("card")}>
                    {copy.pvCard}
                  </button>
                </div>
                <button
                  ref={pvCloseBtnRef}
                  type="button"
                  className="up-pv-close"
                  aria-label={copy.closePreview}
                  onClick={closeMobPreview}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
            <div className="up-pv-body">
              {pvMode === "card" ? (
                <div className="up-pc-prev">
                  <div className="up-pc-prev__pic">
                    {form.cover ? <img src={form.cover.url} alt="" /> : <span className="up-pv-empty">{copy.pvNoMedia}</span>}
                    {form.video && <span className="up-pc-prev__vtag">{copy.pvClip}</span>}
                  </div>
                  <div className="up-pc-prev__row">
                    <h3 className="up-pc-prev__title">{pvTitle}</h3>
                    <span className="up-tag" data-genre={pvGenreKey}>{pvGenreLabel}</span>
                  </div>
                  <p className="up-pc-prev__sub">
                    {form.teamName.trim() || myName}
                    {form.school.trim() ? ` · ${form.school.trim()}` : ""}
                  </p>
                  <p className="up-pc-prev__blurb">{pvTagline}</p>
                </div>
              ) : (
                <div>
                  <div className="up-pv-wt">
                    <h3>{pvTitle}</h3>
                    <span className="up-tag" data-genre={pvGenreKey}>{pvGenreLabel}</span>
                  </div>
                  <p className="up-pv-pitch">{pvTagline}</p>
                  <div className="up-pv-meta">
                    {form.school.trim() && <span>{form.school.trim()}</span>}
                    {form.province.trim() && <span>{form.province.trim()}</span>}
                    {(form.periodFrom || form.periodTo) && (
                      <span>{form.periodFrom || "..."} - {form.periodTo || "..."}</span>
                    )}
                  </div>
                  <div className="up-pv-stage">
                    {!activeSlide ? (
                      <span className="up-pv-empty">{copy.pvNoMedia}</span>
                    ) : activeSlide.kind === "video" && !activeSlide.synthetic ? (
                      <video src={activeSlide.url} controls muted playsInline />
                    ) : (
                      <img src={activeSlide.poster || activeSlide.url} alt="" />
                    )}
                    {slides.length > 0 && <span className="up-pv-cnt">{safeSlideIdx + 1}/{slides.length}</span>}
                  </div>
                  {slides.length > 1 && (
                    <div className="up-pv-thumbs">
                      {slides.map((s, i) => (
                        <button
                          key={`${s.url}-${i}`}
                          type="button"
                          aria-current={i === safeSlideIdx ? "true" : undefined}
                          aria-label={`Slide ${i + 1}`}
                          onClick={() => setPvSlide(i)}
                        >
                          {s.kind === "image" || s.poster ? <img src={s.poster || s.url} alt="" /> : <span>VID</span>}
                        </button>
                      ))}
                    </div>
                  )}
                  {form.description.trim() && (
                    <div className="up-pv-sec">
                      <h4>{copy.pvDescTitle}</h4>
                      <p className="up-pv-desc">{form.description.trim()}</p>
                    </div>
                  )}
                  {form.tools.length > 0 && (
                    <div className="up-pv-sec">
                      <h4>{copy.pvToolsTitle}</h4>
                      <div className="up-pv-tools">
                        {form.tools.map((x, i) => (
                          <span key={`${x}-${i}`} className="up-pv-tool">{x}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {validLinks.length > 0 && (
                    <div className="up-pv-sec">
                      <h4>{copy.pvLinksTitle}</h4>
                      <div className="up-pv-links">
                        {validLinks.map((lk, i) => (
                          <div key={`${lk.url}-${i}`} className={`up-pv-link${i === 0 ? " up-pv-link--pri" : ""}`}>
                            <span>{linkTypeLabel(lk.type)}</span>
                            <small>{safeHostname(lk.url.trim())}</small>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {sourceLabel && (
                    <div className="up-pv-sec">
                      <h4>{copy.pvSourceTitle}</h4>
                      <div className="up-pv-src">
                        <b>{sourceLabel}</b>
                        {catMeta && sourceLabel !== (lang === "th" ? catMeta.th : catMeta.en) && (
                          <span>{lang === "th" ? catMeta.th : catMeta.en}</span>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="up-pv-sec">
                    <h4>{copy.pvTeamTitle}{form.teamName.trim() ? ` · ${form.teamName.trim()}` : ""}</h4>
                    <div className="up-pv-team">
                      {teamAll.map((m) => (
                        <div key={m.id} className="up-pv-tm">
                          <span className="up-face" style={{ background: `hsl(${m.hue} 45% 32%)` }} aria-hidden="true">
                            {m.name[0]}
                          </span>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="up-pv-tm__row">
                              <span>{m.name}</span>
                              {form.leader === m.id && <span className="up-badge up-badge--lead">{copy.leaderBadge}</span>}
                              {m.pending && <span className="up-badge up-badge--pend">{copy.pendingBadge}</span>}
                            </div>
                            {m.roles.length > 0 && <div className="up-pv-tm__role">{m.roles.join(", ")}</div>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
