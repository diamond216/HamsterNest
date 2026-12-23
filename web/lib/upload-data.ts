export const PROVINCES: readonly string[] = [
  "กรุงเทพมหานคร", "กระบี่", "กาญจนบุรี", "กาฬสินธุ์", "กำแพงเพชร", "ขอนแก่น", "จันทบุรี", "ฉะเชิงเทรา", "ชลบุรี", "ชัยนาท",
  "ชัยภูมิ", "ชุมพร", "เชียงราย", "เชียงใหม่", "ตรัง", "ตราด", "ตาก", "นครนายก", "นครปฐม", "นครพนม",
  "นครราชสีมา", "นครศรีธรรมราช", "นครสวรรค์", "นนทบุรี", "นราธิวาส", "น่าน", "บึงกาฬ", "บุรีรัมย์", "ปทุมธานี", "ประจวบคีรีขันธ์",
  "ปราจีนบุรี", "ปัตตานี", "พระนครศรีอยุธยา", "พะเยา", "พังงา", "พัทลุง", "พิจิตร", "พิษณุโลก", "เพชรบุรี", "เพชรบูรณ์",
  "แพร่", "ภูเก็ต", "มหาสารคาม", "มุกดาหาร", "แม่ฮ่องสอน", "ยโสธร", "ยะลา", "ร้อยเอ็ด", "ระนอง", "ระยอง",
  "ราชบุรี", "ลพบุรี", "ลำปาง", "ลำพูน", "เลย", "ศรีสะเกษ", "สกลนคร", "สงขลา", "สตูล", "สมุทรปราการ",
  "สมุทรสงคราม", "สมุทรสาคร", "สระแก้ว", "สระบุรี", "สิงห์บุรี", "สุโขทัย", "สุพรรณบุรี", "สุราษฎร์ธานี", "สุรินทร์", "หนองคาย",
  "หนองบัวลำภู", "อ่างทอง", "อำนาจเจริญ", "อุตรดิตถ์", "อุดรธานี", "อุทัยธานี", "อุบลราชธานี",
];

export const GENRES = [
  { id: "game", en: "Game", th: "เกม" },
  { id: "website", en: "Website / App", th: "เว็บ / แอป" },
  { id: "iot", en: "IoT / Hardware", th: "IoT / ฮาร์ดแวร์" },
  { id: "ai", en: "AI / Data", th: "AI / ข้อมูล" },
  { id: "idea", en: "Idea", th: "ไอเดีย" },
  { id: "other", en: "Other", th: "อื่น ๆ" },
] as const;

export type CategoryItem = {
  id: string;
  en: string;
  th: string;
  autoSubtitle?: string;
};

export const CATEGORY_GROUPS: readonly { labelEn: string; labelTh: string; items: readonly CategoryItem[] }[] = [
  {
    labelEn: "Event",
    labelTh: "กิจกรรม",
    items: [{ id: "event:special-2026", en: "X'mas Party", th: "X'mas Party", autoSubtitle: "X'mas Party" }],
  },
  {
    labelEn: "Courses",
    labelTh: "คอร์ส",
    items: [
      { id: "course:unity-jam", en: "Unity Game Lab (Term 2)", th: "Unity Game Lab (เทอม 2)", autoSubtitle: "Unity Game Lab (Term 2)" },
      { id: "course:python-101", en: "Hamster Python 101", th: "Hamster Python 101", autoSubtitle: "Hamster Python 101" },
    ],
  },
  {
    labelEn: "Standard",
    labelTh: "ทั่วไป",
    items: [
      { id: "competition", en: "Competition", th: "การแข่งขัน" },
      { id: "game_jam", en: "Game Jam", th: "Game Jam" },
      { id: "ai_camp", en: "AI Camp", th: "AI Camp" },
      { id: "tech_product", en: "Tech Product", th: "ผลิตภัณฑ์เทคโนโลยี" },
      { id: "hall_of_fame", en: "Hall of Fame", th: "Hall of Fame" },
      { id: "other", en: "Other", th: "อื่น ๆ" },
    ],
  },
];

