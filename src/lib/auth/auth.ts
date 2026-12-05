import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import { upsertUserFromClerk } from "./SyncUser";


export async function syncUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email =
    clerkUser.primaryEmailAddress?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) throw new Error("Authenticated user has no email address.");

  return upsertUserFromClerk({
    clerkId: clerkUser.id,
    email,
    preferredUsername: clerkUser.username,
    name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null,
    image: clerkUser.imageUrl,
  });
}

export async function getDbUserId() {
  return (await syncUser())?.id ?? null;
}

export async function getCurrentUser() {
  return syncUser();
}