export type Room = "Game" | "IoT" | "Web";
export type TierId = "platinum" | "diamond" | "gold" | "silver" | "bronze";
export type TierMark = { kind: "badge"; metal: string[] } | { kind: "script" | "ink"; ink: string[] };
export type Tier = { id: TierId; name: string; color: string; note: string; mark: TierMark };
export type Row = [name: string, room: string, maker: string, blurb: string, scribble?: string];
export type Work = {
  id: string; name: string; room: Room; genre: string; maker: string; blurb: string;
  shortDescription?: string; subtitle?: string; originSubtitle?: string; event?: string; scribble?: string;
  tier: TierId; place: number; frames: number; video: string | null; posted: string; favs: number;
  period?: { from: string; to?: string };
  update: { what: string; when: string }; platforms: string[];
  teamName?: string; leader?: string;
  team?: [string, string][]; links?: [string, string][];
  source?: { label: string; url: string; meta?: string };
  description?: string;
};
const TIERS: Tier[] = [
  { id: "platinum", name: "Platinum", color: "#6E8FE0", note: "The 10 works with the most updates and plays this month.", mark: { kind: "badge", metal: ["#E3EAFF", "#9DB4F0", "#5F7FD6"] } },
  { id: "diamond", name: "Diamond", color: "#9EE8F0", note: "Places 11 to 20.", mark: { kind: "script", ink: ["#D8FBFF", "#9EE8F0", "#7FB8FF"] } },
  { id: "gold", name: "Gold", color: "#F2C14E", note: "Places 21 to 30. Most post an update every week or two.", mark: { kind: "ink", ink: ["#FFE58A", "#F5B13D", "#EE7A35"] } },
  { id: "silver", name: "Silver", color: "#C8D0D4", note: "Places 31 to 40.", mark: { kind: "badge", metal: ["#FFFFFF", "#D3DADE", "#A3AEB5"] } },
  { id: "bronze", name: "Bronze", color: "#D99A66", note: "Places 41 to 50, mostly new this term.", mark: { kind: "ink", ink: ["#F7C29A", "#DE8C55", "#B5602F"] } },
];

