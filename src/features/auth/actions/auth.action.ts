"use server";

import { prisma } from "@/lib/db/prisma";
import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";
import bcrypt from "bcryptjs";

const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

function validatePassword(pw: string) {
    if (pw.length < 8) return "Use at lease 8 characters.";
    if (Buffer.byteLength(pw) > 72) return "Password is too long (max 72 bytes).";
    if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Include a letter and a number.";
    return null;
}

// Runs right after email verification, while the new Clerk session is active.
// Create-only: it can never overwrite an existing password.
export async function setInitialPassword(password: string) {
    const { userId } = await auth();
    console.log("[setInitialPassword] userId:", userId);

    if (!userId) return { ok: false as const, error: "Not signed in." };

    const user = await currentUser();
    const verified = user?.primaryEmailAddress?.verification?.status === "verified";
    
    if (!verified) return { ok: false as const, error: "Email isn't verified."};

    const invalid = validatePassword(password);
    if (invalid) return { ok: false as const, error: invalid };

    try {
        const existing = await prisma.userCredential.findUnique({
            where: { clerkId: userId }
        });
        if (existing) return { ok: false as const, error: "A password is already set."};

        const passwordHash = await bcrypt.hash(password, 12);
        await prisma.userCredential.create({ data: { clerkId: userId, passwordHash } });
        console.log("[setInitialPassword] saved for", userId);

        return { ok: true as const };
    } catch (e) {
        console.error("[setInitialPassword] failed:", e);
        return { ok: false as const, error: "Couldn't save your password. Please try again." };
    }
}

// Checks the password yourself, then asks Clerk for a short-lived one-time token.
export async function requestSignInToken(email: string, password: string) {
    const client = await clerkClient();
    const { data: users } = await client.users.getUserList({
        emailAddress: [email.trim().toLowerCase()],
        limit: 1,
    });
    const user = users[0];

    const cred = user
        ? await prisma.userCredential.findUnique({ where: { clerkId: user.id } })
        : null;
        
    const match = await bcrypt.compare(password, cred?.passwordHash ?? DUMMY_HASH)

    const primary = user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId);

    const verified = primary?.verification?.status === "verified";

    if (!user || !cred || !match || !verified) {
        return { ok: false as const, error: "Invalid email or password."};
    };

    const { token } = await client.signInTokens.createSignInToken({
        userId: user.id,
        expiresInSeconds: 60,
    });
    return { ok: true as const, token };
}