import { works, tiers, type Room, type Work } from "./works";

export const seed = (s: string, n: number) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % n;

const ROLES: Record<Room, string[]> = {
  Game: ["Lead, game design", "Programming", "Pixel art, animation", "Sound and music"],
  IoT: ["Lead, hardware", "Firmware", "Case design, 3D print", "Field testing"],
  Web: ["Lead, product", "Front end", "Back end, database", "Design"],
  Idea: ["Lead, the plan", "Money and numbers", "Talking to people", "Poster and pitch"],
};
const MORE: Record<Room, [string, string][]> = {
  Game: [["Fixed the jump that felt floaty", "Lowered gravity at the top of the jump and added coyote time."], ["Posted the two-player demo", "Both players on one keyboard, WASD and arrows."], ["New tileset for the caves", "Kaew redrew every rock so the two worlds look different."], ["Playtest at lunch", "Fourteen people played; most got stuck on the same ladder, so we moved it."], ["Music for the first level", "A short loop that speeds up when the lava rises."], ["First build that runs", "One room, one enemy, and a jump that felt wrong."]],
  IoT: [["Swapped to a cheaper sensor", "Same readings within 2 percent, half the price."], ["First prototype on the bench", "Breadboard, a power bank and a lot of tape."], ["Messages in Thai", "Alerts now come in Thai or English."], ["Survived a week of rain", "No water inside the case after seven days outdoors."], ["Battery test", "Two AA cells lasted 16 days with a reading every ten minutes."], ["Parts list posted", "Everything costs under 600 baht."]],
  Web: [["Moved to a new host", "Pages load in under a second from school Wi-Fi."], ["First version online", "Twelve classmates tried it on day one."], ["Search that understands Thai", "Typing part of a word now finds it."], ["Bigger buttons on phones", "Tested with the oldest phone in the class."], ["Teachers can post too", "A teacher account with its own page."], ["Wrote the help page", "Five questions people asked most."]],
  Idea: [["Wrote the one-page plan", "Who it's for, what it costs, and what we need first."], ["Asked thirty classmates", "Twenty-one said they would join."], ["Talked to the school office", "They said yes to a trial if a teacher signs."], ["Made the poster", "Put up in the canteen and on the class chat."], ["Ran the numbers again", "It still works if only eight people join."], ["The idea, on a napkin", "Where it all started, at lunch."]],
};
const AWARDS: [string, string][] = [["Best of the school fair", "Science fair, Aug 2026"], ["People's pick", "Open house, Sep 2026"], ["Best newcomer", "Hamster Hub demo day, Oct 2026"]];
const NOTE: Record<Room, string> = {
  Game: "New caves, a new boss, and a checkpoint just before it.", IoT: "Lighter, sealed against rain, and the antenna now sits outside the box.",
  Web: "Every page got lighter: the home page went from 2 MB to 300 KB.", Idea: "We counted who came back in week two: eight out of ten.",
};
const AGO = ["5 days ago", "1 week ago", "2 weeks ago", "3 weeks ago", "last month", "2 months ago"];

export class SampleDetails {
  static ROLES = ROLES;
  static MORE = MORE;
  static AWARDS = AWARDS;
  constructor(public w: Work) {}
  links(): [string, string][] {
    if (this.w.links) return this.w.links;
    const id = this.w.id;
    const more = ([["GitHub", `https://github.com/hamster-nest-sample/${id}`], ["Website", `https://${id}.hamster-nest-sample.example`], null] as ([string, string] | null)[])[seed(id, 3)];
    return [["itch.io", `https://hamster-nest-sample.itch.io/${id}`], ...(more ? [more] : [])];
  }
  description(): string[] {
    const W = this.w;
    return {
      Game: [`We started ${W.name} in a two-week game jam and kept going because people kept asking for the next level.`, "It runs on a school laptop without a graphics card, and two people can play on one keyboard.", "Next we want to add a level editor so the class can make their own maps."],
      IoT: [`${W.name} began as a science project and is now running every day.`, "The board is an ESP32 in a 3D-printed case. It sends a reading every ten minutes and a message when something is off.", "We are looking for a second place to test it before we make ten more."],
      Web: [`${W.name} is a small site we built because we needed it ourselves.`, "It works on old phones and slow school Wi-Fi, and it needs no sign-up to read.", "Teachers asked for a version for their own classes, so that is what we are building next."],
      Idea: [`${W.name} is still an idea, but a tested one.`, "We ran a one-week trial with friends and wrote down what worked and what didn't.", "We need one teacher or adult to back it before we try it with a whole class."],
    }[W.room];
  }
  contact() { return SampleDetails.contactFor(this.w.maker, this.w); }
  static contactFor(name: string, w: Work): [string, string, string, string | null][] {
    const h = name.toLowerCase(), n = String(1000 + seed(w.id, 9000)).padStart(4, "0"), p = w.id.split("-")[0];
    return [
      ["email", "Email", `${h}.${p}@student.example.ac.th`, `mailto:${h}.${p}@student.example.ac.th`],
      ["phone", "Phone", `08${seed(w.name, 10)}-${String(100 + seed(h, 900))}-${n}`, null],
      ["line", "LINE", `@${h}_${p}`, null],
    ];
  }
  team(): [string, string][] {
    if (this.w.team) return this.w.team;
    const others = [...new Set(works.filter((x) => x.room === this.w.room && x.maker !== this.w.maker).map((x) => x.maker))];
    const size = 2 + seed(this.w.id, 3), start = seed(this.w.name, others.length);
    const names = [this.w.maker, ...Array.from({ length: size - 1 }, (_, i) => others[(start + i * 3) % others.length])];
    return names.map((n, i) => [n, ROLES[this.w.room][i]]);
  }
  updates(): [string, string, string][] {
    return [[this.w.update.when, this.w.update.what, NOTE[this.w.room]], ...this.olderUpdates().map(([a, b], i): [string, string, string] => [AGO[i], a, b])];
  }
  olderUpdates() {
    const all = MORE[this.w.room], k = seed(this.w.id, all.length);
    return [...all.slice(k), ...all.slice(0, k)];
  }
  awards(): [string, string, boolean][] {
    const t = tiers.find((x) => x.id === this.w.tier)!;
    const extra = AWARDS.filter((_, i) => (seed(this.w.id, 5) >> i) & 1).slice(0, 2);
    return [[`${t.name} rank`, `Hamster Nest, place ${tiers.indexOf(t) * 10 + this.w.place} of 50`, true], ...extra.map(([a, b]): [string, string, boolean] => [a, b, false])];
  }
}

