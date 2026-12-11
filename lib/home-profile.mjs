export const MIRA_INTRO = "Hi, I'm Mira. WhatsApp is easier for me — no sign-up, no app, no fee.";

export function findMiraProfile(profiles) {
  return profiles.find(profile => profile.title?.trim().toLowerCase() === 'mira' && profile.photo && profile.visible !== false);
}
