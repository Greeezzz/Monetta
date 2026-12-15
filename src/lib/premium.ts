import type { Profile } from "./types.ts";

export function isUserPremium(
  profile: Pick<Profile, "plan" | "premium_until">,
  now: Date = new Date(),
): boolean {
  return (
    profile.plan === "PREMIUM" &&
    profile.premium_until !== null &&
    new Date(profile.premium_until) > now
  );
}
