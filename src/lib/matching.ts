import type { Neighbor } from "@/data/neighbors";
import type { Profile } from "@/lib/profile";

export type Match = {
  neighbor: Neighbor;
  score: number; // 0-100
  reasons: string[];
};

// Points per signal, capped so no single signal can dominate. They sum to 100.
//   skills they have that I need   up to 36  (the point of the app)
//   skills I have that they need   up to 18  (reciprocity: a swap, not a favor)
//   shared hobbies                 up to 18
//   shared music                   up to 16
//   proximity                      up to 12
const WEIGHTS = {
  theyHaveINeed: { each: 18, cap: 36 },
  iHaveTheyNeed: { each: 9, cap: 18 },
  hobbies: { each: 6, cap: 18 },
  music: { each: 8, cap: 16 },
};
const PROXIMITY = { sameNeighborhood: 12, sameBorough: 8, citywide: 3 };

const norm = (s: string) => s.trim().toLowerCase().replace(/[\s_]+/g, "-");

/** The profile form stores slugs ("staten-island"); neighbors store display names. */
export function sameBorough(a: string, b: string): boolean {
  return norm(a) !== "" && norm(a) === norm(b);
}

const shared = (mine: string[], theirs: string[]): string[] => {
  const set = new Set(theirs.map(norm));
  return mine.filter((x) => set.has(norm(x)));
};

const cap = (n: number, w: { each: number; cap: number }) => Math.min(n * w.each, w.cap);
const list = (items: string[]) => (items.length <= 2 ? items.join(" & ") : `${items.slice(0, -1).join(", ")} & ${items[items.length - 1]}`);

type Distance = "neighborhood" | "borough" | "citywide";

function distance(me: Profile, other: Neighbor): Distance {
  if (!sameBorough(me.borough, other.borough)) return "citywide";
  return norm(me.neighborhood) !== "" && norm(me.neighborhood) === norm(other.neighborhood) ? "neighborhood" : "borough";
}

/** Who the visitor chose to hear from: "block"/"neighborhood" means same
 *  neighborhood only, "borough" their borough, "citywide" everyone. */
export function withinScope(me: Profile, other: Neighbor): boolean {
  const d = distance(me, other);
  switch (me.connectionScope) {
    case "block":
    case "neighborhood":
      return d === "neighborhood";
    case "borough":
      return d !== "citywide";
    default:
      return true;
  }
}

export function scoreMatch(me: Profile, other: Neighbor): Match {
  const theyHave = shared(me.skillsNeed, other.skillsHave);
  const iHave = shared(me.skillsHave, other.skillsNeed);
  const hobbies = shared(me.hobbies, other.hobbies);
  const music = shared(me.music, other.music);
  const d = distance(me, other);

  const score =
    cap(theyHave.length, WEIGHTS.theyHaveINeed) +
    cap(iHave.length, WEIGHTS.iHaveTheyNeed) +
    cap(hobbies.length, WEIGHTS.hobbies) +
    cap(music.length, WEIGHTS.music) +
    (d === "neighborhood" ? PROXIMITY.sameNeighborhood : d === "borough" ? PROXIMITY.sameBorough : PROXIMITY.citywide);

  const first = other.name.split(" ")[0];
  const reasons: string[] = [];
  theyHave.forEach((s) => reasons.push(`${first} can help with ${s}, which you need`));
  iHave.forEach((s) => reasons.push(`You can help ${first} with ${s}`));
  if (hobbies.length) reasons.push(`You both enjoy ${list(hobbies)}`);
  if (music.length) reasons.push(`Shared taste in ${list(music)}`);
  if (d === "neighborhood") reasons.push(`Both in ${other.neighborhood}`);
  else if (d === "borough") reasons.push(`Both in ${other.borough}`);

  return { neighbor: other, score: Math.round(score), reasons };
}

/** Best matches first. Ties keep the original order, so results are stable. */
export function rankNeighbors(me: Profile, all: Neighbor[]): Match[] {
  return all
    .filter((n) => withinScope(me, n))
    .map((n, i) => ({ m: scoreMatch(me, n), i }))
    .sort((a, b) => b.m.score - a.m.score || a.i - b.i)
    .map((x) => x.m);
}
