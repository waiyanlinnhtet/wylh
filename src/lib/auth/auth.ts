import "server-only";
import { prisma } from "../db/prisma";
import { currentUser } from "@clerk/nextjs/server";



async function generateUsername(
    preferredUsername: string,
    ownUserId?: string | number | null,
) {
    const base = preferredUsername
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "")
        .slice(0, 25) || `user_${Math.random().toString(36).slice(2, 10)}`;

        let username = base;
        let counter = 1;

        while (true) {
            const existing = await prisma.user.findUnique({
                where: { username },
                select: { id: true },
            });

            if (!existing || existing.id === ownUserId) {
                return username;
            }

            username = `${base}_${counter++}`;
        }
}

function isUniqueViolation(e: unknown) {
    return (e as { code?: string })?.code === "P2002";
}

export async function syncUser() {
    const clerkUser = await currentUser();

    if (!clerkUser) {
        return null;
    }

    const email = 
        clerkUser.primaryEmailAddress?.emailAddress ??
        clerkUser.emailAddresses[0]?.emailAddress;

        if (!email) {
            throw new Error("Autheneicated user has no email address.");
        }

        const name = 
            [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null;

        const attempt = async () => {
            const byClerkId = await prisma.user.findUnique({
                where: { clerkId: clerkUser.id },
            });

            const byEmail = byClerkId
                ? null
                : await prisma.user.findUnique({ where: { email } });

            const existing = byClerkId ?? byEmail;

            const username = await generateUsername(
                clerkUser.username || existing?.username || email.split("@")[0],
                existing?.id,
            );

            if (
                byClerkId &&
                byClerkId.email === email &&
                byClerkId.username === username &&
                byClerkId.name === name &&
                byClerkId.image === clerkUser.imageUrl
            ) {
                return byClerkId;
            }

            const data = {
                clerkId: clerkUser.id,
                email,
                username,
                name,
                image: clerkUser.imageUrl,
            };

            return existing
                ? prisma.user.update({ where: { id: existing.id }, data })
                : prisma.user.create({ data });
        };

        try {
            return await attempt();
        } catch (e) {
            if (isUniqueViolation(e)) return await attempt();
            throw e;
        }
}

export async function getDbUserId() {
    const user = await syncUser();
    return user?.id ?? null;
}

export async function getCurrentUser() {
    return syncUser();
}
        
            
       
        