export const LINK_TYPES = [
  { id: "website", en: "Website", th: "เว็บ" },
  { id: "itch", en: "itch.io", th: "itch.io" },
  { id: "steam", en: "Steam", th: "Steam" },
  { id: "github", en: "GitHub", th: "GitHub" },
  { id: "youtube", en: "YouTube", th: "YouTube" },
  { id: "roblox", en: "Roblox", th: "Roblox" },
  { id: "other", en: "Other", th: "อื่น ๆ" },
] as const;

export const PRESET_ROLES = [
  { id: "prog", en: "Code", th: "เขียนโปรแกรม" },
  { id: "design", en: "Design", th: "ออกแบบเกม" },
  { id: "art", en: "Art", th: "ศิลปะ" },
  { id: "audio", en: "Audio", th: "เสียง" },
  { id: "writing", en: "Writing", th: "เนื้อเรื่อง" },
  { id: "lead", en: "Management", th: "บริหารทีม" },
] as const;

export type DirectoryMember = {
  memberId: string;
  name: string;
  nickname: string;
  username: string;
  discord: string;
  hue: number;
};

export const MOCK_DIRECTORY: readonly DirectoryMember[] = [
  { memberId: "m-101", name: "Narin Chaiyawat", nickname: "Beam", username: "beamdev", discord: "beam#2041", hue: 198 },
  { memberId: "m-102", name: "Pimchanok Srisai", nickname: "Pim", username: "pimart", discord: "pim_s", hue: 332 },
  { memberId: "m-103", name: "Kittipat Rattana", nickname: "Ton", username: "ton_sfx", discord: "tonaudio", hue: 28 },
  { memberId: "m-104", name: "Suphakorn Wattana", nickname: "Ohm", username: "ohmiot", discord: "ohm_hw", hue: 146 },
  { memberId: "m-105", name: "Chayanit Boonmee", nickname: "Fah", username: "fahwrites", discord: "fah.b", hue: 262 },
  { memberId: "m-106", name: "Tanawat Kerdpol", nickname: "Bank", username: "bank3d", discord: "bank_k", hue: 215 },
  { memberId: "m-107", name: "Waranya Somboon", nickname: "Mook", username: "mookui", discord: "mook_ui", hue: 12 },
  { memberId: "m-108", name: "Jirayu Phongsri", nickname: "Jay", username: "jayml", discord: "jay_ai", hue: 175 },
  { memberId: "m-109", name: "Nattapong Prasert", nickname: "Nut", username: "nutcode", discord: "nut_p", hue: 244 },
  { memberId: "m-110", name: "Siriporn Kaewta", nickname: "Ploy", username: "ployfx", discord: "ploy_k", hue: 304 },
  { memberId: "m-111", name: "Pacharapol Lim", nickname: "Pete", username: "petegame", discord: "pete_l", hue: 46 },
  { memberId: "m-112", name: "Kanyawee Thongchai", nickname: "Mint", username: "mintpixel", discord: "mint_t", hue: 162 },
  { memberId: "m-113", name: "Ratchanon Suwan", nickname: "Boss", username: "bossnet", discord: "boss_s", hue: 205 },
  { memberId: "m-114", name: "Thanaporn Sukhum", nickname: "Fern", username: "fernux", discord: "fern_s", hue: 348 },
  { memberId: "m-115", name: "Wachirawit Boon", nickname: "Win", username: "winshader", discord: "win_b", hue: 278 },
  { memberId: "m-116", name: "Arisa Pongpan", nickname: "Ice", username: "iceweb", discord: "ice_p", hue: 186 },
  { memberId: "m-117", name: "Sorawit Maneerat", nickname: "Folk", username: "folkqa", discord: "folk_m", hue: 92 },
  { memberId: "m-118", name: "Pattarawadee Nil", nickname: "Nana", username: "nana2d", discord: "nana_n", hue: 318 },
  { memberId: "m-119", name: "Kritin Vorapong", nickname: "Krit", username: "kritcpp", discord: "krit_v", hue: 226 },
  { memberId: "m-120", name: "Nicha Charoen", nickname: "Nicha", username: "nichapm", discord: "nicha_c", hue: 18 },
];

