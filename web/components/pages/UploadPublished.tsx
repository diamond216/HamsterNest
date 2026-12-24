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

const DiscordIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const LineIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12h8M12 8v8" />
  </svg>
);

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
    <path d="M4 4l16 16M20 4 4 20" />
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
        <p className="up-pub-eyebrow">
          <span className="up-pub-dot" aria-hidden="true" />
          <span>{copy.publishedEyebrow}</span>
        </p>
        <h1>{copy.publishedH1}</h1>
        <p className="up-pub-head-meta">
          {roomLabel} · {origin}
        </p>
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
              {teamDisplay} · {school} · {copy.justNow}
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
            <button type="button" className="up-share-btn" onClick={handleDiscord}>
              <DiscordIcon />
              <span>{copy.discord}</span>
            </button>
            <a className="up-share-btn" href={lineHref} target="_blank" rel="noopener noreferrer">
              <LineIcon />
              <span>{copy.line}</span>
            </a>
            <a className="up-share-btn" href={xHref} target="_blank" rel="noopener noreferrer">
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

      <section className="up-foot">
        <div className="up-next-links">
          <button type="button" className="up-q-link" onClick={onEdit}>
            {copy.editProject}
          </button>
          <button type="button" className="up-q-link" onClick={onPostAnother}>
            {copy.postAnother}
          </button>
        </div>
      </section>

      <div className={`up-toast${toastOn ? " is-on" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </div>
  );
}
