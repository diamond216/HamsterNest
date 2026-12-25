"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNest } from "@/lib/nest";
import UploadPublished from "@/components/pages/UploadPublished";
import SelectDropdown from "@/components/SelectDropdown";
import { CategoryIcon } from "@/components/CategoryIcon";
import DescriptionFormatGuide from "@/components/DescriptionFormatGuide";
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
  makeProjectSlug,
  makePublishedIso,
  makeUuid,
  safeHostname,
  validateImageFile,
  validateUploadUrl,
  validateVideoFile,
  type UploadForm,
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
  const [activeSlot, setActiveSlot] = useState<"cover" | "video" | number>("cover");
  const [capFocus, setCapFocus] = useState<"title" | "tag" | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const [pvOpen, setPvOpen] = useState(false);
  const [pvSlide, setPvSlide] = useState(0);
  const [ticketPop, setTicketPop] = useState(0);

  const [submitted, setSubmitted] = useState(false);
  const [published, setPublished] = useState<{ key: string; slug: string; iso: string } | null>(null);

  const [autoSubtitle, setAutoSubtitle] = useState(false);
  const [orgOpen, setOrgOpen] = useState(false);
  const [orgIdx, setOrgIdx] = useState(0);
  const [openSchool, setOpenSchool] = useState(false);
  const [openExtras, setOpenExtras] = useState(false);
  const [openTeam, setOpenTeam] = useState(false);

  const [teamLayoutMode, setTeamLayoutMode] = useState<"rows" | "grid">("rows");
  const [teamLayoutManual, setTeamLayoutManual] = useState(false);
  const [editingTeamName, setEditingTeamName] = useState(false);
  const [teamSearchOpen, setTeamSearchOpen] = useState(false);
  const [customRoleFor, setCustomRoleFor] = useState("");
  const [openGridCard, setOpenGridCard] = useState("");
  const [contribOpen, setContribOpen] = useState(false);
  const [copiedInviteId, setCopiedInviteId] = useState("");
  const [tmToastKey, setTmToastKey] = useState<{ kind: "invite"; name: string } | null>(null);
  const [tmToastOn, setTmToastOn] = useState(false);
  const tmToastTimerRef = useRef<number>(0);
  const tmInviteTimerRef = useRef<number>(0);
  const teamNameInputRef = useRef<HTMLInputElement>(null);
  const memberSearchInputRef = useRef<HTMLInputElement>(null);
  const contribTaRef = useRef<HTMLTextAreaElement>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toolInput, setToolInput] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [memberOpen, setMemberOpen] = useState(false);
  const [customRoleDrafts, setCustomRoleDrafts] = useState<Record<string, string>>({});
  const [dragOver, setDragOver] = useState<"cover" | "video" | "gallery" | null>(null);

  const objectUrlsRef = useRef<Set<string>>(new Set());
  const studioRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const orgFieldRef = useRef<HTMLDivElement>(null);
  const orgTrigRef = useRef<HTMLButtonElement>(null);
  const pvOpenBtnRef = useRef<HTMLButtonElement>(null);
  const pvCloseBtnRef = useRef<HTMLButtonElement>(null);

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
      window.clearTimeout(tmToastTimerRef.current);
      window.clearTimeout(tmInviteTimerRef.current);
    };
  }, [revokeAllUrls]);

  useEffect(() => {
    if (!pvOpen && !termsOpen) return;
    if (pvOpen) pvCloseBtnRef.current?.focus();
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        if (termsOpen) {
          setTermsOpen(false);
        } else if (pvOpen) {
          setPvOpen(false);
          pvOpenBtnRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pvOpen, termsOpen]);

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
    setPublished(null);
    setAutoSubtitle(false);
    setOpenSchool(false);
    setOpenExtras(false);
    setOpenTeam(false);
    setTeamLayoutMode("rows");
    setTeamLayoutManual(false);
    setEditingTeamName(false);
    setTeamSearchOpen(false);
    setCustomRoleFor("");
    setOpenGridCard("");
    setContribOpen(false);
    setCopiedInviteId("");
    setTmToastOn(false);
    setErrors({});
    setToolInput("");
    setMemberQuery("");
    setMemberOpen(false);
    setCustomRoleDrafts({});
    setPvSlide(0);
  }, [revokeAllUrls]);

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
    setPublished({ key, slug: makeProjectSlug(form.title, key), iso: makePublishedIso() });
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const flatCategories = useMemo(() => CATEGORY_GROUPS.flatMap((g) => g.items), []);

  useEffect(() => {
    const onOtherOpen = (ev: Event) => {
      const ce = ev as CustomEvent<string>;
      if (ce.detail !== "origin") setOrgOpen(false);
    };
    window.addEventListener("hn:dropdown-open", onOtherOpen);
    return () => window.removeEventListener("hn:dropdown-open", onOtherOpen);
  }, []);

  useEffect(() => {
    if (!orgOpen) return;
    const onDown = (ev: Event) => {
      if (orgFieldRef.current && !orgFieldRef.current.contains(ev.target as Node)) {
        setOrgOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [orgOpen]);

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

  const handleAnyFiles = (files: FileList | null) => {
    if (!files?.length) return;
    let hasCover = !!form.cover;
    let galCount = form.images.length;
    for (const file of Array.from(files)) {
      const isVid = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v|avi|mkv)$/i.test(file.name);
      const isImg = file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(file.name);
      if (isVid) {
        const err = validateVideoFile(file, copy);
        if (err) {
          setErrors((prev) => ({ ...prev, video: err }));
          continue;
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
        setActiveSlot("video");
        setStageView("video");
      } else if (isImg) {
        const err = validateImageFile(file, copy);
        if (err) {
          setErrors((prev) => ({ ...prev, [!hasCover ? "cover" : "images"]: err }));
          continue;
        }
        if (!hasCover) {
          hasCover = true;
          clearError("cover");
          const url = trackUrl(URL.createObjectURL(file));
          setForm((f) => {
            if (f.cover) revokeUrl(f.cover.url);
            return { ...f, cover: { name: file.name, size: file.size, type: file.type, url } };
          });
          setActiveSlot("cover");
          setStageView("cover");
        } else if (galCount < MAX_GALLERY) {
          galCount += 1;
          clearError("images");
          const url = trackUrl(URL.createObjectURL(file));
          setForm((f) => ({
            ...f,
            images: [...f.images, { name: file.name, size: file.size, type: file.type, url }],
          }));
        } else {
          setErrors((prev) => ({ ...prev, images: copy.errGalMax }));
        }
      }
    }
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

  const roleDisplay = (r: string) => {
    const p = PRESET_ROLES.find((x) => x.en === r || x.th === r);
    return p ? (lang === "th" ? p.th : p.en) : r;
  };

  const handleTeamCopyInvite = (memberId: string, nick: string) => {
    const url = `https://hamsterhub.co/nest/upload/?invite=${encodeURIComponent(memberId)}`;
    try {
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).catch(() => {});
    } catch {
      // ignore clipboard errors
    }
    setCopiedInviteId(memberId);
    setTmToastKey({ kind: "invite", name: nick });
    setTmToastOn(true);
    window.clearTimeout(tmInviteTimerRef.current);
    tmInviteTimerRef.current = window.setTimeout(() => {
      setCopiedInviteId((cur) => (cur === memberId ? "" : cur));
    }, 1500);
    window.clearTimeout(tmToastTimerRef.current);
    tmToastTimerRef.current = window.setTimeout(() => setTmToastOn(false), 1800);
  };

  const renderRoles = (target: "me" | number, selected: string[]) => {
    const key = target === "me" ? "me" : `m:${target}`;
    const custom = selected.filter((r) => !PRESET_ROLES.some((p) => p.en === r || p.th === r));
    const showCustom = customRoleFor === key;
    return (
      <div className="up-rchips">
        {PRESET_ROLES.map((p) => {
          const lbl = lang === "th" ? p.th : p.en;
          const on = selected.includes(p.en) || selected.includes(p.th);
          return (
            <button key={p.id} type="button" className="up-rchip" aria-pressed={on} onClick={() => toggleRole(target, p.en)}>
              {lbl}
            </button>
          );
        })}
        {custom.map((r) => (
          <button key={r} type="button" className="up-rchip" aria-pressed={true} onClick={() => toggleRole(target, r)}>
            {r} ×
          </button>
        ))}
        {showCustom ? (
          <span className="up-tm-custom-role">
            <input
              type="text"
              maxLength={80}
              autoFocus
              value={customRoleDrafts[key] || ""}
              placeholder={copy.phCustomRole}
              onChange={(e) => setCustomRoleDrafts((prev) => ({ ...prev, [key]: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomRole(target, key);
                  setCustomRoleFor("");
                } else if (e.key === "Escape") {
                  setCustomRoleFor("");
                }
              }}
            />
            <button
              type="button"
              onClick={() => {
                addCustomRole(target, key);
                setCustomRoleFor("");
              }}
            >
              {copy.add}
            </button>
          </span>
        ) : (
          selected.length < MAX_ROLES && (
            <button type="button" className="up-rchip up-rchip--ghost" onClick={() => setCustomRoleFor(key)}>
              {copy.tmAddRole}
            </button>
          )
        )}
      </div>
    );
  };

  const teamTotal = 1 + form.members.length;
  const effectiveTeamLayout = teamLayoutManual ? teamLayoutMode : (teamTotal >= 5 ? "grid" : "rows");
  const showTeamNameInput = editingTeamName || form.teamName.trim().length > 0;
  const teamRoster = [
    {
      id: "me",
      target: "me" as const,
      memberIdx: -1,
      name: myName,
      nick: "Sakana",
      hue: CURRENT_USER.hue,
      roles: form.myRoles,
      pending: false,
      isMe: true,
    },
    ...form.members.map((m, i) => ({
      id: m.memberId,
      target: i as number,
      memberIdx: i,
      name: m.name,
      nick: m.nickname || m.name,
      hue: m.hue,
      roles: m.roles,
      pending: m.pending,
      isMe: false,
    })),
  ];
  const tmToastMsg = tmToastKey ? copy.toastInvite(tmToastKey.name) : "";

  return (
    <div className="up-page" data-room={activeRoom}>
      <div className="up-wash" aria-hidden="true" />

      <div className={`up-studio${submitted && published ? " up-studio--pub" : ""}`} ref={studioRef}>
        {submitted && published ? (
          <UploadPublished
            form={form}
            slug={published.slug}
            submissionKey={published.key}
            publishedAt={published.iso}
            onEdit={() => {
              setSubmitted(false);
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
            onPostAnother={() => {
              resetAll();
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
          />
        ) : (
          <>
            <div className="up-room-bar">
              <h1>{copy.heading}</h1>
              <div className="up-room-actions">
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
              <div
                className="up-media-col"
                onPaste={(e) => {
                  const files = e.clipboardData?.files;
                  if (files?.length) {
                    e.preventDefault();
                    handleAnyFiles(files);
                  }
                }}
              >
                {(() => {
                  const isFrameSlot = typeof activeSlot === "number" && !!form.images[activeSlot];
                  const isVideoSlot = activeSlot === "video" && !!form.video;
                  const isCoverSlot = activeSlot === "cover" && !!form.cover;
                  const stageFilled = isFrameSlot || isVideoSlot || isCoverSlot || !!form.cover || !!form.video;
                  const currentMedia = isFrameSlot
                    ? form.images[activeSlot as number]
                    : isVideoSlot
                      ? form.video
                      : form.cover || form.video;
                  const showingVideo = (isVideoSlot || (!isCoverSlot && !isFrameSlot && !form.cover && !!form.video));

                  return (
                    <div className={`up-fl${errors.cover || errors.video ? " is-err" : ""}`}>
                      <div
                        className={`up-card-stage up-unified-stage${!stageFilled ? " is-empty" : ""}${dragOver === "cover" ? " is-over" : ""}`}
                        onDragEnter={(e) => { e.preventDefault(); setDragOver("cover"); }}
                        onDragOver={(e) => { e.preventDefault(); setDragOver("cover"); }}
                        onDragLeave={(e) => { e.preventDefault(); setDragOver(null); }}
                        onDrop={(e) => { e.preventDefault(); setDragOver(null); handleAnyFiles(e.dataTransfer.files); }}
                      >
                        <span className="up-crop up-crop--tl" aria-hidden="true" />
                        <span className="up-crop up-crop--tr" aria-hidden="true" />
                        <span className="up-crop up-crop--bl" aria-hidden="true" />
                        <span className="up-crop up-crop--br" aria-hidden="true" />
                        <span
                          key={ticketPop}
                          className={`up-ticket${ticketPop > 0 ? " is-pop" : ""}`}
                          data-genre={activeRoom}
                        >
                          {genreLabel(activeRoom)}
                        </span>

                        {showingVideo && form.video ? (
                          form.video.synthetic && form.video.poster ? (
                            <img src={form.video.poster} alt={form.video.name} />
                          ) : (
                            <video src={form.video.url} controls muted playsInline />
                          )
                        ) : currentMedia ? (
                          <img src={currentMedia.url} alt={currentMedia.name || "Project media"} />
                        ) : (
                          <div className="up-drop-empty">
                            <h2>{lang === "th" ? "วางภาพปก วิดีโอ และภาพแกลเลอรี" : "Drop your cover, video and frames"}</h2>
                            <label className="up-drop-pick">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                                <path d="M12 19V5M5 12l7-7 7 7" />
                              </svg>
                              <span>{lang === "th" ? "เลือกไฟล์" : "Choose files"}</span>
                              <input
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,.jpg,.jpeg,.png,.webp,.gif,.mp4,.mov,.webm"
                                onChange={(e) => { handleAnyFiles(e.target.files); e.target.value = ""; }}
                              />
                            </label>
                            <p className="up-drop-spec">
                              <span>{lang === "th" ? "JPG, PNG, WebP, GIF (สูงสุด 2 MB)" : "JPG, PNG, WebP, GIF (2 MB)"}</span>
                              <span>{lang === "th" ? "MP4, MOV, WebM (สูงสุด 30 MB)" : "MP4, MOV, WebM (30 MB)"}</span>
                            </p>
                            <span className="up-drop-kbd">{lang === "th" ? "หรือวางรูปจากคลิปบอร์ด" : "or paste an image"}</span>
                          </div>
                        )}

                        {stageFilled && currentMedia && (
                          <div className="up-stage-filebar">
                            <span className="up-stage-filebar__info">
                              <span className="up-stage-filebar__name">{currentMedia.name}</span>
                              <span className="up-stage-filebar__sz">{fmtBytes(currentMedia.size)}</span>
                            </span>
                            <div className="up-stage-filebar__btns">
                              {isFrameSlot ? (
                                <>
                                  <button
                                    type="button"
                                    className="is-main"
                                    onClick={() => {
                                      const idx = activeSlot as number;
                                      const picked = form.images[idx];
                                      if (!picked) return;
                                      setForm((f) => {
                                        const nextImgs = [...f.images];
                                        if (f.cover) nextImgs[idx] = f.cover;
                                        else nextImgs.splice(idx, 1);
                                        return { ...f, cover: picked, images: nextImgs };
                                      });
                                      setActiveSlot("cover");
                                      setStageView("cover");
                                    }}
                                  >
                                    {lang === "th" ? "ใช้เป็นภาพปก" : "Make cover"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const idx = activeSlot as number;
                                      revokeUrl(form.images[idx]?.url);
                                      setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== idx) }));
                                      setActiveSlot("cover");
                                    }}
                                  >
                                    {copy.remove}
                                  </button>
                                </>
                              ) : (
                                <>
                                  <label className="up-stage-filebar__lbl is-main">
                                    <span>{lang === "th" ? "เปลี่ยน" : "Replace"}</span>
                                    <input
                                      type="file"
                                      accept={showingVideo
                                        ? "video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska,video/x-m4v,.mp4,.webm,.mov,.m4v,.avi,.mkv"
                                        : "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"}
                                      onChange={(e) => {
                                        if (showingVideo) handleVideoFiles(e.target.files);
                                        else handleCoverFiles(e.target.files);
                                        e.target.value = "";
                                      }}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (showingVideo && form.video) {
                                        revokeUrl(form.video.url);
                                        revokeUrl(form.video.poster);
                                        setForm((f) => ({ ...f, video: null }));
                                        setActiveSlot("cover");
                                        setStageView("cover");
                                      } else if (form.cover) {
                                        revokeUrl(form.cover.url);
                                        setForm((f) => ({ ...f, cover: null }));
                                        setActiveSlot(form.video ? "video" : "cover");
                                      }
                                    }}
                                  >
                                    {copy.remove}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="up-tray">
                        <div className="up-tray-grp">
                          <span className="up-tray-lbl">{lang === "th" ? "จำเป็น" : "Needed"}</span>
                          <div className="up-tray-row">
                            <button
                              type="button"
                              className={`up-slot${activeSlot === "cover" ? " is-sel" : ""}${errors.cover ? " is-err" : ""}`}
                              onClick={() => {
                                if (form.cover) {
                                  setActiveSlot("cover");
                                  setStageView("cover");
                                } else {
                                  const inp = document.createElement("input");
                                  inp.type = "file";
                                  inp.accept = "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif";
                                  inp.onchange = () => handleCoverFiles(inp.files);
                                  inp.click();
                                }
                              }}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                handleCoverFiles(e.dataTransfer.files);
                              }}
                            >
                              {form.cover ? (
                                <>
                                  <img src={form.cover.url} alt="" />
                                  <span className="up-slot__tag">{lang === "th" ? "ปก" : "Cover"}</span>
                                </>
                              ) : (
                                <span>{lang === "th" ? "ปก" : "Cover"}<span className="up-req">*</span></span>
                              )}
                            </button>

                            <button
                              type="button"
                              className={`up-slot${activeSlot === "video" ? " is-sel" : ""}${errors.video ? " is-err" : ""}`}
                              onClick={() => {
                                if (form.video) {
                                  setActiveSlot("video");
                                  setStageView("video");
                                } else {
                                  const inp = document.createElement("input");
                                  inp.type = "file";
                                  inp.accept = "video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska,video/x-m4v,.mp4,.webm,.mov,.m4v,.avi,.mkv";
                                  inp.onchange = () => handleVideoFiles(inp.files);
                                  inp.click();
                                }
                              }}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                handleVideoFiles(e.dataTransfer.files);
                              }}
                            >
                              {form.video ? (
                                <>
                                  {form.video.poster && <img src={form.video.poster} alt="" />}
                                  <span className="up-slot__tag">{lang === "th" ? "วิดีโอ" : "Video"}</span>
                                </>
                              ) : (
                                <span>{lang === "th" ? "วิดีโอ" : "Video"}<span className="up-req">*</span></span>
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="up-tray-grp up-tray-grp--frames">
                          <span className="up-tray-lbl">
                            <span>{lang === "th" ? "แกลเลอรี" : "Gallery"}</span>
                            <span className="up-mono">{form.images.length}/{MAX_GALLERY}</span>
                          </span>
                          <div className="up-tray-row">
                            {form.images.map((im, i) => (
                              <button
                                key={`${im.url}-${i}`}
                                type="button"
                                className={`up-slot${activeSlot === i ? " is-sel" : ""}`}
                                aria-label={`Gallery frame ${i + 1}`}
                                onClick={() => {
                                  setActiveSlot(i);
                                  setStageView("cover");
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "ArrowLeft" && i > 0) {
                                    e.preventDefault();
                                    setForm((f) => {
                                      const next = [...f.images];
                                      [next[i - 1], next[i]] = [next[i], next[i - 1]];
                                      return { ...f, images: next };
                                    });
                                    setActiveSlot(i - 1);
                                  } else if (e.key === "ArrowRight" && i < form.images.length - 1) {
                                    e.preventDefault();
                                    setForm((f) => {
                                      const next = [...f.images];
                                      [next[i + 1], next[i]] = [next[i], next[i + 1]];
                                      return { ...f, images: next };
                                    });
                                    setActiveSlot(i + 1);
                                  } else if (e.key === "Delete" || e.key === "Backspace") {
                                    e.preventDefault();
                                    revokeUrl(im.url);
                                    setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }));
                                    setActiveSlot("cover");
                                  }
                                }}
                              >
                                <img src={im.url} alt="" />
                              </button>
                            ))}
                            {emptySlots > 0 && (
                              <label
                                className={`up-slot up-slot--add${dragOver === "gallery" ? " is-over" : ""}`}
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
                        </div>
                      </div>

                      {errors.cover && <p className="up-ferr">{errors.cover}</p>}
                      {errors.video && <p className="up-ferr">{errors.video}</p>}
                      {errors.images && <p className="up-ferr">{errors.images}</p>}
                    </div>
                  );
                })()}
              </div>

              <div className="up-copy-col">
                <div className={`up-caption${errors.title || errors.shortDescription ? " is-err" : ""}`}>
                  <div className={`up-ed-field up-fl${errors.title ? " is-err" : ""}`}>
                    <input
                      ref={titleRef}
                      className="up-ed-title up-ed-title--clean"
                      id="up-title"
                      type="text"
                      maxLength={120}
                      aria-label={copy.phTitle}
                      value={form.title}
                      placeholder={copy.phTitle}
                      onFocus={() => setCapFocus("title")}
                      onBlur={() => setCapFocus((cur) => (cur === "title" ? null : cur))}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, title: e.target.value }));
                        clearError("title");
                      }}
                    />
                  </div>

                  <div className={`up-ed-field up-fl${errors.shortDescription ? " is-err" : ""}`}>
                    <textarea
                      className="up-ed-tagline up-ed-tagline--clean"
                      id="up-short"
                      rows={2}
                      maxLength={150}
                      aria-label={copy.lblTagline}
                      value={form.shortDescription}
                      placeholder={copy.phTagline}
                      onFocus={() => setCapFocus("tag")}
                      onBlur={() => setCapFocus((cur) => (cur === "tag" ? null : cur))}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, shortDescription: e.target.value }));
                        clearError("shortDescription");
                      }}
                    />
                  </div>

                  <div className="up-cap-meta">
                    <div className="up-cap-dots">
                      <span className={errors.title ? "is-err" : form.title.trim() ? "is-ok" : ""}>
                        <i aria-hidden="true" />
                        <span>{lang === "th" ? "ชื่อ" : "Title"}</span>
                      </span>
                      <span className={errors.shortDescription ? "is-err" : form.shortDescription.trim() ? "is-ok" : ""}>
                        <i aria-hidden="true" />
                        <span>{copy.lblTagline}</span>
                      </span>
                    </div>
                    {(capFocus === "title" || form.title.length >= 102) && (
                      <span className={`up-mono up-cap-cnt${form.title.length >= 120 ? " is-max" : form.title.length >= 102 ? " is-near" : ""}`}>
                        {form.title.length}/120
                      </span>
                    )}
                    {capFocus !== "title" && (capFocus === "tag" || form.shortDescription.length >= 128) && (
                      <span className={`up-mono up-cap-cnt${form.shortDescription.length >= 150 ? " is-max" : form.shortDescription.length >= 128 ? " is-near" : ""}`}>
                        {form.shortDescription.length}/150
                      </span>
                    )}
                  </div>
                  {(errors.title || errors.shortDescription) && (
                    <p className="up-ferr">{errors.title || errors.shortDescription}</p>
                  )}
                </div>

                <div className="up-fl">
                  <div className="up-ed-meta">
                    <span id="up-genre-lbl">
                      {lang === "th" ? "หมวดหมู่" : "Category"}
                      <span className="up-req">*</span>
                    </span>
                  </div>
                  <SelectDropdown
                    ariaLabelledBy="up-genre-lbl"
                    value={form.genre}
                    placeholder={lang === "th" ? "หมวดหมู่" : "Category"}
                    groups={[
                      {
                        items: GENRES.map((g) => ({
                          id: g.id,
                          label: lang === "th" ? g.th : g.en,
                          icon: <CategoryIcon room={g.id} colored />,
                        })),
                      },
                    ]}
                    onChange={(val) => {
                      setForm((f) => ({ ...f, genre: val, genreOther: val !== "other" ? "" : f.genreOther }));
                      clearError("genre");
                      setTicketPop((n) => n + 1);
                    }}
                  />
                </div>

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

                <div className={`up-fl${errors.category ? " is-err" : ""}`}>
                  <div className="up-ed-meta">
                    <span id="up-category-lbl">{copy.lblOrigin}<span className="up-req">*</span></span>
                  </div>
                  <div
                    ref={orgFieldRef}
                    className="up-org-field"
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && orgOpen) {
                        e.preventDefault();
                        setOrgOpen(false);
                        orgTrigRef.current?.focus();
                        return;
                      }
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        if (!orgOpen) {
                          setOrgIdx(Math.max(0, flatCategories.findIndex((it) => it.id === form.category)));
                          setOrgOpen(true);
                          return;
                        }
                        const d = e.key === "ArrowDown" ? 1 : -1;
                        setOrgIdx((cur) => (cur + d + flatCategories.length) % flatCategories.length);
                        return;
                      }
                      if (e.key === "Enter" && orgOpen) {
                        e.preventDefault();
                        const chosen = flatCategories[orgIdx];
                        if (chosen) {
                          handleCategoryChange(chosen.id);
                          setOrgOpen(false);
                          orgTrigRef.current?.focus();
                        }
                      }
                    }}
                  >
                    <button
                      ref={orgTrigRef}
                      type="button"
                      id="up-category"
                      className={`up-org-trig${errors.category ? " is-err" : ""}`}
                      aria-haspopup="listbox"
                      aria-expanded={orgOpen}
                      aria-labelledby="up-category-lbl"
                      onClick={() => {
                        const nextOpen = !orgOpen;
                        if (nextOpen) {
                          window.dispatchEvent(new CustomEvent("hn:dropdown-open", { detail: "origin" }));
                          setOrgIdx(Math.max(0, flatCategories.findIndex((it) => it.id === form.category)));
                        }
                        setOrgOpen(nextOpen);
                      }}
                    >
                      <span className="up-org-trig__val">
                        {catMeta ? (
                          <>
                            <span className="up-org-trig__dot" aria-hidden="true" />
                            <span>{lang === "th" ? catMeta.th : catMeta.en}</span>
                            {isAuto && catMeta.autoSubtitle && (
                              <em className="up-org-trig__auto">{copy.autoChip}</em>
                            )}
                          </>
                        ) : (
                          <span className="up-org-trig__ph">{copy.phSelect}</span>
                        )}
                      </span>
                      <svg className="up-org-trig__chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>

                    {orgOpen && (
                      <div className="up-org-pop" role="listbox" aria-labelledby="up-category-lbl">
                        {CATEGORY_GROUPS.map((grp, gi) => {
                          const offset = CATEGORY_GROUPS.slice(0, gi).reduce((acc, g) => acc + g.items.length, 0);
                          return (
                            <div key={grp.labelEn} className={`up-org-grp${gi === 2 ? " up-org-grp--std" : ""}`}>
                              <div className="up-org-grp__t">{lang === "th" ? grp.labelTh : grp.labelEn}</div>
                              <div className="up-org-grp__items">
                                {grp.items.map((it, ii) => {
                                  const flatIndex = offset + ii;
                                  const selected = form.category === it.id;
                                  const isNow = it.id === "event:special-2026";
                                  return (
                                    <button
                                      key={it.id}
                                      type="button"
                                      role="option"
                                      aria-selected={selected}
                                      className={`up-org-opt${flatIndex === orgIdx ? " is-act" : ""}`}
                                      onMouseEnter={() => setOrgIdx(flatIndex)}
                                      onClick={() => {
                                        handleCategoryChange(it.id);
                                        setOrgOpen(false);
                                        orgTrigRef.current?.focus();
                                      }}
                                    >
                                      <span className="up-org-opt__l">
                                        <span>{lang === "th" ? it.th : it.en}</span>
                                        {isNow && <span className="up-org-opt__now">{lang === "th" ? "ตอนนี้" : "Now"}</span>}
                                      </span>
                                      {selected && (
                                        <svg className="up-org-opt__chk" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                          <path d="m5 12 5 5L20 7" />
                                        </svg>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {errors.category && <p className="up-ferr">{errors.category}</p>}
                </div>

                {showSub && (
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
                )}

              </div>
            </section>

            <div className="up-fl up-desc-full">
              <div className="up-ed-meta">
                <span className="up-ed-meta__l">
                  <label htmlFor="up-desc">{copy.lblStory}</label>
                  <DescriptionFormatGuide id="up-desc-guide" lang={lang} />
                </span>
                <span className="up-mono">{form.description.length}/600</span>
              </div>
              <textarea
                className="up-well up-well--ta"
                id="up-desc"
                aria-describedby="up-desc-guide"
                rows={4}
                maxLength={600}
                value={form.description}
                placeholder={copy.phStory}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>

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
                        <span id="up-province-lbl">{copy.lblProvince}<span className="up-req">*</span></span>
                      </div>
                      <SelectDropdown
                        id="up-province"
                        ariaLabelledBy="up-province-lbl"
                        value={form.province}
                        placeholder={copy.phProvince}
                        error={!!errors.province}
                        searchable
                        searchPlaceholder={copy.phProvince}
                        noMatchText={copy.noMatch}
                        groups={[{ items: PROVINCES.map((p) => ({ id: p, label: p })) }]}
                        onChange={(val) => {
                          setForm((f) => ({ ...f, province: val }));
                          clearError("province");
                        }}
                      />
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
                          <SelectDropdown
                            ariaLabel={`Link type ${i + 1}`}
                            value={lk.type}
                            placeholder={LINK_TYPES[0].en}
                            groups={[{ items: LINK_TYPES.map((lt) => ({ id: lt.id, label: lang === "th" ? lt.th : lt.en })) }]}
                            onChange={(val) => handleLinkChange(i, { type: val })}
                          />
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

            <section className="up-sec up-tm-sec" aria-labelledby="up-team-heading">
              <details
                className="up-disc"
                open={openTeam}
                onToggle={(e) => setOpenTeam(e.currentTarget.open)}
              >
                <summary>
                  <span id="up-team-heading">{copy.secTeam}</span>
                  <span className="up-disc__r">
                    <span className="up-stat-chip">
                      {form.members.length === 0
                        ? `${lang === "th" ? "เดี่ยว" : "Solo"} (1/20)`
                        : `${form.teamName.trim() || copy.secTeam} (${teamTotal}/20)`}
                    </span>
                    <ChevIcon />
                  </span>
                </summary>
                <div className="up-disc__body">
              <div className="up-tm-head">
                <div className="up-tm-head__l">
                  <span className="up-tm-count">{teamTotal} / 20</span>
                  {showTeamNameInput ? (
                    <span className="up-tm-name-inline">
                      <input
                        ref={teamNameInputRef}
                        className="up-tm-name-in"
                        id="up-team-name"
                        type="text"
                        maxLength={80}
                        value={form.teamName}
                        placeholder={copy.tmPhTeamName}
                        onChange={(e) => setForm((f) => ({ ...f, teamName: e.target.value }))}
                        onBlur={() => {
                          if (!form.teamName.trim()) setEditingTeamName(false);
                        }}
                      />
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="up-tm-name-trigger"
                      onClick={() => {
                        setEditingTeamName(true);
                        window.setTimeout(() => teamNameInputRef.current?.focus(), 0);
                      }}
                    >
                      {copy.tmNameTeam}
                    </button>
                  )}
                </div>
                <div className="up-tm-head__r">
                  <div className="up-tm-layout-grp" role="group" aria-label={copy.tmLayoutLabel}>
                    <button
                      type="button"
                      aria-pressed={effectiveTeamLayout === "rows"}
                      onClick={() => {
                        setTeamLayoutManual(true);
                        setTeamLayoutMode("rows");
                      }}
                    >
                      {copy.tmLayoutRows}
                    </button>
                    <button
                      type="button"
                      aria-pressed={effectiveTeamLayout === "grid"}
                      onClick={() => {
                        setTeamLayoutManual(true);
                        setTeamLayoutMode("grid");
                      }}
                    >
                      {copy.tmLayoutGrid}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="up-tm-add-btn"
                    aria-expanded={teamSearchOpen}
                    aria-controls="up-tm-invite-bar"
                    disabled={form.members.length >= MAX_TEAMMATES && !teamSearchOpen}
                    onClick={() => {
                      const next = !teamSearchOpen;
                      setTeamSearchOpen(next);
                      setMemberQuery("");
                      setMemberOpen(next);
                      if (next) window.setTimeout(() => memberSearchInputRef.current?.focus(), 0);
                    }}
                  >
                    {teamSearchOpen ? copy.tmDone : copy.tmAddMember}
                  </button>
                </div>
              </div>

              {teamSearchOpen && (
                <div className="up-tm-invite-bar" id="up-tm-invite-bar">
                  <div className="up-tm-invite-meta">
                    <label htmlFor="up-member-search">{copy.lblInvite}</label>
                    <span className="up-tm-invite-cap">{copy.tmMaxCap(form.members.length)}</span>
                  </div>
                  <div className="up-tm-invite-wrap">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                    <input
                      ref={memberSearchInputRef}
                      className="up-tm-invite-in"
                      id="up-member-search"
                      type="text"
                      maxLength={100}
                      autoComplete="off"
                      value={memberQuery}
                      disabled={form.members.length >= MAX_TEAMMATES}
                      placeholder={copy.tmPhSearch}
                      onFocus={() => setMemberOpen(true)}
                      onChange={(e) => {
                        setMemberQuery(e.target.value);
                        setMemberOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setTeamSearchOpen(false);
                          setMemberQuery("");
                          setMemberOpen(false);
                        }
                      }}
                    />
                  </div>
                  {memberOpen && (
                    <div className="up-s-pop">
                      {(memberQuery.trim()
                        ? memberHits
                        : MOCK_DIRECTORY.filter((u) => !form.members.some((m) => m.memberId === u.memberId)).slice(0, 7)
                      ).map((u) => {
                        const added = form.members.some((m) => m.memberId === u.memberId);
                        return (
                          <button
                            key={u.memberId}
                            type="button"
                            className="up-s-opt"
                            disabled={added}
                            onClick={() => {
                              if (form.members.length >= MAX_TEAMMATES) return;
                              setForm((f) => {
                                const nextMembers = [
                                  ...f.members,
                                  { memberId: u.memberId, name: u.name, nickname: u.nickname, username: u.username, hue: u.hue, roles: [], pending: true },
                                ];
                                if (nextMembers.length >= MAX_TEAMMATES) setTeamSearchOpen(false);
                                return { ...f, members: nextMembers };
                              });
                              setMemberQuery("");
                              memberSearchInputRef.current?.focus();
                            }}
                          >
                            <span className="up-face" style={{ width: 28, height: 28, fontSize: 12, background: `hsl(${u.hue} 45% 34%)` }} aria-hidden="true">
                              {u.name[0]}
                            </span>
                            <span style={{ minWidth: 0, flex: 1 }}>
                              <b>{u.name} ({u.nickname})</b>
                              <small>@{u.username} · {u.discord}</small>
                            </span>
                            {added && <span className="up-badge up-badge--ok">{copy.added}</span>}
                          </button>
                        );
                      })}
                      {memberQuery.trim() && memberHits.length === 0 && (
                        <div style={{ padding: 10, fontSize: 13, color: "var(--t3)" }}>{copy.noMatch}</div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {effectiveTeamLayout === "rows" ? (
                <div className="up-tm-roster">
                  {teamRoster.map((m) => {
                    const isLead = form.leader === m.id;
                    return (
                      <div key={m.id} className="up-tm-rrow">
                        <div className="up-tm-rtop">
                          <div className="up-tm-rwho">
                            <span className="up-face up-face--lg" style={{ background: `hsl(${m.hue} 45% 34%)` }} aria-hidden="true">
                              {m.name[0]}
                            </span>
                            <div className="up-tm-rname">
                              <b>{m.name}</b>
                              {isLead && <span className="up-badge up-badge--lead">{copy.leaderBadge}</span>}
                              {!m.isMe && (
                                <span className={`up-badge ${m.pending ? "up-badge--pend" : "up-badge--ok"}`}>
                                  {m.pending ? copy.tmWaiting : copy.tmConfirmed}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="up-tm-racts">
                            {!isLead && (
                              <button
                                type="button"
                                className="up-tm-qbtn"
                                onClick={() => setForm((f) => ({ ...f, leader: m.id }))}
                              >
                                {copy.tmSetLeader}
                              </button>
                            )}
                            {!m.isMe && m.pending && (
                              <button
                                type="button"
                                className={`up-tm-qbtn up-tm-qbtn--tonal${copiedInviteId === m.id ? " up-tm-qbtn--ok" : ""}`}
                                onClick={() => handleTeamCopyInvite(m.id, m.nick)}
                              >
                                {copiedInviteId === m.id ? copy.copied : copy.copyInvite}
                              </button>
                            )}
                            {!m.isMe && (
                              <button
                                type="button"
                                className="up-tm-qbtn up-tm-qbtn--rm"
                                aria-label={copy.tmRemoveAria(m.name)}
                                onClick={() =>
                                  setForm((f) => ({
                                    ...f,
                                    members: f.members.filter((_, j) => j !== m.memberIdx),
                                    leader: f.leader === m.id ? "me" : f.leader,
                                  }))
                                }
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="up-tm-rroles">{renderRoles(m.target, m.roles)}</div>
                        {m.isMe && (
                          <div className="up-tm-contrib-wrap">
                            <details
                              className="up-tm-contrib-det"
                              open={contribOpen}
                              onToggle={(e) => {
                                setContribOpen(e.currentTarget.open);
                                if (e.currentTarget.open && contribTaRef.current) {
                                  contribTaRef.current.style.height = "auto";
                                  contribTaRef.current.style.height = `${contribTaRef.current.scrollHeight}px`;
                                }
                              }}
                            >
                              <summary>{form.myContribution.trim() ? copy.tmEditContrib : copy.tmAddContrib}</summary>
                              <textarea
                                ref={contribTaRef}
                                className="up-tm-contrib-ta"
                                id="up-contrib"
                                rows={1}
                                maxLength={500}
                                value={form.myContribution}
                                placeholder={copy.tmPhContrib}
                                onChange={(e) => {
                                  setForm((f) => ({ ...f, myContribution: e.target.value }));
                                  e.currentTarget.style.height = "auto";
                                  e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
                                }}
                              />
                              <span className="up-tm-contrib-cnt">{form.myContribution.length}/500</span>
                            </details>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="up-tm-agrid">
                  {teamRoster.map((m) => {
                    const isLead = form.leader === m.id;
                    const isOpen = openGridCard === m.id;
                    const roleSummary = m.roles.length ? m.roles.map(roleDisplay).join(", ") : copy.tmNoRoles;
                    return (
                      <article key={m.id} className={`up-tm-acard${isOpen ? " is-open" : ""}`}>
                        <div className="up-tm-acard__top">
                          <span className="up-face up-face--lg" style={{ background: `hsl(${m.hue} 45% 34%)` }} aria-hidden="true">
                            {m.name[0]}
                          </span>
                          <div className="up-tm-acard__meta">
                            <div className="up-tm-acard__name">{m.name}</div>
                            <div className="up-tm-acard__sub">
                              {isLead && <span className="up-badge up-badge--lead">{copy.leaderBadge}</span>}
                              {!m.isMe && (
                                <span className={`up-badge ${m.pending ? "up-badge--pend" : "up-badge--ok"}`}>
                                  {m.pending ? copy.tmWaiting : copy.tmConfirmed}
                                </span>
                              )}
                              <span className="up-tm-acard__roles">{roleSummary}</span>
                            </div>
                          </div>
                        </div>
                        <div className="up-tm-acard__bar">
                          <button
                            type="button"
                            className="up-tm-qbtn"
                            aria-expanded={isOpen}
                            onClick={() => setOpenGridCard(isOpen ? "" : m.id)}
                          >
                            {isOpen ? copy.tmDone : copy.tmEdit}
                          </button>
                          <div style={{ display: "flex", gap: 4 }}>
                            {!m.isMe && m.pending && (
                              <button
                                type="button"
                                className={`up-tm-qbtn up-tm-qbtn--tonal${copiedInviteId === m.id ? " up-tm-qbtn--ok" : ""}`}
                                onClick={() => handleTeamCopyInvite(m.id, m.nick)}
                              >
                                {copiedInviteId === m.id ? copy.copied : copy.copyInvite}
                              </button>
                            )}
                            {!m.isMe && (
                              <button
                                type="button"
                                className="up-tm-qbtn up-tm-qbtn--rm"
                                aria-label={copy.tmRemoveAria(m.name)}
                                onClick={() =>
                                  setForm((f) => ({
                                    ...f,
                                    members: f.members.filter((_, j) => j !== m.memberIdx),
                                    leader: f.leader === m.id ? "me" : f.leader,
                                  }))
                                }
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                        {isOpen && (
                          <div className="up-tm-acard__edit">
                            {renderRoles(m.target, m.roles)}
                            {!isLead && (
                              <div>
                                <button
                                  type="button"
                                  className="up-tm-qbtn up-tm-qbtn--tonal"
                                  onClick={() => setForm((f) => ({ ...f, leader: m.id }))}
                                >
                                  {copy.tmSetLeader}
                                </button>
                              </div>
                            )}
                            {m.isMe && (
                              <div>
                                <textarea
                                  className="up-tm-contrib-ta"
                                  id="up-contrib"
                                  rows={1}
                                  maxLength={500}
                                  value={form.myContribution}
                                  placeholder={copy.tmPhContrib}
                                  onChange={(e) => {
                                    setForm((f) => ({ ...f, myContribution: e.target.value }));
                                    e.currentTarget.style.height = "auto";
                                    e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
                                  }}
                                />
                                <span className="up-tm-contrib-cnt">{form.myContribution.length}/500</span>
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
                </div>
              </details>
            </section>

            {tmToastMsg && (
              <div className={`up-toast${tmToastOn ? " is-on" : ""}`} role="status" aria-live="polite">
                {tmToastMsg}
              </div>
            )}

            <section className="up-sec up-signoff">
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

              <button
                type="button"
                className="up-terms-btn"
                onClick={() => setTermsOpen(true)}
              >
                {copy.termsToggle}
              </button>
            </section>
          </>
        )}
      </div>

      {!submitted && (
        <div className="up-mob-pub">
          <button type="button" className="up-pub-btn" onClick={handlePublish}>
            {copy.publish}
          </button>
        </div>
      )}

      {termsOpen && (
        <div
          className="up-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="up-terms-modal-h"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTermsOpen(false);
          }}
        >
          <div className="up-modal__box up-modal__box--terms">
            <div className="up-modal__top">
              <b id="up-terms-modal-h">{copy.termsToggle}</b>
              <button
                type="button"
                className="up-ibtn"
                aria-label={copy.closePreview}
                onClick={() => setTermsOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>
            <ol className="up-terms-ol">
              {copy.termsClauses.map((clause) => (
                <li key={clause.title}>
                  <strong className="up-terms-title">{clause.title}</strong>
                  {clause.body.map((line, i) => (
                    <p key={i} className="up-terms-p">{line}</p>
                  ))}
                </li>
              ))}
            </ol>
          </div>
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
