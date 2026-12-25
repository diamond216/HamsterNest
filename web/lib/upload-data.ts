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
    lblStory: "Description",
    storySpec: "Plain text · 600",
    phStory: "How you built it and what makes it fun.",
    descGuide: "Share what it does, how you built it, key features or controls, and what you learned.",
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
    tmNameTeam: "+ Name team",
    tmPhTeamName: "Team name (optional)",
    tmAddMember: "+ Add teammate",
    tmDone: "Done",
    tmPhSearch: "Name, @user, or Discord",
    tmMaxCap: (n: number) => `${n}/19 added`,
    tmConfirmed: "Confirmed",
    tmWaiting: "Waiting",
    tmSetLeader: "Make leader",
    tmEdit: "Edit",
    tmAddRole: "+ Role",
    tmNoRoles: "No roles yet",
    tmAddContrib: "+ Add what you built",
    tmEditContrib: "Your contribution",
    tmPhContrib: "Short note on what you built (max 500)...",
    tmSoloNote: "Working solo? You are ready to publish, or add up to 19 teammates anytime.",
    tmLayoutRows: "Roster rows",
    tmLayoutGrid: "Avatar grid",
    tmLayoutLabel: "Team layout",
    tmRemoveAria: (name: string) => `Remove ${name}`,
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
    visPubLabel: "Everyone sees",
    visPubChips: ["Title", "Media", "School", "Province", "Team roles", "Links"],
    visPrivLabel: "Staff only",
    visPrivChips: ["Email", "Phone", "Account ID"],
    acceptedLabel: "This is our work. All info is true.",
    termsToggle: "Terms and Services",
    termsClauses: [
      {
        title: "Data Controller",
        body: [
          "X-Bis (Thailand) Co., Ltd. (Hamster Hub)",
          "Email hamzterhub@gmail.com",
          "Address 293 Chatkaew Village, Soi 11, Khlong Chan, Bang Kapi, Bangkok 10240",
        ],
      },
      {
        title: "Data Collected and Purpose",
        body: [
          "The information you enter and files you upload on this page, including project title, category, origin, description, tools used, links, build period, school, province, cover image, additional images, video, team name, and member names with roles, are collected to store and display your project, verify accuracy, and contact you when necessary.",
        ],
      },
      {
        title: "Copyright and Your Representation",
        body: [
          "You retain copyright in the work you create and may use it elsewhere.",
          "You represent that your project and the contents of your files (images, audio, music, fonts, code, models, AI-generated images or audio, etc.) are yours or that you have the lawful right to use them, do not infringe others' rights, and contain no illegal content or malicious software.",
          "For collaborative work, you must accurately credit all contributors and obtain their permission before submitting.",
        ],
      },
      {
        title: "License to Display and Publish",
        body: [
          "You grant the organizer a non-exclusive, royalty-free license to copy and display your project and accompanying metadata on the Hamster Nest website, your and your teammates' profiles, and Hamster Hub promotional materials to showcase learning outcomes and promote the program. The organizer will credit you using your profile display name.",
          "This license does not cover disclosing your real name, age, or identifiable image or voice. The organizer will request separate consent when required.",
        ],
      },
      {
        title: "Who Can See Your Data",
        body: [
          "Published projects are visible to website visitors. Other details such as school, province, and contact information are accessible only to relevant staff. Data may be stored with service providers such as Google, Cloudflare, Vercel, and MongoDB, which may be located outside Thailand.",
        ],
      },
      {
        title: "Retention Period",
        body: [
          "Your project and accompanying data are kept until you request deletion or ask to stop publishing. Upon receiving your request, the organizer will remove the content from channels it manages within a reasonable time, but cannot recall copies already saved or redistributed by others.",
        ],
      },
      {
        title: "Your Rights",
        body: [
          "You may request access to and a copy of your data, request correction, deletion, objection, or restriction of use, and withdraw consent by contacting hamzterhub@gmail.com with your name and project title. The organizer may verify your identity before acting. Withdrawal does not affect actions already taken before withdrawal.",
        ],
      },
      {
        title: "Users Under 20 Years Old",
        body: [
          "You must read this notice together with a parent or guardian and obtain their acknowledgment before accepting. Clicking accept constitutes the submitter's representation that you have done so.",
        ],
      },
      {
        title: "What This Consent Does Not Cover",
        body: [
          "Submitting a project is not subscribing to marketing communications and is not consent to use your data for purposes other than those stated here. If the organizer wishes to use it for another purpose, it will request separate consent.",
          "Do not enter health data, religion, national ID numbers, or other people's personal data in text fields.",
        ],
      },
    ],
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
    errAccepted: "Tick this box to publish.",
    doneTitle: "Project published",
    pendingCount: (n: number) => `${n} teammate${n === 1 ? "" : "s"} pending OK`,
    copyLink: "Copy link",
    copied: "Copied",
    uploadAnother: "Upload another",
    backToEdit: "Back to studio",
    receiptDetails: "Receipt details",
    refId: "Reference ID",
    moveLeft: "Move left",
    moveRight: "Move right",
    publishedEyebrow: "Live - Public",
    publishedH1: "Your project is live",
    viewProject: "View project page",
    copyAction: "Copy",
    shareLabel: "Share",
    discord: "Discord",
    line: "LINE",
    xShare: "X",
    qr: "QR code",
    saveQr: "Save QR PNG",
    trust: "Edit or hide anytime in My Projects.",
    playClip: "Play clip",
    stopClip: "Pause clip",
    justNow: "Just now",
    teamHead: (confirmed: number, total: number) => `Team - ${confirmed} of ${total} confirmed`,
    leaderTag: "Leader",
    waitingTag: "Waiting",
    copyInvite: "Copy invite",
    editProject: "Edit project",
    postAnother: "Post another",
    publishedAt: "Published",
    copyId: "Copy ID",
    jsonToggle: "JSON payload",
    toastLink: "Project link copied",
    toastDiscord: (title: string) => `"${title}" copied for Discord`,
    toastInvite: (name: string) => `Copied invite link for ${name}`,
    toastQr: "QR image saved",
    qrAria: "QR code for project link",
    shareAria: "Share and actions",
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
    lblStory: "รายละเอียด",
    storySpec: "ข้อความธรรมดา · 600",
    phStory: "เล่าวิธีสร้างและจุดเด่นของผลงาน",
    descGuide: "เล่าว่าผลงานทำอะไรได้ สร้างอย่างไร ปุ่มควบคุมหรือฟีเจอร์หลัก และสิ่งที่ได้เรียนรู้",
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
    tmNameTeam: "+ ตั้งชื่อทีม",
    tmPhTeamName: "ชื่อทีม (ไม่บังคับ)",
    tmAddMember: "+ เพิ่มเพื่อน",
    tmDone: "เสร็จ",
    tmPhSearch: "ค้นหาชื่อ, @user, Discord",
    tmMaxCap: (n: number) => `เพิ่มแล้ว ${n}/19`,
    tmConfirmed: "ยืนยันแล้ว",
    tmWaiting: "รอยืนยัน",
    tmSetLeader: "ตั้งเป็นหัวหน้า",
    tmEdit: "แก้ไข",
    tmAddRole: "+ หน้าที่",
    tmNoRoles: "ยังไม่ระบุหน้าที่",
    tmAddContrib: "+ เพิ่มส่วนที่คุณทำ",
    tmEditContrib: "ส่วนที่คุณทำ",
    tmPhContrib: "สรุปสั้น ๆ ว่าคุณทำส่วนไหน (สูงสุด 500)...",
    tmSoloNote: "ทำคนเดียวก็ส่งได้เลย หรือเพิ่มเพื่อนร่วมทีมได้สูงสุด 19 คน",
    tmLayoutRows: "แถวรายชื่อ",
    tmLayoutGrid: "ตารางย่อ",
    tmLayoutLabel: "รูปแบบทีม",
    tmRemoveAria: (name: string) => `ลบ ${name}`,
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
    visPubLabel: "ทุกคนเห็น",
    visPubChips: ["ชื่อผลงาน", "ไฟล์สื่อ", "โรงเรียน", "จังหวัด", "หน้าที่ทีม", "ลิงก์"],
    visPrivLabel: "ทีมงานเท่านั้น",
    visPrivChips: ["อีเมล", "เบอร์โทร", "รหัสบัญชี"],
    acceptedLabel: "ผลงานนี้เป็นของทีมเรา และข้อมูลจริงทั้งหมด",
    termsToggle: "ข้อตกลงและเงื่อนไขการใช้บริการ",
    termsClauses: [
      {
        title: "ผู้ควบคุมข้อมูล",
        body: [
          "บริษัท เอ็กซ์บิส (ประเทศไทย) จำกัด (Hamster Hub)",
          "อีเมล hamzterhub@gmail.com",
          "ที่อยู่ 293 หมู่บ้านฉัตรแก้ว ซอย 11 แขวงคลองจั่น เขตบางกะปิ กรุงเทพฯ 10240",
        ],
      },
      {
        title: "ข้อมูลที่เก็บและเหตุผล",
        body: [
          "ข้อมูลที่คุณกรอกและไฟล์ที่คุณอัปโหลดในหน้านี้ ได้แก่ ชื่อโปรเจกต์ ประเภท ที่มาของผลงาน คำอธิบาย เครื่องมือที่ใช้ ลิงก์ ช่วงเวลาที่ทำ โรงเรียน จังหวัด ภาพปก รูปเพิ่มเติม วิดีโอ ชื่อทีม และรายชื่อพร้อมหน้าที่ของสมาชิก เก็บเพื่อบันทึกและแสดงผลงานของคุณ ตรวจสอบความถูกต้อง และติดต่อกลับเมื่อจำเป็น",
        ],
      },
      {
        title: "ลิขสิทธิ์และการรับรองของคุณ",
        body: [
          "คุณยังเป็นเจ้าของลิขสิทธิ์ในผลงานที่สร้างเอง และนำไปใช้ที่อื่นได้",
          "คุณรับรองว่าผลงานและเนื้อหาในไฟล์ (ภาพ เสียง เพลง ฟอนต์ โค้ด โมเดล ภาพหรือเสียงที่สร้างด้วย AI ฯลฯ) เป็นของคุณหรือคุณมีสิทธิ์ใช้ถูกต้อง ไม่ละเมิดสิทธิ์ของผู้อื่น และไม่มีเนื้อหาผิดกฎหมายหรือโปรแกรมประสงค์ร้าย",
          "หากเป็นผลงานร่วม ต้องระบุผู้ร่วมทำตามความเป็นจริง และได้รับอนุญาตจากผู้ร่วมทำก่อนส่ง",
        ],
      },
      {
        title: "การอนุญาตให้แสดงและเผยแพร่ผลงาน",
        body: [
          "คุณอนุญาตให้ผู้จัดทำสำเนาและแสดงผลงานกับข้อมูลประกอบผลงานบนเว็บไซต์ Hamster Nest โปรไฟล์ของคุณและเพื่อนร่วมทีม และสื่อประชาสัมพันธ์ของ Hamster Hub เพื่อแสดงผลงานการเรียนรู้และประชาสัมพันธ์ โดยไม่ผูกขาดและไม่มีค่าตอบแทน ผู้จัดจะให้เครดิตตามชื่อที่แสดงบนโปรไฟล์",
          "การอนุญาตนี้ไม่ครอบคลุมการเปิดเผยชื่อจริง อายุ ภาพหรือเสียงที่ระบุตัวบุคคลได้ ผู้จัดจะขอความยินยอมแยกต่างหากเมื่อจำเป็น",
        ],
      },
      {
        title: "ใครเห็นข้อมูลบ้าง",
        body: [
          "ผลงานที่เผยแพร่แล้วเปิดให้ผู้เข้าชมเว็บไซต์เห็นได้ ส่วนข้อมูลอื่น เช่น โรงเรียน จังหวัด และการติดต่อ เข้าถึงได้เฉพาะทีมงานที่เกี่ยวข้อง ข้อมูลอาจเก็บไว้กับผู้ให้บริการ เช่น Google, Cloudflare, Vercel และ MongoDB ซึ่งอาจอยู่ต่างประเทศ",
        ],
      },
      {
        title: "ระยะเวลาเก็บ",
        body: [
          "เก็บผลงานและข้อมูลประกอบไว้จนกว่าคุณขอลบหรือขอให้หยุดเผยแพร่ เมื่อได้รับคำขอ ผู้จัดจะนำเนื้อหาออกจากช่องทางที่ผู้จัดดูแลภายในระยะเวลาที่เหมาะสม แต่อาจเรียกคืนสำเนาที่บุคคลอื่นบันทึกหรือเผยแพร่ต่อไปแล้วไม่ได้",
        ],
      },
      {
        title: "สิทธิ์ของคุณ",
        body: [
          "ขอเข้าถึงและรับสำเนา แก้ไข ลบ คัดค้านหรือระงับการใช้ข้อมูล และถอนความยินยอมได้ โดยติดต่อ hamzterhub@gmail.com พร้อมแจ้งชื่อและชื่อผลงาน ผู้จัดอาจตรวจสอบตัวตนก่อนดำเนินการ การถอนไม่กระทบสิ่งที่ทำไปแล้วก่อนถอน",
        ],
      },
      {
        title: "ผู้ที่อายุต่ำกว่า 20 ปี",
        body: [
          "ต้องอ่านข้อความนี้ร่วมกับผู้ปกครอง และให้ผู้ปกครองรับทราบก่อนกดยอมรับ การกดยอมรับถือเป็นคำรับรองของผู้ส่งผลงาน",
        ],
      },
      {
        title: "สิ่งที่ไม่ใช่การยินยอม",
        body: [
          "การส่งผลงานไม่ใช่การสมัครรับข่าวสารการตลาด และไม่ใช่ความยินยอมให้ใช้ข้อมูลเพื่อเรื่องอื่นนอกเหนือจากที่ระบุไว้ หากผู้จัดจะใช้เพื่อวัตถุประสงค์อื่น จะขอความยินยอมแยกต่างหาก",
          "อย่าใส่ข้อมูลสุขภาพ ศาสนา เลขบัตรประชาชน หรือข้อมูลส่วนตัวของผู้อื่นในช่องข้อความ",
        ],
      },
    ],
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
    errAccepted: "ติ๊กช่องนี้ก่อนเผยแพร่",
    doneTitle: "เผยแพร่ผลงานเรียบร้อย",
    pendingCount: (n: number) => `เพื่อน ${n} คนรอยืนยัน`,
    copyLink: "คัดลอกลิงก์",
    copied: "คัดลอกแล้ว",
    uploadAnother: "ส่งงานเพิ่ม",
    backToEdit: "กลับไปแก้ไข",
    receiptDetails: "รายละเอียดใบเสร็จ",
    refId: "รหัสอ้างอิง",
    moveLeft: "เลื่อนซ้าย",
    moveRight: "เลื่อนขวา",
    publishedEyebrow: "เผยแพร่แล้ว - สาธารณะ",
    publishedH1: "ผลงานออนไลน์แล้ว",
    viewProject: "ดูหน้าโปรเจกต์",
    copyAction: "คัดลอก",
    shareLabel: "แชร์",
    discord: "Discord",
    line: "LINE",
    xShare: "X",
    qr: "คิวอาร์โค้ด",
    saveQr: "บันทึก QR PNG",
    trust: "แก้ไขหรือซ่อนได้ตลอดในผลงานของฉัน",
    playClip: "เล่นคลิป",
    stopClip: "หยุดคลิป",
    justNow: "เมื่อสักครู่",
    teamHead: (confirmed: number, total: number) => `ทีม - ยืนยันแล้ว ${confirmed} จาก ${total}`,
    leaderTag: "หัวหน้าทีม",
    waitingTag: "รอยืนยัน",
    copyInvite: "คัดลอกคำเชิญ",
    editProject: "แก้ไขผลงาน",
    postAnother: "ส่งผลงานเพิ่ม",
    publishedAt: "เวลาเผยแพร่",
    copyId: "คัดลอกรหัส",
    jsonToggle: "ข้อมูล JSON",
    toastLink: "คัดลอกลิงก์ผลงานแล้ว",
    toastDiscord: (title: string) => `คัดลอกข้อความ "${title}" สำหรับ Discord แล้ว`,
    toastInvite: (name: string) => `คัดลอกลิงก์เชิญสำหรับ ${name} แล้ว`,
    toastQr: "บันทึกภาพคิวอาร์โค้ดแล้ว",
    qrAria: "คิวอาร์โค้ดสำหรับลิงก์ผลงาน",
    shareAria: "แชร์และจัดการผลงาน",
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
    accepted: false,
  };
}

export function makeProjectSlug(title: string, key: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "");
  return base || `project-${key.slice(0, 8)}`;
}

export function makePublishedIso(d: Date = new Date()): string {
  return new Date(d.getTime() + 7 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, "+07:00");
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