export const CURRENT_USER = { memberId: "me", name: "Sakana (You)", nameTh: "Sakana (คุณ)", hue: 174 };
export const MAX_COVER_BYTES = 2_000_000;
export const MAX_VIDEO_BYTES = 30_000_000;
export const MAX_GALLERY = 5;
export const MAX_TOOLS = 30;
export const MAX_LINKS = 5;
export const MAX_ROLES = 20;
export const MAX_TEAMMATES = 19;

export const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
export const VIDEO_MIMES = ["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo", "video/x-matroska", "video/x-m4v"];
export const VIDEO_EXTS = [".mp4", ".webm", ".mov", ".m4v", ".avi", ".mkv"];

export type UploadLang = "en" | "th";

export const UPLOAD_I18N = {
  en: {
    fillSample: "Fill sample",
    dupSimBtn: "Sim dup",
    reset: "Reset",
    previewBtn: "Preview",
    pageTitle: "Post a project",
    livePreview: "Proof",
    pvPage: "Project",
    pvCard: "Card",
    steps: ["Terms", "Info", "Media", "Team", "Post"],
    back: "Back",
    next: "Continue",
    submit: "Submit project",
    edit: "Edit",
    remove: "Remove",
    add: "Add",
    required: "Required",
    optional: "Optional",
    s1Title: "Quick start",
    ruleChips: ["Leader submits once", "Teammates confirm later", "Public page, private email"],
    leaderToggle: "I am the team leader",
    leaderHint: "Only one person submits per project.",
    ageLabel: "Your age",
    ageAdult: "20+",
    ageMinor: "Under 20",
    guardianLabel: "A parent or guardian approved this upload.",
    guardianNote: "Under 10? Submit with a parent.",
    visPubLabel: "Everyone sees",
    visPubChips: ["Title", "Media", "School", "Province", "Team roles", "Links"],
    visPrivLabel: "Staff only",
    visPrivChips: ["Email", "Phone", "Account ID"],
    visFoot: "Edit or remove anytime in My Projects.",
    termsToggle: "Read full PDPA terms",
    termsClauses: [
      "1. Original work created by you or your listed team.",
      "2. Title, tagline, media, school, province, and credits are public.",
      "3. Account email and phone stay private for moderation.",
      "4. Creators under 20 have parent or guardian consent.",
      "5. Uploaded media may be resized for web playback.",
      "6. Invited teammates start as pending confirmation.",
      "7. Staff may remove entries violating safety or copyright.",
      "8. Team leaders can edit or withdraw from My Projects.",
      "9. Similar titles are checked to avoid duplicates.",
    ],
    errLeader: "Confirm you are the team leader.",
    errGuardian: "Confirm parent or guardian approval.",
    s2Title: "Info",
    lblTitle: "Title",
    phTitle: "Orbital Noodle Express",
    lblGenre: "Genre",
    phSelect: "Select",
    lblGenreOther: "Custom genre",
    lblCategory: "Origin",
    lblSubtitle: "Event or course",
    phSubtitle: "Hamster Game Jam 2026",
    autoChip: "Auto",
    lblShortDesc: "Tagline",
    phShortDesc: "One sentence on what it does.",
    discSchool: "School & province",
    lblSchool: "School",
    phSchool: "Triam Udom Suksa School",
    lblProvince: "Province",
    phProvince: "77 Thai provinces",
    discMore: "More details",
    lblDesc: "Description",
    plainChip: "Plain text",
    phDesc: "How you built it and key features.",
    lblTools: "Tools",
    phTools: "Godot, React... (Enter)",
    lblLinks: "Links",
    addLink: "Add link",
    phUrl: "https://...",
    lblPeriod: "Build dates",
    lblFrom: "Start",
    lblTo: "Finish",
    errRequired: "Required.",
    errTitleLen: "Max 120 chars.",
    errShortLen: "Max 150 chars.",
    errDescLen: "Max 600 chars.",
    errProvince: "Pick one of the 77 Thai provinces.",
    errUrl: "Use http:// or https:// URL.",
    errRoblox: "Roblox links must use roblox.com or ro.blox.com.",
    errPeriod: "Start must be before finish.",
    errToolsMax: "Max 30 tools.",
    s3Title: "Media",
    lblCover: "Cover",
    dropCoverPre: "Drop cover or ",
    dropBrowse: "browse",
    lblVideo: "Video",
    dropVideoPre: "Drop video or ",
    lblGallery: "Gallery",
    addSlot: "+ Add",
    errCoverReq: "Cover required.",
    errVideoReq: "Video required.",
    errImgType: "Use JPG, PNG, WebP, or GIF.",
    errImgSize: "Max 2 MB.",
    errVidType: "Use MP4, MOV, WebM, M4V, AVI, or MKV.",
    errVidSize: "Max 30 MB.",
    errGalMax: "Max 5 gallery images.",
    s4Title: "Team",
    leaderBadge: "Leader",
    pendingBadge: "Pending",
    setLeader: "Leader",
    phCustomRole: "Custom role...",
    lblAddMembers: "Invite teammates",
    phSearchMember: "Search name, @user, Discord...",
    noMatches: "No match.",
    alreadyAdded: "Added",
    discTeamMore: "Team name & note",
    lblTeamName: "Team name",
    phTeamName: "Studio Mee-Krob",
    lblContribution: "Your contribution",
    phContribution: "What you built.",
    errTeamMax: "Max 19 teammates.",
    s5Title: "Quick check, then publish.",
    revInfo: "Info",
    revFiles: "Media",
    revTeam: "Team",
    revNone: "None",
    dupText: "Similar project already exists",
    dupContinue: "It's different, continue",
    dupCleared: "Confirmed as separate project.",
    dupEditTitle: "Change title",
    dupJoin: "Join that team",
    dupJoinSent: "Join request sent.",
    acceptedLabel: "This is our work. All info is true.",
    errAccepted: "Tick this box to submit.",
    doneTitle: "Project submitted",
    pendingCount: (n: number) => `${n} teammate${n === 1 ? "" : "s"} pending OK`,
    lblSubKey: "Reference ID",
    lblShareUrl: "Share link",
    copy: "Copy link",
    copied: "Copied",
    receiptToggle: "Receipt details",
    newSub: "Upload another",
    backToReview: "Back",
    pvUntitled: "Untitled project",
    pvNoTagline: "Tagline preview",
    pvNoMedia: "Drop cover or video",
    pvDescTitle: "About",
    pvToolsTitle: "Tools",
    pvLinksTitle: "Links",
    pvSourceTitle: "Source",
    pvTeamTitle: "Team",
    pvClip: "Video",
    genrePlaceholder: "Genre",
    closePreview: "Close preview",
    protoTools: "Prototype tools",
    uploadSteps: "Upload steps",
    previewMode: "Preview mode",
    moveLeft: "Move left",
    moveRight: "Move right",
  },
  th: {
    fillSample: "กรอกตัวอย่าง",
    dupSimBtn: "จำลองซ้ำ",
    reset: "ล้าง",
    previewBtn: "ตัวอย่าง",
    pageTitle: "ส่งผลงาน",
    livePreview: "ตัวอย่าง",
    pvPage: "โปรเจกต์",
    pvCard: "การ์ด",
    steps: ["ข้อตกลง", "ข้อมูล", "สื่อ", "ทีม", "ส่ง"],
    back: "ย้อนกลับ",
    next: "ถัดไป",
    submit: "ส่งผลงาน",
    edit: "แก้ไข",
    remove: "ลบ",
    add: "เพิ่ม",
    required: "จำเป็น",
    optional: "ไม่บังคับ",
    s1Title: "เริ่มต้น",
    ruleChips: ["หัวหน้าทีมส่งคนเดียว", "เพื่อนกดยืนยันทีหลัง", "หน้าสาธารณะ อีเมลส่วนตัว"],
    leaderToggle: "ฉันเป็นหัวหน้าทีม",
    leaderHint: "ส่งหนึ่งครั้งต่อหนึ่งโปรเจกต์",
    ageLabel: "อายุของคุณ",
    ageAdult: "20 ปีขึ้นไป",
    ageMinor: "ต่ำกว่า 20 ปี",
    guardianLabel: "ผู้ปกครองอนุญาตให้ส่งผลงานนี้แล้ว",
    guardianNote: "ต่ำกว่า 10 ปี ให้ผู้ปกครองส่งด้วย",
    visPubLabel: "ทุกคนเห็น",
    visPubChips: ["ชื่อผลงาน", "ไฟล์สื่อ", "โรงเรียน", "จังหวัด", "หน้าที่ทีม", "ลิงก์"],
    visPrivLabel: "ทีมงานเท่านั้น",
    visPrivChips: ["อีเมล", "เบอร์โทร", "รหัสบัญชี"],
    visFoot: "แก้ไขหรือลบได้ตลอดที่หน้าผลงานของฉัน",
    termsToggle: "อ่านข้อตกลง PDPA ฉบับเต็ม",
    termsClauses: [
      "1. ผลงานสร้างโดยคุณหรือทีมที่ระบุและมีสิทธิ์ใช้งานสื่อ",
      "2. ชื่อ คำอธิบาย สื่อ โรงเรียน จังหวัด และทีมแสดงแบบสาธารณะ",
      "3. อีเมลและเบอร์โทรบัญชีใช้ติดต่อโดยทีมงานเท่านั้น",
      "4. ผู้ส่งอายุต่ำกว่า 20 ปีได้รับความยินยอมจากผู้ปกครอง",
      "5. สื่อที่อัปโหลดอาจถูกปรับขนาดเพื่อการเล่นบนเว็บ",
      "6. เพื่อนร่วมทีมที่เชิญจะขึ้นสถานะรอยืนยัน",
      "7. ทีมงานลบผลงานที่ละเมิดกฎหรือลิขสิทธิ์ได้",
      "8. หัวหน้าทีมแก้ไขหรือถอนผลงานได้จากหน้าโปรเจกต์ของฉัน",
      "9. ระบบตรวจชื่อที่คล้ายกันเพื่อลดการส่งซ้ำ",
    ],
    errLeader: "กรุณายืนยันว่าคุณเป็นหัวหน้าทีม",
    errGuardian: "กรุณายืนยันการอนุญาตจากผู้ปกครอง",
    s2Title: "ข้อมูล",
    lblTitle: "ชื่อโปรเจกต์",
    phTitle: "Orbital Noodle Express",
    lblGenre: "ประเภท",
    phSelect: "เลือก",
    lblGenreOther: "ระบุประเภท",
    lblCategory: "ที่มา",
    lblSubtitle: "ชื่อกิจกรรมหรือคอร์ส",
    phSubtitle: "Hamster Game Jam 2026",
    autoChip: "อัตโนมัติ",
    lblShortDesc: "คำอธิบายสั้น",
    phShortDesc: "สรุปผลงานใน 1 ประโยค",
    discSchool: "โรงเรียนและจังหวัด",
    lblSchool: "โรงเรียน",
    phSchool: "โรงเรียนเตรียมอุดมศึกษา",
    lblProvince: "จังหวัด",
    phProvince: "77 จังหวัด",
    discMore: "รายละเอียดเพิ่มเติม",
    lblDesc: "เกี่ยวกับโปรเจกต์",
    plainChip: "ข้อความธรรมดา",
    phDesc: "วิธีสร้างและจุดเด่น",
    lblTools: "เครื่องมือ",
    phTools: "Godot, React... (Enter)",
    lblLinks: "ลิงก์",
    addLink: "เพิ่มลิงก์",
    phUrl: "https://...",
    lblPeriod: "ช่วงเวลาทำ",
    lblFrom: "เริ่ม",
    lblTo: "เสร็จ",
    errRequired: "จำเป็นต้องกรอก",
    errTitleLen: "ไม่เกิน 120 ตัวอักษร",
    errShortLen: "ไม่เกิน 150 ตัวอักษร",
    errDescLen: "ไม่เกิน 600 ตัวอักษร",
    errProvince: "เลือกจาก 77 จังหวัดของไทย",
    errUrl: "ต้องขึ้นต้นด้วย http:// หรือ https://",
    errRoblox: "ลิงก์ Roblox ต้องเป็น roblox.com หรือ ro.blox.com",
    errPeriod: "วันเริ่มต้องไม่เกินวันเสร็จ",
    errToolsMax: "สูงสุด 30 รายการ",
    s3Title: "สื่อ",
    lblCover: "ภาพปก",
    dropCoverPre: "วางภาพปก หรือ ",
    dropBrowse: "เลือกไฟล์",
    lblVideo: "วิดีโอ",
    dropVideoPre: "วางวิดีโอ หรือ ",
    lblGallery: "แกลเลอรี",
    addSlot: "+ เพิ่ม",
    errCoverReq: "ต้องมีภาพปก",
    errVideoReq: "ต้องมีวิดีโอ",
    errImgType: "รองรับ JPG, PNG, WebP, GIF",
    errImgSize: "ไม่เกิน 2 MB",
    errVidType: "รองรับ MP4, MOV, WebM, M4V, AVI, MKV",
    errVidSize: "ไม่เกิน 30 MB",
    errGalMax: "สูงสุด 5 รูป",
    s4Title: "ทีม",
    leaderBadge: "หัวหน้า",
    pendingBadge: "รอยืนยัน",
    setLeader: "หัวหน้าทีม",
    phCustomRole: "หน้าที่อื่น...",
    lblAddMembers: "เชิญเพื่อนร่วมทีม",
    phSearchMember: "ค้นหาชื่อ, @user, Discord...",
    noMatches: "ไม่พบ",
    alreadyAdded: "เพิ่มแล้ว",
    discTeamMore: "ชื่อทีมและส่วนที่ทำ",
    lblTeamName: "ชื่อทีม",
    phTeamName: "Studio Mee-Krob",
    lblContribution: "ส่วนที่คุณทำ",
    phContribution: "สรุปหน้าที่ของคุณ",
    errTeamMax: "สูงสุด 19 คน",
    s5Title: "เช็กสั้น ๆ แล้วส่งได้เลย",
    revInfo: "ข้อมูล",
    revFiles: "สื่อ",
    revTeam: "ทีม",
    revNone: "ไม่มี",
    dupText: "พบชื่อผลงานที่คล้ายกัน",
    dupContinue: "คนละงาน ไปต่อ",
    dupCleared: "ยืนยันว่าเป็นคนละผลงานแล้ว",
    dupEditTitle: "แก้ชื่อ",
    dupJoin: "ขอเข้าทีมนั้น",
    dupJoinSent: "ส่งคำขอเข้าร่วมแล้ว",
    acceptedLabel: "ผลงานนี้เป็นของทีมเรา และข้อมูลจริงทั้งหมด",
    errAccepted: "ติ๊กช่องนี้ก่อนส่งผลงาน",
    doneTitle: "ส่งผลงานเรียบร้อย",
    pendingCount: (n: number) => `เพื่อน ${n} คนรอยืนยัน`,
    lblSubKey: "รหัสอ้างอิง",
    lblShareUrl: "ลิงก์ผลงาน",
    copy: "คัดลอกลิงก์",
    copied: "คัดลอกแล้ว",
    receiptToggle: "รายละเอียดใบเสร็จ",
    newSub: "ส่งงานเพิ่ม",
    backToReview: "กลับ",
    pvUntitled: "ยังไม่มีชื่อ",
    pvNoTagline: "ตัวอย่างคำอธิบายสั้น",
    pvNoMedia: "วางภาพปกหรือวิดีโอ",
    pvDescTitle: "รายละเอียด",
    pvToolsTitle: "เครื่องมือ",
    pvLinksTitle: "ลิงก์",
    pvSourceTitle: "ที่มา",
    pvTeamTitle: "ทีม",
    pvClip: "วิดีโอ",
    genrePlaceholder: "ประเภท",
    closePreview: "ปิดตัวอย่าง",
    protoTools: "เครื่องมือทดสอบ",
    uploadSteps: "ขั้นตอนการส่ง",
    previewMode: "โหมดตัวอย่าง",
    moveLeft: "เลื่อนซ้าย",
    moveRight: "เลื่อนขวา",
  },
} as const;

