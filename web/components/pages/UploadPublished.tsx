"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNest } from "@/lib/nest";
import { Paths } from "@/lib/paths";
import {
  CURRENT_USER,
  GENRES,
  PRESET_ROLES,
  UPLOAD_I18N,
  getCategoryMeta,
  isAutoCategory,
  type UploadForm,
} from "@/lib/upload-data";

type PublishedProps = {
  form: UploadForm;
  slug: string;
  submissionKey: string;
  publishedAt: string;
  onEdit: () => void;
  onPostAnother: () => void;
};

type TeamRow = {
  id: string;
  name: string;
  nick: string;
  hue: number;
  roles: string[];
  pending: boolean;
  leader: boolean;
};

type ToastKey =
  | { kind: "link" }
  | { kind: "discord"; title: string }
  | { kind: "invite"; name: string }
  | null;

const ArrowUpRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

const PlayIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const PauseIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="6" y="4" width="4" height="16" />
    <rect x="14" y="4" width="4" height="16" />
  </svg>
);

const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const DiscordIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
  </svg>
);

const LineIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
  </svg>
);

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

function writeClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
      return;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  } catch {
    // clipboard unavailable; feedback still confirms the action
  }
}

export default function UploadPublished({
  form,
  slug,
  onEdit,
  onPostAnother,
}: PublishedProps) {
  const { lang } = useNest();
  const copy = UPLOAD_I18N[lang];

  const [clipPlaying, setClipPlaying] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedInviteId, setCopiedInviteId] = useState("");
  const [toastState, setToastState] = useState<ToastKey>(null);
  const [toastOn, setToastOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const toastTimerRef = useRef<number>(0);
  const linkTimerRef = useRef<number>(0);
  const inviteTimerRef = useRef<number>(0);

  const title = form.title.trim();
  const tagline = form.shortDescription.trim();
  const school = form.school.trim();
  const activeRoom = form.genre || "game";
  const roomObj = GENRES.find((g) => g.id === activeRoom);
  const roomLabel =
    activeRoom === "other" && form.genreOther.trim()
      ? form.genreOther.trim()
      : roomObj
        ? lang === "th"
          ? roomObj.th
          : roomObj.en
        : activeRoom;

  const catMeta = getCategoryMeta(form.category);
  const autoCat = isAutoCategory(form.category);
  const origin =
    autoCat && catMeta?.autoSubtitle
      ? catMeta.autoSubtitle
      : form.subtitle.trim() || (catMeta ? (lang === "th" ? catMeta.th : catMeta.en) : "");

  const myName = lang === "th" ? CURRENT_USER.nameTh : CURRENT_USER.name;
  const teamDisplay = form.teamName.trim() || myName;
  const canonicalUrl = `https://hamsterhub.co/nest/p/${slug}`;
  const displayUrl = `hamsterhub.co/nest/p/${slug}`;
  const projectHref = Paths.project(slug);

  const roleLabel = (raw: string) => {
    const preset = PRESET_ROLES.find((p) => p.en === raw || p.th === raw);
    return preset ? (lang === "th" ? preset.th : preset.en) : raw;
  };

  const teamAll: TeamRow[] = [
    {
      id: "me",
      name: myName,
      nick: myName,
      hue: CURRENT_USER.hue,
      roles: form.myRoles,
      pending: false,
      leader: form.leader === "me",
    },
    ...form.members.map((m) => ({
      id: m.memberId,
      name: m.name,
      nick: m.nickname || m.name,
      hue: m.hue,
      roles: m.roles,
      pending: m.pending,
      leader: form.leader === m.memberId,
    })),
  ];
  const confirmedCount = teamAll.filter((m) => !m.pending).length;

  const showToast = useCallback((next: Exclude<ToastKey, null>) => {
    setToastState(next);
    setToastOn(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOn(false), 1800);
  }, []);

  const toastMsg = toastState
    ? toastState.kind === "link"
      ? copy.toastLink
      : toastState.kind === "discord"
        ? copy.toastDiscord(toastState.title)
        : copy.toastInvite(toastState.name)
    : "";

  useEffect(() => {
    if (clipPlaying) videoRef.current?.play().catch(() => {});
  }, [clipPlaying]);

  useEffect(
    () => () => {
      window.clearTimeout(toastTimerRef.current);
      window.clearTimeout(linkTimerRef.current);
      window.clearTimeout(inviteTimerRef.current);
    },
    [],
  );

  const handleCopyLink = () => {
    writeClipboard(canonicalUrl);
    setCopiedLink(true);
    showToast({ kind: "link" });
    window.clearTimeout(linkTimerRef.current);
    linkTimerRef.current = window.setTimeout(() => setCopiedLink(false), 1500);
  };

  const handleDiscord = () => {
    writeClipboard(`${title} — ${tagline}\n${canonicalUrl}`);
    showToast({ kind: "discord", title });
  };

  const handleCopyInvite = (member: TeamRow) => {
    writeClipboard(`${canonicalUrl}?invite=${encodeURIComponent(member.id)}`);
    setCopiedInviteId(member.id);
    showToast({ kind: "invite", name: member.nick });
    window.clearTimeout(inviteTimerRef.current);
    inviteTimerRef.current = window.setTimeout(() => {
      setCopiedInviteId((cur) => (cur === member.id ? "" : cur));
    }, 1500);
  };

  const encUrl = encodeURIComponent(canonicalUrl);
  const encText = encodeURIComponent(`${title} — ${tagline}`);
  const lineHref = `https://social-plugins.line.me/lineit/share?url=${encUrl}`;
  const xHref = `https://x.com/intent/tweet?text=${encText}&url=${encUrl}`;
  const video = form.video;
  const coverUrl = form.cover?.url;

  return (
    <div className="up-pub">
      <section className="up-pub-head">
        <div className="up-pub-head__copy">
          <p className="up-pub-eyebrow">
            <span className="up-pub-dot" aria-hidden="true" />
            <span>{copy.publishedEyebrow}</span>
          </p>
          <h1>{copy.publishedH1}</h1>
          <p className="up-pub-head-meta">
            {roomLabel} / {origin}
          </p>
        </div>
        <div className="up-pub-head-actions">
          <button type="button" className="up-head-btn up-head-btn--primary" onClick={onEdit}>
            <EditIcon />
            <span>{copy.editProject}</span>
          </button>
          <button type="button" className="up-head-btn up-head-btn--secondary" onClick={onPostAnother}>
            <PlusIcon />
            <span>{copy.postAnother}</span>
          </button>
        </div>
      </section>

      <section className="up-pub-hero is-entering">
        <article className="up-hero-card">
          <div className="up-hero-media">
            {clipPlaying && video ? (
              video.synthetic && video.poster ? (
                <img src={video.poster} alt={title} />
              ) : (
                <video ref={videoRef} src={video.url} poster={coverUrl} autoPlay loop muted playsInline aria-label={title} />
              )
            ) : (
              <img src={coverUrl} alt={title} />
            )}
            {video && (
              <button
                type="button"
                className="up-clip-btn"
                aria-pressed={clipPlaying}
                onClick={() => setClipPlaying((playing) => !playing)}
              >
                {clipPlaying ? <PauseIcon /> : <PlayIcon />}
                <span>{clipPlaying ? copy.stopClip : copy.playClip}</span>
              </button>
            )}
          </div>
          <div className="up-hero-info">
            <div className="up-hero-title-row">
              <h2>{title}</h2>
              <span className="up-ticket up-ticket--inline" data-genre={activeRoom}>
                {roomLabel}
              </span>
            </div>
            <p className="up-hero-tagline">{tagline}</p>
            <p className="up-hero-byline">
              {teamDisplay}, {school}, {copy.justNow}
            </p>
          </div>
        </article>

        <aside className="up-rail" aria-label={copy.shareAria}>
          <a className="up-cta" href={projectHref}>
            <span>{copy.viewProject}</span>
            <ArrowUpRightIcon />
          </a>

          <div className="up-url-pill">
            <code className="up-url-text" title={canonicalUrl}>
              {displayUrl}
            </code>
            <button type="button" className={`up-copy-btn${copiedLink ? " is-ok" : ""}`} onClick={handleCopyLink}>
              {copiedLink ? copy.copied : copy.copyAction}
            </button>
          </div>

          <p className="up-share-lbl">{copy.shareLabel}</p>
          <div className="up-share-grid">
            <button type="button" className="up-share-btn" data-share="discord" aria-label={copy.discord} onClick={handleDiscord}>
              <DiscordIcon />
              <span>{copy.discord}</span>
            </button>
            <a className="up-share-btn" data-share="line" aria-label={copy.line} href={lineHref} target="_blank" rel="noopener noreferrer">
              <LineIcon />
              <span>{copy.line}</span>
            </a>
            <a className="up-share-btn" data-share="x" aria-label={copy.xShare} href={xHref} target="_blank" rel="noopener noreferrer">
              <XIcon />
              <span>{copy.xShare}</span>
            </a>
          </div>

          <p className="up-trust">{copy.trust}</p>
        </aside>
      </section>

      <section className="up-team" aria-labelledby="up-team-h">
        <h2 className="up-team-h" id="up-team-h">
          {copy.teamHead(confirmedCount, teamAll.length)}
        </h2>
        <div className="up-team-list">
          {teamAll.map((member) => {
            const roles = member.roles.map(roleLabel).filter(Boolean).join(", ");
            const avatarChar = Array.from(member.name)[0] || "?";
            return (
              <div key={member.id} className="up-tm-row">
                <div className="up-tm-left">
                  <span
                    className="up-face"
                    style={{ background: `hsl(${member.hue} 45% 34%)` }}
                    aria-hidden="true"
                  >
                    {avatarChar}
                  </span>
                  <div className="up-tm-meta">
                    <div className="up-tm-name">
                      <span>{member.name}</span>
                      {member.leader && <span className="up-badge up-badge--lead">{copy.leaderTag}</span>}
                      {member.pending && <span className="up-badge up-badge--pend">{copy.waitingTag}</span>}
                    </div>
                    {roles && <div className="up-tm-role">{roles}</div>}
                  </div>
                </div>
                {member.pending && (
                  <button
                    type="button"
                    className={`up-inv-btn${copiedInviteId === member.id ? " is-ok" : ""}`}
                    onClick={() => handleCopyInvite(member)}
                  >
                    {copiedInviteId === member.id ? copy.copied : copy.copyInvite}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className={`up-toast${toastOn ? " is-on" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </div>
  );
}
