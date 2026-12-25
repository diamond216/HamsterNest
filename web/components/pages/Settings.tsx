"use client";

import Link from "@/components/NestLink";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useNest } from "@/lib/nest";
import SelectDropdown, { type SelectGroup } from "@/components/SelectDropdown";
import { theme, lang as langPref, motion, type ThemePick } from "@/lib/prefs";
import { Store } from "@/lib/store";
import { Session } from "@/lib/session";
import { Paths } from "@/lib/paths";
import { thaiLang, type Lang } from "@/lib/i18n";
import { Avatar, Ico } from "@/components/atoms";

type PrefsDraft = {
  theme: ThemePick;
  lang: Lang;
  animations: boolean;
};

const BackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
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

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const COPY = {
  en: {
    pageTitle: "Settings - Hamster Nest",
    backLbl: "Back to Nest",
    scopePill: "This browser",
    dirtyState: "Unsaved changes",
    savedState: "Saved just now",
    cleanState: "All changes saved",
    heading: "Settings",
    lead: "These settings are saved in this browser on this device.",
    discard: "Discard",
    saveChanges: "Save changes",
    savedBtn: "Saved",
    secDisplay: "Display",
    secDisplayLead: "Choose how Hamster Nest looks and moves on this device.",
    lblTheme: "Theme",
    descThemeDevice: (mode: string) => (mode === "dark" ? "Follows your device. Now dark." : "Follows your device. Now light."),
    descThemeSaved: "Saved for this browser.",
    themeDevice: "Device",
    themeLight: "Light",
    themeDark: "Dark",
    lblLang: "Language",
    descLang: "Menus, buttons and labels. Project names and texts stay as their makers wrote them.",
    lblAnim: "Animations",
    descAnim: "Home video, video on project cards, and fades. Starts off when your device asks for less motion.",
    descAnimDevice: "Your device asks for less motion, so this started off.",
    animOn: "On",
    animOff: "Off",
    secAcct: "Account",
    secAcctLead: "Manage your profile and active session on this browser.",
    signedInBadge: "Signed in",
    editProfile: "Edit profile",
    logOut: "Log out",
    loggedOutTitle: "You are not logged in",
    loggedOutDesc: "Log in to share what you build and edit your profile.",
    logIn: "Log in",
    dangerTitle: "Session and local data",
    dangerLead: "Reset browser preferences or clear your local sign-in on this device.",
    resetTitle: "Reset display preferences",
    resetDesc: "Restore Theme to Device, Language to English, and Animations to On.",
    resetBtn: "Reset preferences",
    clearTitle: "Sign out and clear browser data",
    clearDesc: "Signs out on this browser and removes locally saved preferences.",
    clearBtn: "Clear local session",
    cancel: "Cancel",
    confirmClearTitle: "Clear local session",
    confirmClearBody: "This signs you out on this browser and resets your display preferences to default.",
    confirmClearGo: "Sign out and clear",
    leaveTitle: "Unsaved changes",
    leaveBody: "You have settings changes that have not been saved yet. What would you like to do?",
    leaveStay: "Keep editing",
    leaveDiscard: "Discard and leave",
    leaveSave: "Save and leave",
    toastSaved: "Settings saved to this browser",
    toastAlreadySaved: "All settings are already saved",
    toastDiscarded: "Unsaved changes discarded",
    toastLoggedOut: "Logged out",
    toastLoggedIn: "Signed in",
    toastReset: "Display preferences restored to default",
    toastCleared: "Signed out and cleared browser preferences",
  },
  th: {
    pageTitle: "ตั้งค่า - Hamster Nest",
    backLbl: "กลับไปหน้าหลัก",
    scopePill: "เบราว์เซอร์นี้",
    dirtyState: "มีการแก้ไขที่ยังไม่บันทึก",
    savedState: "บันทึกเมื่อสักครู่",
    cleanState: "บันทึกครบแล้ว",
    heading: "ตั้งค่า",
    lead: "การตั้งค่าเหล่านี้บันทึกไว้ในเบราว์เซอร์บนอุปกรณ์นี้",
    discard: "ยกเลิกการแก้",
    saveChanges: "บันทึกการแก้ไข",
    savedBtn: "บันทึกแล้ว",
    secDisplay: "การแสดงผล",
    secDisplayLead: "เลือกหน้าตา ภาษา และการเคลื่อนไหวของ Hamster Nest บนอุปกรณ์นี้",
    lblTheme: "ธีม",
    descThemeDevice: (mode: string) => (mode === "dark" ? "ตามการตั้งค่าของอุปกรณ์ ตอนนี้เป็นธีมมืด" : "ตามการตั้งค่าของอุปกรณ์ ตอนนี้เป็นธีมสว่าง"),
    descThemeSaved: "บันทึกไว้สำหรับเบราว์เซอร์นี้",
    themeDevice: "ตามอุปกรณ์",
    themeLight: "สว่าง",
    themeDark: "มืด",
    lblLang: "ภาษา",
    descLang: "เมนู ปุ่ม และป้ายกำกับ ชื่อและคำอธิบายผลงานจะแสดงตามภาษาที่ผู้สร้างเขียนไว้",
    lblAnim: "ภาพเคลื่อนไหว",
    descAnim: "วิดีโอหน้าแรก วิดีโอบนการ์ดผลงาน และแอนิเมชัน จะปิดอัตโนมัติหากอุปกรณ์ตั้งค่าลดการเคลื่อนไหว",
    descAnimDevice: "อุปกรณ์ตั้งค่าลดการเคลื่อนไหว ตัวเลือกนี้จึงเริ่มแบบปิด",
    animOn: "เปิด",
    animOff: "ปิด",
    secAcct: "บัญชี",
    secAcctLead: "จัดการโปรไฟล์และการเข้าสู่ระบบบนเบราว์เซอร์นี้",
    signedInBadge: "เข้าสู่ระบบแล้ว",
    editProfile: "แก้ไขโปรไฟล์",
    logOut: "ออกจากระบบ",
    loggedOutTitle: "ยังไม่ได้เข้าสู่ระบบ",
    loggedOutDesc: "เข้าสู่ระบบเพื่อแชร์ผลงานที่คุณสร้างและแก้ไขโปรไฟล์",
    logIn: "เข้าสู่ระบบ",
    dangerTitle: "เซสชันและข้อมูลในเครื่อง",
    dangerLead: "รีเซ็ตค่าการแสดงผลหรือล้างการเข้าสู่ระบบบนเบราว์เซอร์นี้",
    resetTitle: "รีเซ็ตค่าการแสดงผล",
    resetDesc: "คืนค่าธีมเป็นตามอุปกรณ์ ภาษาเป็น English และเปิดภาพเคลื่อนไหว",
    resetBtn: "รีเซ็ตการตั้งค่า",
    clearTitle: "ออกจากระบบและล้างข้อมูลเบราว์เซอร์",
    clearDesc: "ออกจากระบบบนเบราว์เซอร์นี้และล้างค่าที่บันทึกไว้ในเครื่อง",
    clearBtn: "ล้างเซสชันในเครื่อง",
    cancel: "ยกเลิก",
    confirmClearTitle: "ยืนยันการล้างเซสชัน",
    confirmClearBody: "ระบบจะออกจากบัญชีบนเบราว์เซอร์นี้และคืนค่าการแสดงผลทั้งหมดเป็นค่าเริ่มต้น",
    confirmClearGo: "ออกจากระบบและล้างข้อมูล",
    leaveTitle: "มีการแก้ไขที่ยังไม่บันทึก",
    leaveBody: "คุณมีการเปลี่ยนแปลงการตั้งค่าที่ยังไม่ได้บันทึก ต้องการทำอย่างไรต่อ",
    leaveStay: "แก้ไขต่อ",
    leaveDiscard: "ทิ้งการแก้ไขแล้วออก",
    leaveSave: "บันทึกแล้วออก",
    toastSaved: "บันทึกการตั้งค่าลงเบราว์เซอร์นี้แล้ว",
    toastAlreadySaved: "บันทึกการตั้งค่าครบแล้ว",
    toastDiscarded: "ยกเลิกการแก้ไขที่ยังไม่บันทึกแล้ว",
    toastLoggedOut: "ออกจากระบบแล้ว",
    toastLoggedIn: "เข้าสู่ระบบแล้ว",
    toastReset: "คืนค่าการแสดงผลเป็นค่าเริ่มต้นแล้ว",
    toastCleared: "ออกจากระบบและล้างข้อมูลเบราว์เซอร์แล้ว",
  },
};