export type UploadCopy = (typeof UPLOAD_I18N)["en"] | (typeof UPLOAD_I18N)["th"];

export type UploadMediaFile = {
  name: string;
  size: number;
  type: string;
  url: string;
  poster?: string;
  synthetic?: boolean;
};

export type UploadLink = {
  type: string;
  url: string;
};

export type UploadMember = {
  memberId: string;
  name: string;
  nickname: string;
  username: string;
  hue: number;
  roles: string[];
  pending: boolean;
};

export type UploadForm = {
  consent: boolean;
  leaderCheck: boolean;
  ageGroup: "20+" | "under20";
  guardianOk: boolean;
  title: string;
  genre: string;
  genreOther: string;
  category: string;
  subtitle: string;
  school: string;
  province: string;
  shortDescription: string;
  description: string;
  tools: string[];
  links: UploadLink[];
  periodFrom: string;
  periodTo: string;
  cover: UploadMediaFile | null;
  video: UploadMediaFile | null;
  images: UploadMediaFile[];
  teamName: string;
  leader: string;
  myRoles: string[];
  myContribution: string;
  members: UploadMember[];
  accepted: boolean;
};

export function createEmptyUploadForm(): UploadForm {
  return {
    consent: false,
    leaderCheck: false,
    ageGroup: "20+",
    guardianOk: false,
    title: "",
    genre: "",
    genreOther: "",
    category: "",
    subtitle: "",
    school: "",
    province: "",
    shortDescription: "",
    description: "",
    tools: [],
    links: [{ type: "website", url: "" }],
    periodFrom: "",
    periodTo: "",
    cover: null,
    video: null,
    images: [],
    teamName: "",
    leader: "me",
    myRoles: [],
    myContribution: "",
    members: [],
    accepted: false,
  };
}