const ROWS: Record<string, Row[]> = {
  platinum: [
    ["Burrow Knights", "Game", "Pim", "The two-player demo is up. Dig, fight, and get lost underground with a friend."],
    ["WheelSense", "IoT", "Mind", "A soil probe that texts you before your plants get thirsty.", "soil probe, 2 x AA"],
    ["NestBoard", "Web", "Tonkla", "The class noticeboard the whole school now checks before lunch."],
    ["RE//SLASH", "Game", "Phoom.x", "Fast first-person hack-and-slash: parry everything, go Slash Mode with the katana, keep your momentum."],
    ["AquaNode", "IoT", "Bank", "Keeps an eye on the pond so the fish don't have to.", "pond sensor"],
    ["Kernel Docs", "Web", "Earth", "Notes for the computer club, written by the people who got stuck first."],
    ["Moonwheel", "Game", "Ploy", "A slow night-time puzzle about turning the moon one notch at a time."],
    ["Coop Watch", "IoT", "Nan", "Counts the hens in at dusk and shuts the gate.", "coop gate counter"],
  ],
  diamond: [
    ["Tunnel Tales", "Game", "Bas", "A choose-your-path story told through a mole's diary."],
    ["Bus Ping", "IoT", "Ice", "A little light at the gate that turns green when the bus is two stops away.", "2 stops away"],
    ["Homework Radar", "Web", "Nine", "Every deadline from every class on one page."],
    ["Cheek Pouch", "Game", "Pim", "Stuff as many seeds as you can before the cat wakes up."],
    ["Fan Brain", "IoT", "Tee", "A desk fan that turns itself off when you leave the room.", "off when you go"],
    ["Canteen Queue", "Web", "Beam", "See how long the line is before you walk down three floors."],
    ["Pixel Pals", "Game", "Kaew", "Raise a tiny pet that only grows when you finish your reading."],
    ["Rain Jar", "IoT", "Win", "Measures the rain on the roof and posts it to the class chat.", "mm per hour"],
  ],
  gold: [
    ["Lantern Run", "Game", "Pond", "Carry a lantern through a cave that changes every night."],
    ["Shelf Scale", "IoT", "Fern", "Tells the shop when the rice shelf is getting light.", "rice, 4 kg left"],
    ["Club Finder", "Web", "Pang", "Answer five questions and find the club that fits."],
    ["Kite Wars", "Game", "Tan", "Cut the other kites out of the sky. Two players, one keyboard."],
    ["Door Bell Plus", "IoT", "Gun", "A doorbell that tells you who it is before you get up.", "who is it"],
    ["Grade Guess", "Web", "Mook", "Type in your scores so far and see what you need on the final."],
    ["Night Market", "Game", "Kla", "Run a noodle stall and keep the queue happy."],
    ["Plant Talk", "IoT", "Joy", "A pot that lights up when it's had enough sun.", "too much sun"],
  ],
  silver: [
    ["Frog Hop", "Game", "Ming", "Get the frog home across a road that never stops."],
    ["Lab Timer", "IoT", "Arm", "A big timer for the science room that beeps in three colours.", "3 colours"],
    ["Exam Map", "Web", "Bow", "Which room, which seat, which floor, on one map."],
    ["Star Catch", "Game", "Palm", "Catch falling stars with a net that keeps getting smaller."],
    ["Bike Lock Buzz", "IoT", "Nueng", "Buzzes your phone if someone touches your bike.", "buzz, buzz"],
    ["Recipe Box", "Web", "Pear", "Mum's recipes, typed up before they get lost."],
    ["Block Drop", "Game", "Toey", "Stack the blocks as high as you can before the wind picks up."],
    ["Water Meter", "IoT", "Ohm", "Shows how much water the dorm used today.", "litres today"],
  ],
  bronze: [
    ["Cloud Hopper", "Game", "Tar", "Jump from cloud to cloud. Don't look down."],
    ["Light Switch Bot", "IoT", "Jay", "A tiny arm that flips your old light switch from your phone.", "click"],
    ["Note Share", "Web", "Pla", "Upload your class notes, get someone else's in return."],
    ["Paper Planes", "Game", "Ton", "Fold, throw, and see how far the wind takes you."],
    ["Mood Lamp", "IoT", "Boss", "A lamp that slowly changes colour to match the weather outside.", "rainy blue"],
    ["Bus Routes", "Web", "Proud", "Every bus that stops near school, with the times that actually happen."],
    ["Snail Race", "Game", "Kim", "Bet your lunch money on the slowest race in town. Pretend money only."],
    ["Fish Feeder", "IoT", "Nok", "Feeds the class fish over the long weekend.", "twice a day"],
  ],
};

const ROOMS: Record<Room, string[]> = {
  Game: ["Roguelike", "Puzzle", "Casual", "Co-op"],
  IoT: ["Smart farm", "Water", "Wearable", "Smart home"],
  Web: ["SaaS", "Ecommerce", "Dev tool", "School"],
};
const GENRE: Record<string, string> = {
  "Burrow Knights": "Co-op", "RE//SLASH": "Action", "Moonwheel": "Puzzle", "Tunnel Tales": "Roguelike", "Cheek Pouch": "Casual",
  "Pixel Pals": "Casual", "Lantern Run": "Roguelike", "Kite Wars": "Co-op", "Night Market": "Casual", "Frog Hop": "Casual",
  "Star Catch": "Casual", "Block Drop": "Puzzle", "Cloud Hopper": "Casual", "Paper Planes": "Casual", "Snail Race": "Co-op",
  "WheelSense": "Smart farm", "AquaNode": "Water", "Coop Watch": "Smart farm", "Bus Ping": "Wearable", "Fan Brain": "Smart home",
  "Rain Jar": "Water", "Shelf Scale": "Smart farm", "Door Bell Plus": "Smart home", "Plant Talk": "Smart farm", "Lab Timer": "Smart home",
  "Bike Lock Buzz": "Wearable", "Water Meter": "Water", "Light Switch Bot": "Smart home", "Mood Lamp": "Smart home", "Fish Feeder": "Water",
  "NestBoard": "School", "Kernel Docs": "Dev tool", "Homework Radar": "School", "Canteen Queue": "SaaS", "Club Finder": "School",
  "Grade Guess": "School", "Exam Map": "School", "Recipe Box": "SaaS", "Note Share": "School", "Bus Routes": "SaaS",
};

