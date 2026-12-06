// Usernames that would collide with real routes or look official.
export const RESERVED_USERNAMES = new Set([
  "explore",
  "messages",
  "notifications",
  "search",
  "settings",
  "p",
  "api",
  "authentication",
  "terms",
  "privacy",
  "profile",
  "admin",
  "login",
  "signup",
  "_next",
]);

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES: string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