export function getCategoryMeta(id: string): CategoryItem | null {
  for (const g of CATEGORY_GROUPS) {
    for (const it of g.items) {
      if (it.id === id) return it;
    }
  }
  return null;
}

export const isAutoCategory = (id: string) => id.startsWith("event:") || id.startsWith("course:");

export const fmtBytes = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)} MB` : n >= 1_000 ? `${Math.round(n / 1_000)} KB` : `${n} B`;

export const makeUuid = () => {
  if (typeof window !== "undefined" && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
};

const hasExt = (name: string, exts: string[]) => exts.some((e) => (name || "").toLowerCase().endsWith(e));

export function validateUploadUrl(raw: string, type: string, copy: UploadCopy): string | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return copy.errUrl;
    if (type === "roblox" && !/^(.*\.)?(roblox\.com|ro\.blox\.com)$/i.test(u.hostname)) {
      return copy.errRoblox;
    }
    return null;
  } catch {
    return copy.errUrl;
  }
}

export function validateImageFile(file: File, copy: UploadCopy): string | null {
  if (!IMAGE_MIMES.includes(file.type) && !hasExt(file.name, IMAGE_EXTS)) return copy.errImgType;
  if (!file.size || file.size > MAX_COVER_BYTES) return copy.errImgSize;
  return null;
}

export function validateVideoFile(file: File, copy: UploadCopy): string | null {
  if (!VIDEO_MIMES.includes(file.type) && !hasExt(file.name, VIDEO_EXTS)) return copy.errVidType;
  if (!file.size || file.size > MAX_VIDEO_BYTES) return copy.errVidSize;
  return null;
}

export function safeHostname(raw: string): string {
  try {
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return raw;
  }
}

export function makeCanvasBlob(label: string, bg1: string, bg2: string, accent: string): Promise<Blob | null> {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 360;
  const ctx = c.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  const g = ctx.createLinearGradient(0, 0, 640, 360);
  g.addColorStop(0, bg1);
  g.addColorStop(1, bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 360);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 592, 312);
  ctx.fillStyle = accent;
  ctx.fillRect(48, 250, 120, 5);
  ctx.fillStyle = "#FAF9F6";
  ctx.font = "600 28px system-ui, sans-serif";
  ctx.fillText(label, 48, 232);
  return new Promise((res) => c.toBlob(res, "image/png"));
}
