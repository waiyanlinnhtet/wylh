import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import { upsertUserFromClerk } from "./SyncUser";
import { prisma } from "../db/prisma";
import { cache } from "react";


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

export const getDbUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { id: true, username: true },
  });
  if (user) return user;

  const synced = await syncUser();
  return synced ? { id: synced.id, username: synced.username } : null;
});

export async function getDbUserId() {
  return (await getDbUser())?.id ?? null;
}

export async function getCurrentUser() {
  return syncUser();
}