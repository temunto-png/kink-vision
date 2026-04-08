import { lastTimeOptions, partnerRanges, wantedOptions, wantsOptions } from "@/data/kinkData";
import type { KinkProfile } from "@/types";

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickOne<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function pickMany<T>(items: readonly T[], count: number): T[] {
  const copy = [...items];
  const result: T[] = [];

  while (result.length < count && copy.length > 0) {
    const index = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(index, 1)[0]);
  }

  return result;
}

function buildPartnerCount() {
  const picked = pickOne(partnerRanges);

  if (picked.min === null || picked.max === null) {
    return picked.label;
  }

  return String(randomInt(picked.min, picked.max));
}

export function buildTextLines(profile: KinkProfile) {
  return [
    `経験人数: ${profile.partners}`,
    `最後にした日: ${profile.lastTime}`,
    `したい: ${profile.wants.join(", ")}`,
    `されたい: ${profile.wanted.join(", ")}`,
  ];
}

export function generateProfile(): KinkProfile {
  const profile: KinkProfile = {
    partners: buildPartnerCount(),
    lastTime: pickOne(lastTimeOptions),
    wants: pickMany(wantsOptions, 3),
    wanted: pickMany(wantedOptions, 3),
    formattedLines: [],
  };

  profile.formattedLines = buildTextLines(profile);

  return profile;
}