const SURNAME = ["Chaiyaporn", "Srisuk", "Wongsa", "Thongdee", "Kaewmanee", "Boonmee", "Rattanakul", "Sukprasert", "Phromma", "Intarasuk"];
const GRADE = ["Grade 10", "Grade 11", "Grade 12"];
const ROOM_ROLE: Record<Room, string> = { Game: "Game maker", IoT: "Hardware tinkerer", Web: "Web builder", Idea: "Idea person" };
const MOTTO: Record<Room, string[]> = {
  Game: ["Make it fun for two people first. Then make it work.", "If the jump feels wrong, nothing else matters.", "Ship the small version on Friday."],
  IoT: ["If it can't survive the rain, it isn't done.", "Measure first, then argue.", "Cheap parts, careful code."],
  Web: ["It has to work on the oldest phone in class.", "Fewer pages, faster pages.", "Ask the user, not the group chat."],
  Idea: ["Try it with ten people before telling a hundred.", "A plan on one page beats a deck of thirty.", "Start with the people, not the app."],
};
const INTO: Record<Room, string> = { Game: "Co-op games, pixel art, level design", IoT: "Sensors, 3D printing, field tests", Web: "Fast sites, Thai search, small tools", Idea: "Clubs, saving schemes, school projects" };
const TOOLS: Record<Room, string> = { Game: "Godot, Aseprite, a lot of paper", IoT: "ESP32, Fusion 360, a multimeter", Web: "HTML, a bit of Python, Figma", Idea: "Google Forms, spreadsheets, posters" };
const OPEN = ["Team-ups, playtests, a summer internship", "Mentors, testers, small grants", "Feedback, a co-founder, school partners"];
const MAKES: Record<Room, string> = { Game: "small games you can play on a school laptop", IoT: "gadgets that measure things around school", Web: "small sites people at school actually use", Idea: "plans for things the school is missing" };
const ORDER = ["today", "yesterday", "2 days ago", "3 days ago", "5 days ago", "last week", "1 week ago", "2 weeks ago", "3 weeks ago", "last month", "2 months ago"];

export type PersonWork = { w: Work; role: string; lead: boolean };
export type PersonUpdate = { when: string; what: string; more: string; w: Work };
export type PersonProfile = { full: string; role: string; motto: string; about: string; into: string; tools: string; open: string; followers: number; joined: string };

export class Person {
  constructor(public name: string) {}
  static all() { return [...new Set(works.flatMap((w) => new SampleDetails(w).team().map(([n]) => n)))]; }
  static find(handle: string) { return Person.all().find((n) => n.toLowerCase() === String(handle).toLowerCase()); }
  get handle() { return this.name.toLowerCase(); }
  works(): PersonWork[] {
    const rankOf = (w: Work) => tiers.findIndex((t) => t.id === w.tier) * 100 + w.place;
    return works.map((w): PersonWork | null => { const r = new SampleDetails(w).team().find(([n]) => n === this.name); return r ? { w, role: r[1], lead: w.maker === this.name } : null; })
      .filter((x): x is PersonWork => !!x).sort((a, b) => rankOf(a.w) - rankOf(b.w));
  }
  get room(): Room { const m = this.works(); return (m.find((x) => x.lead) || m[0]).w.room; }
  profile(): PersonProfile {
    const room = this.room, i = seed(this.name, 3);
    return { full: `${this.name} ${SURNAME[seed(this.name, SURNAME.length)]}`, role: `${ROOM_ROLE[room]} · ${GRADE[i]}, Hamster Hub`, motto: MOTTO[room][i],
      about: `I make ${MAKES[room]}. I started in ${GRADE[Math.max(0, i - 1)].toLowerCase()} and haven't stopped. Ask me anything about the projects below.`,
      into: INTO[room], tools: TOOLS[room], open: OPEN[i], followers: 40 + seed(this.name, 220), joined: ["Jun 2025", "Nov 2025", "Feb 2026"][i] };
  }
  contact() { const m = this.works(); return SampleDetails.contactFor(this.name, (m.find((x) => x.lead) || m[0]).w); }
  updates(): PersonUpdate[] {
    return this.works().flatMap(({ w }) => new SampleDetails(w).updates().map(([when, what, more]) => ({ when, what, more, w })))
      .sort((a, b) => ORDER.indexOf(a.when) - ORDER.indexOf(b.when));
  }
  awards(): [string, string, boolean, Work][] { return this.works().flatMap(({ w }) => new SampleDetails(w).awards().filter((a) => !a[2]).map((a): [string, string, boolean, Work] => [...a, w])); }
}
