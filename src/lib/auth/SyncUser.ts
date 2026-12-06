import "server-only";
import { prisma } from "../db/prisma";
import { RESERVED_USERNAMES } from "../constants";


export type ClerkProfile = {
    clerkId: string;
    email: string;
    preferredUsername?: string | null;
    name: string | null;
    image: string | null;
};

async function generateUsername(preferred:string, clerkId: string, ownUserId?: string) {
    const base =
        preferred.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 25) ||
        `user_${clerkId.slice(-8)}`;

    let username = base;

    for (let i = 1; i <= 100; i++) {
        const conflict = await prisma.user.findFirst({
            where: { username, ...(ownUserId ? { NOT: { id: ownUserId } } : {})},
            select: { id: true },
        });

        if (!conflict && !RESERVED_USERNAMES.has(username)) return username;
        username = `${base}_${i}`;
        
    }

    throw new Error("Unable to generate unique username");
}

async function attempt(p: ClerkProfile) {
    const byClerkId = await prisma.user.findUnique({ 
        where: { clerkId: p.clerkId }
    });

    const byEmail = byClerkId ? null : await prisma.user.findUnique({
        where: { email: p.email }
    });

    const existing = byClerkId ?? byEmail;

    const username = await generateUsername(
        p.preferredUsername || existing?.username || p.email.split("@")[0],
        p.clerkId,
        existing?.id,
    );

    if (
        byClerkId &&
        byClerkId.email === p.email &&
        byClerkId.username === username &&
        byClerkId.name === p.name &&
        byClerkId.image === p.image
    ) {
        return byClerkId;
    }

    const data = { 
        clerkId: p.clerkId, 
        email: p.email, 
        username, 
        name: p.name, 
        image: p.image 
    };

    return existing
        ? prisma.user.update({ where: { id: existing.id }, data })
        : prisma.user.create({ data });
}

export async function upsertUserFromClerk(p: ClerkProfile) {
    try {
        return await attempt(p);

    } catch (e) {
        if ((e as { code?: string})?.code === "P2002") return await attempt(p);
        throw e;
    }
};