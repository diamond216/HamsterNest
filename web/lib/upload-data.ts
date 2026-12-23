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
  { id: "game", en: "Game", th: "เกม", dot: "#8C0DCE" },
  { id: "iot", en: "IoT", th: "IoT", dot: "#7AA12E" },
  { id: "website", en: "Web", th: "เว็บ", dot: "#009FC0" },
  { id: "ai", en: "AI", th: "AI", dot: "#D45229" },
  { id: "idea", en: "Idea", th: "ไอเดีย", dot: "#B8883A" },
  { id: "other", en: "Other", th: "อื่น ๆ", dot: "#766D63" },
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
  { id: "lead", en: "Lead", th: "บริหารทีม" },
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

export const CURRENT_USER = { memberId: "me", name: "Sakana (You)", nameTh: "Sakana (คุณ)", hue: 280 };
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

export const UPLOAD_I18N = {
  en: {
    fullPreview: "Preview",
    fullPreviewTitle: "Project page preview",
    closePreview: "Close preview",
    heading: "Drop your project",
    roomGroupLabel: "Room",
    dropCover: "Drop 16:9 cover image",
    dropCoverSub: "JPG, PNG, WebP, GIF · max 2 MB",
    replaceCover: "Replace cover",
    addVideo: "Add showcase video",
    videoSpec: "MP4, MOV, WebM, M4V, AVI, MKV · max 30 MB",
    watchClip: "Clip",
    showCover: "Cover",
    galleryLbl: "Gallery frames",
    addFrame: "+ Frame",
    phTitle: "Project title",
    lblTagline: "Tagline",
    phTagline: "One short line on what your project does...",
    lblGenreOther: "Custom genre",
    lblOrigin: "Origin",
    phSelect: "Select origin",
    lblSubtitle: "Event or course",
    phSubtitle: "e.g. Hamster Game Jam 2026",
    autoChip: "Auto",
    lblStory: "Story",
    storySpec: "Plain text · 600",
    phStory: "How you built it and what makes it fun.",
    secSchool: "School & province",
    lblSchool: "School",
    phSchool: "Triam Udom Suksa School",
    lblProvince: "Province (77)",
    phProvince: "Search Thai province...",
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
    leaderBadge: "Leader",
    pendingBadge: "Pending",
    setLeader: "Leader",
    phCustomRole: "Custom role...",
    add: "Add",
    remove: "Remove",
    lblInvite: "Invite teammates (max 19)",
    phInvite: "Search name, @user, Discord...",
    noMatch: "No match",
    added: "Added",
    lblTeamName: "Team name",
    phTeamName: "Studio Mee-Krob",
    lblContrib: "Your contribution",
    phContrib: "What you worked on",
    required: "Required",
    optional: "Optional",
    leaderToggle: "I am the team leader",
    leaderHint: "One submission per team.",
    ageLabel: "Age",
    ageAdult: "20+",
    ageMinor: "Under 20",
    guardianLabel: "A parent or guardian approved this upload.",
    guardianNote: "Under 10? Submit with a parent.",
    visPubLabel: "Everyone sees",
    visPubChips: ["Title", "Media", "School", "Province", "Team roles", "Links"],
    visPrivLabel: "Staff only",
    visPrivChips: ["Email", "Phone", "Account ID"],
    acceptedLabel: "This is our work. All info is true.",
    termsToggle: "Read full PDPA terms (9 clauses)",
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
    dupText: "Similar project already exists",
    dupJoin: "Join that team",
    dupEdit: "Change title",
    dupContinue: "It's different, continue",
    dupCleared: "Confirmed as separate project.",
    dupJoinSent: "Join request sent.",
    publish: "Publish project",
    errRequired: "Required.",
    errCover: "Add a 16:9 cover image.",
    errVideo: "Add a showcase video.",
    errImgType: "Use JPG, PNG, WebP, or GIF.",
    errImgSize: "Max 2 MB.",
    errVidType: "Use MP4, MOV, WebM, M4V, AVI, or MKV.",
    errVidSize: "Max 30 MB.",
    errGalMax: "Max 5 gallery frames.",
    errProvince: "Pick one of the 77 Thai provinces.",
    errUrl: "Use http:// or https:// URL.",
    errRoblox: "Roblox links must use roblox.com or ro.blox.com.",
    errPeriod: "Start must be before finish.",
    errLeader: "Confirm you are the team leader.",
    errGuardian: "Confirm parent or guardian approval.",
    errAccepted: "Tick this box to publish.",
    doneTitle: "Project published",
    pendingCount: (n: number) => `${n} teammate${n === 1 ? "" : "s"} pending OK`,
    copyLink: "Copy link",
    copied: "Copied",
    uploadAnother: "Upload another",
    backToEdit: "Back to studio",
    receiptDetails: "Receipt details",
    refId: "Reference ID",
    proto: "Prototype",
    fillSample: "Fill sample",
    simDup: "Sim dup",
    reset: "Reset",
    moveLeft: "Move left",
    moveRight: "Move right",
  },
  th: {
    fullPreview: "ดูตัวอย่าง",
    fullPreviewTitle: "ตัวอย่างหน้าโปรเจกต์",
    closePreview: "ปิดตัวอย่าง",
    heading: "วางผลงานของคุณ",
    roomGroupLabel: "หมวด",
    dropCover: "วางภาพปก 16:9",
    dropCoverSub: "JPG, PNG, WebP, GIF · สูงสุด 2 MB",
    replaceCover: "เปลี่ยนภาพปก",
    addVideo: "เพิ่มวิดีโอนำเสนอ",
    videoSpec: "MP4, MOV, WebM, M4V, AVI, MKV · สูงสุด 30 MB",
    watchClip: "วิดีโอ",
    showCover: "ภาพปก",
    galleryLbl: "ภาพแกลเลอรี",
    addFrame: "+ เพิ่มภาพ",
    phTitle: "ชื่อโปรเจกต์",
    lblTagline: "คำอธิบายสั้น",
    phTagline: "สรุปสั้น ๆ ว่าโปรเจกต์นี้ทำอะไร...",
    lblGenreOther: "ระบุประเภท",
    lblOrigin: "ที่มา",
    phSelect: "เลือกที่มา",
    lblSubtitle: "ชื่อกิจกรรมหรือคอร์ส",
    phSubtitle: "เช่น Hamster Game Jam 2026",
    autoChip: "อัตโนมัติ",
    lblStory: "เรื่องราว",
    storySpec: "ข้อความธรรมดา · 600",
    phStory: "เล่าวิธีสร้างและจุดเด่นของผลงาน",
    secSchool: "โรงเรียนและจังหวัด",
    lblSchool: "โรงเรียน",
    phSchool: "โรงเรียนเตรียมอุดมศึกษา",
    lblProvince: "จังหวัด (77)",
    phProvince: "ค้นหาจังหวัด...",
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
    leaderBadge: "หัวหน้า",
    pendingBadge: "รอยืนยัน",
    setLeader: "หัวหน้าทีม",
    phCustomRole: "หน้าที่อื่น...",
    add: "เพิ่ม",
    remove: "ลบ",
    lblInvite: "เชิญเพื่อนร่วมทีม (สูงสุด 19)",
    phInvite: "ค้นหาชื่อ, @user, Discord...",
    noMatch: "ไม่พบ",
    added: "เพิ่มแล้ว",
    lblTeamName: "ชื่อทีม",
    phTeamName: "Studio Mee-Krob",
    lblContrib: "ส่วนที่คุณทำ",
    phContrib: "สรุปหน้าที่ของคุณ",
    required: "จำเป็น",
    optional: "ไม่บังคับ",
    leaderToggle: "ฉันเป็นหัวหน้าทีม",
    leaderHint: "ส่งหนึ่งครั้งต่อหนึ่งโปรเจกต์",
    ageLabel: "อายุ",
    ageAdult: "20 ปีขึ้นไป",
    ageMinor: "ต่ำกว่า 20 ปี",
    guardianLabel: "ผู้ปกครองอนุญาตให้ส่งผลงานนี้แล้ว",
    guardianNote: "ต่ำกว่า 10 ปี ให้ผู้ปกครองส่งด้วย",
    visPubLabel: "ทุกคนเห็น",
    visPubChips: ["ชื่อผลงาน", "ไฟล์สื่อ", "โรงเรียน", "จังหวัด", "หน้าที่ทีม", "ลิงก์"],
    visPrivLabel: "ทีมงานเท่านั้น",
    visPrivChips: ["อีเมล", "เบอร์โทร", "รหัสบัญชี"],
    acceptedLabel: "ผลงานนี้เป็นของทีมเรา และข้อมูลจริงทั้งหมด",
    termsToggle: "อ่านข้อตกลง PDPA ฉบับเต็ม (9 ข้อ)",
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
    dupText: "พบชื่อผลงานที่คล้ายกัน",
    dupJoin: "ขอเข้าทีมนั้น",
    dupEdit: "แก้ชื่อ",
    dupContinue: "คนละงาน ไปต่อ",
    dupCleared: "ยืนยันว่าเป็นคนละผลงานแล้ว",
    dupJoinSent: "ส่งคำขอเข้าร่วมแล้ว",
    publish: "เผยแพร่ผลงาน",
    errRequired: "จำเป็นต้องกรอก",
    errCover: "กรุณาเพิ่มภาพปก 16:9",
    errVideo: "กรุณาเพิ่มวิดีโอนำเสนอ",
    errImgType: "รองรับ JPG, PNG, WebP, GIF",
    errImgSize: "ไม่เกิน 2 MB",
    errVidType: "รองรับ MP4, MOV, WebM, M4V, AVI, MKV",
    errVidSize: "ไม่เกิน 30 MB",
    errGalMax: "สูงสุด 5 รูป",
    errProvince: "เลือกจาก 77 จังหวัดของไทย",
    errUrl: "ต้องขึ้นต้นด้วย http:// หรือ https://",
    errRoblox: "ลิงก์ Roblox ต้องเป็น roblox.com หรือ ro.blox.com",
    errPeriod: "วันเริ่มต้องไม่เกินวันเสร็จ",
    errLeader: "กรุณายืนยันว่าคุณเป็นหัวหน้าทีม",
    errGuardian: "กรุณายืนยันการอนุญาตจากผู้ปกครอง",
    errAccepted: "ติ๊กช่องนี้ก่อนเผยแพร่",
    doneTitle: "เผยแพร่ผลงานเรียบร้อย",
    pendingCount: (n: number) => `เพื่อน ${n} คนรอยืนยัน`,
    copyLink: "คัดลอกลิงก์",
    copied: "คัดลอกแล้ว",
    uploadAnother: "ส่งงานเพิ่ม",
    backToEdit: "กลับไปแก้ไข",
    receiptDetails: "รายละเอียดใบเสร็จ",
    refId: "รหัสอ้างอิง",
    proto: "โปรโตไทป์",
    fillSample: "กรอกตัวอย่าง",
    simDup: "จำลองซ้ำ",
    reset: "ล้าง",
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
  title: string;
  genre: string;
  genreOther: string;
  category: string;
  subtitle: string;
  shortDescription: string;
  description: string;
  school: string;
  province: string;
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
  leaderCheck: boolean;
  ageGroup: "20+" | "under20";
  guardianOk: boolean;
  accepted: boolean;
};

export function createEmptyUploadForm(): UploadForm {
  return {
    title: "",
    genre: "game",
    genreOther: "",
    category: "",
    subtitle: "",
    shortDescription: "",
    description: "",
    school: "",
    province: "",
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
    leaderCheck: false,
    ageGroup: "20+",
    guardianOk: false,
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
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 592, 312);
  ctx.fillStyle = accent;
  ctx.fillRect(48, 250, 128, 6);
  ctx.fillStyle = "#FAF9F6";
  ctx.font = "600 28px system-ui, sans-serif";
  ctx.fillText(label, 48, 232);
  return new Promise((res) => c.toBlob(res, "image/png"));
}
