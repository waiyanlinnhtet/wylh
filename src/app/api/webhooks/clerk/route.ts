import { Webhook } from "svix";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { upsertUserFromClerk } from "@/lib/auth/SyncUser";


type clerkUserEvent = {
    type: string;
    data: {
        id: string;
        username?: string | null;
        first_name?: string | null;
        last_name?: string | null;
        image_url?: string;
        email_addresses?: { id: string; email_address: string }[];
        primary_email_address_id?: string | null;
    };
};

export async function POST(req: Request) {
    const secret = process.env.CLERK_WEBHOOK_SECRET;

    if (!secret) {
        return NextResponse.json(
            { error: "Missing webhook secret" },
            { status: 500 }
        );
    }

    const headerPayload = await headers();

    const svixHeaders = {
        "svix-id": headerPayload.get("svix-id") ?? "",
        "svix-timestamp": headerPayload.get("svix-timestamp") ?? "",
        "svix-signature": headerPayload.get("svix-signature") ?? "",
    };

    const body = await req.text();
    
    let event: clerkUserEvent;

    try {
        const wh = new Webhook(secret);
        event = wh.verify(body, svixHeaders) as unknown as clerkUserEvent;
    } catch {
        return NextResponse.json(
            { error: "Invalid webhook signature" },
            { status: 400 }
        );
    }

    const { type, data } = event;

    try {
        if (type === "user.created" || type === "user.updated") {
            const email = 
                data.email_addresses?.find(
                    (e) => e.id === data.primary_email_address_id
                )?.email_address ??
                data.email_addresses?.[0]?.email_address;

            if (!email) {
                return NextResponse.json(
                    { error: "User email not found" },
                    { status: 400 },
                );
            }



            await upsertUserFromClerk({
                clerkId: data.id,
                email,
                preferredUsername: data.username,
                name: [data.first_name, data.last_name].filter(Boolean).join(" ") || null,
                image: data.image_url ?? null,
            });
        }

        if (type === "user.deleted") {
            await prisma.$transaction([
                prisma.userCredential.deleteMany({
                    where: { clerkId: data.id }
                }),
                prisma.user.deleteMany({
                    where: { clerkId: data.id }
                }),
            ]);
        }

        return NextResponse.json({ success: true });
        
    } catch (error) {
        console.error("Clerk webhook error:", error);

        return NextResponse.json(
            { error: "Webhook processing failed" },
            { status: 500 }
        );
    }
}