const PLATFORMS: Record<Room, string[][]> = {
  Game: [["Windows", "Web"], ["Windows", "macOS"], ["Web"], ["Android", "Windows"], ["Windows"]],
  IoT: [["ESP32"], ["Arduino"], ["Raspberry Pi"], ["ESP32", "Android"]],
  Web: [["Web"], ["Web", "Android"], ["Web", "iOS"]],
};

const UPDATES: Record<Room, string[]> = {
  Game: ["Added a second level", "Fixed the jump that felt floaty", "New sound for the boss fight", "Two players on one keyboard now work", "Faster loading on old laptops", "Posted a devlog about the map"],
  IoT: ["Battery now lasts two weeks", "New case, printed in PETG", "Sends a message when it goes offline", "Calibrated against a real meter", "Added a test at the school farm"],
  Web: ["Dark mode", "Loads twice as fast on phones", "Thai and English", "Fixed sign-in on Safari", "New page for teachers"],
};
const AGO = ["today", "yesterday", "2 days ago", "3 days ago", "5 days ago", "last week", "2 weeks ago"];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const VIDEOS: Record<string, string> = {};
const REAL: Record<string, Partial<Work>> = {
  "re-slash": {
    shortDescription: "Fast first-person hack-and-slash built around katana parries and momentum.",
    originSubtitle: "Game Jam 2026",
    period: { from: "2026-10", to: "2026-12" },
    teamName: "Team Katana",
    leader: "Phoom.x",
    team: [["Phoom.x", ""], ["PetePeachPeat", ""], ["Dnsw", ""]],
    links: [["itch.io", "https://phoomx.itch.io/reslash"]],
    source: { label: "phoomx/reslash", url: "https://github.com/hamster-nest-sample/re-slash", meta: "Godot / GDScript" },
    description: [
      "### About RE//SLASH",
      "**RE//SLASH** is a *fast* first-person hack-and-slash where __parrying every attack__ keeps your speed alive. No ~~slow stamina bars~~, just rhythm and steel.",
      "",
      "> Chain three parries in a row to trigger Slash Mode and cut straight through the wave.",
      "",
      "### Highlights",
      "- Instant restart after every room (`R` key)",
      "- **Slash Mode** with time-slow hitstop and katana arc trails",
      "- Secret bonus: ||Parry the final boss three times without dashing to unlock the white blade.||",
      "",
      "```",
      "parry_window = 0.16 # seconds",
      "if incoming_hit and timer <= parry_window:",
      "    enter_slash_mode()",
      "```",
      "",
      "Read the [demo page on itch.io](https://phoomx.itch.io/reslash) for build notes and controls.",
      "",
      '<div class="callout"><span class="callout__title">Playtest note</span><p>Runs smoothly on a school laptop with keyboard and mouse. Feedback on parry timing is welcome.</p></div>',
    ].join("\n"),
  },
};
export const works: Work[] = [];
for (const t of TIERS) {
  ROWS[t.id].forEach(([name, room, maker, blurb, scribble], i) =>
    works.push({ posted: new Date(Date.UTC(2026, 10, 28) - ((works.length * 67 + name.length * 13) % 360) * 864e5).toISOString().slice(0, 10), favs: (works.length * 41 + name.length * 97) % 600 + 3, update: { what: UPDATES[room as Room][(name.length * 3 + i) % UPDATES[room as Room].length], when: AGO[(i + t.id.length) % AGO.length] }, platforms: PLATFORMS[room as Room][(name.length + i) % PLATFORMS[room as Room].length], id: slug(name), name, room: room as Room, genre: GENRE[name], maker, blurb, scribble, tier: t.id, place: i + 1, frames: 7, video: VIDEOS[slug(name)] || null, ...REAL[slug(name)] }));
}
const heroIds = ["burrow-knights", "wheelsense", "nestboard"];

export const tiers = TIERS;
export const rooms = ROOMS;
export const ROOM_NAMES: Room[] = ["Game", "IoT", "Web"];
export const inTier = (id: TierId) => works.filter((x) => x.tier === id);
export const byId = (id: string) => works.find((x) => x.id === id);
export const hero = () => heroIds.map((id) => works.find((x) => x.id === id)).filter((x): x is Work => !!x);