export default function Settings() {
  const { pick, device, lang, motionOn, reduced, signedIn, user, me } = useNest();
  const router = useRouter();
  const copy = COPY[lang];

  const liveSnapshot: PrefsDraft = useMemo(
    () => ({ theme: pick, lang, animations: motionOn }),
    [pick, lang, motionOn],
  );

  const [draft, setDraft] = useState<PrefsDraft>(liveSnapshot);
  const [justSaved, setJustSaved] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastOn, setToastOn] = useState(false);
  const toastTimerRef = useRef<number>(0);

  // Sync draft when external header controls change theme/lang/motion while clean
  const isDirty =
    draft.theme !== liveSnapshot.theme ||
    draft.lang !== liveSnapshot.lang ||
    draft.animations !== liveSnapshot.animations;

  useEffect(() => {
    setDraft(liveSnapshot);
  }, [liveSnapshot.theme, liveSnapshot.lang, liveSnapshot.animations]);

  useEffect(() => {
    document.title = copy.pageTitle;
  }, [copy.pageTitle]);

  useEffect(() => {
    if (!isDirty) return;
    const onBefore = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBefore);
    return () => window.removeEventListener("beforeunload", onBefore);
  }, [isDirty]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOn(false), 2200);
  }, []);

  const applyPrefs = (next: PrefsDraft) => {
    theme.choose(next.theme);
    langPref.set(next.lang);
    Store.set("nest-motion", next.animations ? "on" : "off");
    motion.apply();
  };

  const handleSave = () => {
    if (!isDirty) {
      showToast(copy.toastAlreadySaved);
      return;
    }
    applyPrefs(draft);
    setJustSaved(true);
    showToast(COPY[draft.lang].toastSaved);
  };

  const handleDiscard = () => {
    setDraft(liveSnapshot);
    setJustSaved(false);
    showToast(copy.toastDiscarded);
  };

  const handleBack = () => {
    if (isDirty) {
      setLeaveModalOpen(true);
      return;
    }
    router.push(Paths.home());
  };

  const handleResetDisplay = () => {
    const defaults: PrefsDraft = { theme: "device", lang: "en", animations: true };
    applyPrefs(defaults);
    setDraft(defaults);
    setJustSaved(true);
    showToast(COPY.en.toastReset);
  };

  const handleClearSession = () => {
    Session.signOut();
    try {
      localStorage.removeItem("nest-theme");
      localStorage.removeItem("nest-lang");
    } catch {
      // ignore
    }
    Store.drop("nest-motion");
    theme.choose("device");
    langPref.set("en");
    motion.apply();
    setDraft({ theme: "device", lang: "en", animations: motion.on });
    setConfirmClearOpen(false);
    setJustSaved(false);
    showToast(COPY.en.toastCleared);
  };

  const themeGroups: SelectGroup[] = useMemo(
    () => [
      {
        items: [
          { id: "device", label: copy.themeDevice },
          { id: "light", label: copy.themeLight },
          { id: "dark", label: copy.themeDark },
        ],
      },
    ],
    [copy.themeDevice, copy.themeLight, copy.themeDark],
  );

  const langGroups: SelectGroup[] = useMemo(
    () => [
      {
        items: [
          { id: "en", label: "English" },
          { id: "th", label: "ไทย" },
        ],
      },
    ],
    [],
  );

  const byDevice = reduced && Store.get("nest-motion") === null;
  const name = me.name || user.name;

  return (
    <main className="up-page st-page">
      <div className="up-wash" aria-hidden="true" />
      <div className="st-studio">
        <div className="ed-back-row">
          <button type="button" className="ed-back-btn" onClick={handleBack}>
            <BackIcon />
            <span>{copy.backLbl}</span>
          </button>
        </div>

        <header className="ed-head">
          <div className="ed-head__copy">
            <div className="ed-status-row">
              <span className="st-scope-pill">
                <span className="st-scope-dot" aria-hidden="true" />
                <span>{copy.scopePill}</span>
              </span>
              <span className={`ed-dirty-pill${isDirty ? " is-dirty" : justSaved ? " is-saved" : ""}`}>
                {isDirty ? copy.dirtyState : justSaved ? copy.savedState : copy.cleanState}
              </span>
            </div>
            <h1>{copy.heading}</h1>
            <p className="st-head__lead">{copy.lead}</p>
          </div>
          <div className="ed-head__actions">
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

        {/* Display section */}
        <section className="st-sec" aria-labelledby="h-disp">
          <div className="st-sec__head">
            <h2 id="h-disp">{copy.secDisplay}</h2>
            <p>{copy.secDisplayLead}</p>
          </div>
          <div className="st-list">
            <div className="st-row-card">
              <div className="st-row__copy">
                <h3 id="l-th">{copy.lblTheme}</h3>
                <p>{draft.theme === "device" ? copy.descThemeDevice(device) : copy.descThemeSaved}</p>
              </div>
              <div className="st-row__ctl">
                <SelectDropdown
                  ariaLabelledBy="l-th"
                  value={draft.theme}
                  placeholder={copy.lblTheme}
                  groups={themeGroups}
                  onChange={(val) => {
                    setJustSaved(false);
                    setDraft((prev) => ({ ...prev, theme: val as ThemePick }));
                  }}
                />
              </div>
            </div>

            <div className="st-row-card">
              <div className="st-row__copy">
                <h3 id="l-lang">{copy.lblLang}</h3>
                <p>{copy.descLang}</p>
              </div>
              <div className="st-row__ctl">
                <SelectDropdown
                  ariaLabelledBy="l-lang"
                  value={draft.lang}
                  placeholder={copy.lblLang}
                  groups={langGroups}
                  onChange={(val) => {
                    setJustSaved(false);
                    setDraft((prev) => ({ ...prev, lang: val as Lang }));
                  }}
                />
              </div>
            </div>

            <div className="st-row-card st-row-card--switch">
              <div className="st-row__copy">
                <h3 id="l-anim">{copy.lblAnim}</h3>
                <p>{byDevice ? <b>{copy.descAnimDevice}</b> : copy.descAnim}</p>
              </div>
              <div className="st-row__ctl">
                <div className="st-sw-wrap">
                  <span className="st-sw-state">{draft.animations ? copy.animOn : copy.animOff}</span>
                  <button
                    type="button"
                    className="st-sw"
                    role="switch"
                    aria-checked={draft.animations}
                    aria-labelledby="l-anim"
                    onClick={() => {
                      setJustSaved(false);
                      setDraft((prev) => ({ ...prev, animations: !prev.animations }));
                    }}
                  >
                    <span className="st-sw__knob" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Account section */}
        <section className="st-sec" aria-labelledby="h-acct">
          <div className="st-sec__head">
            <h2 id="h-acct">{copy.secAcct}</h2>
            <p>{copy.secAcctLead}</p>
          </div>
          <div className="st-acct-card">
            {signedIn ? (
              <>
                <div className="st-who">
                  <Avatar size={40} />
                  <div className="st-who__meta">
                    <div className="st-who__name">
                      <b lang={thaiLang(name)}>{name}</b>
                      <span className="st-who__badge">{copy.signedInBadge}</span>
                    </div>
                    <div className="st-who__sub">@{user.handle}</div>
                  </div>
                </div>
                <div className="st-acct-acts">
                  <Link className="ed-head-btn ed-head-btn--secondary" href={Paths.profile(user.handle, "edit")}>
                    {copy.editProfile}
                  </Link>
                  <button
                    type="button"
                    className="ed-head-btn ed-head-btn--ghost"
                    onClick={() => {
                      Session.signOut();
                      showToast(copy.toastLoggedOut);
                    }}
                  >
                    <Ico k="out" />
                    <span>{copy.logOut}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="st-row__copy">
                  <h3>{copy.loggedOutTitle}</h3>
                  <p>{copy.loggedOutDesc}</p>
                </div>
                <div className="st-acct-acts">
                  <button
                    type="button"
                    className="ed-head-btn ed-head-btn--primary"
                    onClick={() => {
                      Session.signIn();
                      showToast(copy.toastLoggedIn);
                    }}
                  >
                    {copy.logIn}
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Separated bottom Session and local data zone */}
        <section className="ed-danger" aria-labelledby="st-danger-h">
          <div className="ed-danger__head">
            <h2 id="st-danger-h">{copy.dangerTitle}</h2>
            <p>{copy.dangerLead}</p>
          </div>
          <div className="ed-danger-list">
            <div className="ed-danger-row">
              <div className="ed-danger-row__copy">
                <b>{copy.resetTitle}</b>
                <p>{copy.resetDesc}</p>
              </div>
              <button type="button" className="st-btn-warn" onClick={handleResetDisplay}>
                {copy.resetBtn}
              </button>
            </div>
            <div className="ed-danger-row ed-danger-row--delete">
              <div className="ed-danger-row__copy">
                <b>{copy.clearTitle}</b>
                <p>{copy.clearDesc}</p>
              </div>
              <button type="button" className="ed-btn-danger" onClick={() => setConfirmClearOpen(true)}>
                {copy.clearBtn}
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

      {/* Clear Local Session Confirm Modal */}
      {confirmClearOpen && (
        <div
          className="up-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="st-clear-h"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmClearOpen(false);
          }}
        >
          <div className="up-modal__box up-modal__box--sm">
            <div className="up-modal__top">
              <b id="st-clear-h">{copy.confirmClearTitle}</b>
              <button type="button" className="up-ibtn" aria-label={copy.cancel} onClick={() => setConfirmClearOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            <p>{copy.confirmClearBody}</p>
            <div className="up-modal__foot">
              <button type="button" className="ed-head-btn ed-head-btn--secondary" onClick={() => setConfirmClearOpen(false)}>
                {copy.cancel}
              </button>
              <button type="button" className="ed-btn-danger" onClick={handleClearSession}>
                {copy.confirmClearGo}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Leave Unsaved Modal */}
      {leaveModalOpen && (
        <div
          className="up-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="st-leave-h"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLeaveModalOpen(false);
          }}
        >
          <div className="up-modal__box up-modal__box--sm">
            <div className="up-modal__top">
              <b id="st-leave-h">{copy.leaveTitle}</b>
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
                  router.push(Paths.home());
                }}
              >
                {copy.leaveDiscard}
              </button>
              <button
                type="button"
                className="ed-head-btn ed-head-btn--primary"
                onClick={() => {
                  handleSave();
                  setLeaveModalOpen(false);
                  router.push(Paths.home());
                }}
              >
                {copy.leaveSave}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <div className={`up-toast${toastOn ? " is-on" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </main>
  );
}
