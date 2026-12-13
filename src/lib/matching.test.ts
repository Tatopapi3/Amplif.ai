import { describe, expect, it } from "vitest";
import { neighbors, type Neighbor } from "@/data/neighbors";
import { rankNeighbors, scoreMatch, withinScope } from "@/lib/matching";
import { DEMO_PROFILE, loadProfile, parseProfile, saveProfile, STORAGE_KEY, type Profile } from "@/lib/profile";

const base: Profile = {
  name: "Me", bio: "", borough: "brooklyn", neighborhood: "Bed-Stuy", block: "",
  skillsHave: [], skillsNeed: [], hobbies: [], music: [], connectionScope: "citywide",
};
const other = (o: Partial<Neighbor> = {}): Neighbor => ({
  id: 99, name: "Pat Lee", avatar: "PL", bio: "", borough: "Queens", neighborhood: "Astoria",
  skillsHave: [], skillsNeed: [], hobbies: [], music: [], ...o,
});

describe("scoreMatch", () => {
  it("scores only proximity when nothing overlaps", () => {
    expect(scoreMatch(base, other()).score).toBe(3); // citywide
    expect(scoreMatch(base, other({ borough: "Brooklyn" })).score).toBe(8);
    expect(scoreMatch(base, other({ borough: "Brooklyn", neighborhood: "bed-stuy" })).score).toBe(12);
  });

  it("weights a skill I need above a shared hobby, and rewards reciprocity", () => {
    const me = { ...base, skillsNeed: ["Plumbing"], skillsHave: ["Coding"], hobbies: ["Yoga"] };
    const needOnly = scoreMatch(me, other({ skillsHave: ["Plumbing"] })).score;
    const hobbyOnly = scoreMatch(me, other({ hobbies: ["Yoga"] })).score;
    const swap = scoreMatch(me, other({ skillsHave: ["Plumbing"], skillsNeed: ["Coding"] })).score;
    expect(needOnly).toBeGreaterThan(hobbyOnly);
    expect(swap).toBeGreaterThan(needOnly);
  });

  it("matches case-insensitively and never exceeds 100", () => {
    const everything = {
      ...base, borough: "Brooklyn", neighborhood: "Astoria",
      skillsNeed: ["a", "b", "c", "d"], skillsHave: ["e", "f", "g", "h"],
      hobbies: ["h1", "h2", "h3", "h4"], music: ["m1", "m2", "m3"],
    };
    const n = other({
      borough: "brooklyn", neighborhood: "ASTORIA",
      skillsHave: ["A", "B", "C", "D"], skillsNeed: ["E", "F", "G", "H"],
      hobbies: ["H1", "H2", "H3", "H4"], music: ["M1", "M2", "M3"],
    });
    expect(scoreMatch(everything, n).score).toBe(100);
  });

  it("explains itself with reasons that match the score", () => {
    const me = { ...base, skillsNeed: ["Plumbing"], music: ["Jazz", "Salsa"] };
    const { reasons } = scoreMatch(me, other({ skillsHave: ["Plumbing"], music: ["Jazz", "Salsa"] }));
    expect(reasons).toContain("Pat can help with Plumbing, which you need");
    expect(reasons).toContain("Shared taste in Jazz & Salsa");
  });

  it("treats a slug borough from the form as the same as a display name", () => {
    const me = { ...base, borough: "staten-island" };
    expect(scoreMatch(me, other({ borough: "Staten Island" })).score).toBe(8);
  });
});

describe("rankNeighbors and scope", () => {
  it("orders best first and keeps ties in original order", () => {
    const ranked = rankNeighbors(DEMO_PROFILE, neighbors);
    const scores = ranked.map((m) => m.score);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
    expect(ranked).toHaveLength(neighbors.length);
  });

  it("changes with the profile: it is computed, not hardcoded", () => {
    const plumber = rankNeighbors({ ...base, skillsNeed: ["Plumbing"] }, neighbors)[0];
    const coder = rankNeighbors({ ...base, skillsNeed: ["Coding"] }, neighbors)[0];
    expect(plumber.neighbor.name).toBe("Aisha Johnson");
    expect(coder.neighbor.name).toBe("James Chen");
  });

  it("honours the connection scope", () => {
    const me = { ...base, neighborhood: "Bed-Stuy" };
    expect(rankNeighbors({ ...me, connectionScope: "neighborhood" }, neighbors).map((m) => m.neighbor.name)).toEqual(["Maria Santos"]);
    const boroughOnly = rankNeighbors({ ...me, connectionScope: "borough" }, neighbors).map((m) => m.neighbor.borough);
    expect(boroughOnly.every((b) => b === "Brooklyn")).toBe(true);
    expect(rankNeighbors({ ...me, connectionScope: "citywide" }, neighbors)).toHaveLength(neighbors.length);
    expect(withinScope({ ...me, connectionScope: "block" }, neighbors[1])).toBe(false);
  });
});

describe("profile storage", () => {
  const memory = (initial?: string) => {
    const data = new Map<string, string>(initial ? [[STORAGE_KEY, initial]] : []);
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) } as unknown as Storage;
  };

  it("round-trips a profile", () => {
    const s = memory();
    saveProfile(DEMO_PROFILE, s);
    expect(loadProfile(s)).toEqual(DEMO_PROFILE);
  });

  it("survives corrupt or hostile storage", () => {
    expect(loadProfile(memory("{not json"))).toBeNull();
    expect(loadProfile(memory("null"))).toBeNull();
    const p = parseProfile({ skillsHave: ["ok", 5, { x: 1 }], connectionScope: "everywhere", name: "x".repeat(5000) })!;
    expect(p.skillsHave).toEqual(["ok"]);
    expect(p.connectionScope).toBe("neighborhood");
    expect(p.name).toHaveLength(100);
  });

  it("does not throw when storage is unavailable", () => {
    const broken = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("full"); } } as unknown as Storage;
    expect(() => saveProfile(DEMO_PROFILE, broken)).not.toThrow();
    expect(loadProfile(broken)).toBeNull();
  });
});
