import { Webhook } from "svix";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";


export async function POST(req: Request) {
    const secrect = process.env.CLERK_WEBHOOK_SECRET;

    if (!secrect) {
        return NextResponse.json(
            { error: "Missing webhook secrect" },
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

    type clerkUserEvent = {
        type: string;
            data: {
                id: string;
                username?: string | null;
                first_name?: string | null;
                last_name?: string | null;
                image_url?: string;
                email_addresses?: {
                    id: string;
                    email_address: string;
                }[];
                primary_email_address_id?: string | null;
            };
    };

    let event: clerkUserEvent;

    try {
        const wh = new Webhook(secrect);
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
            const primaryEmail = 
                data.email_addresses?.find(
                    (email) => email.id === data.primary_email_address_id
                )?.email_address ??
                data.email_addresses?.[0]?.email_address;

            if (!primaryEmail) {
                return NextResponse.json(
                    { error: "User email not found" },
                    { status: 400 },
                );
            }

            const existing = await prisma.user.findUnique({
                where: { clerkId: data.id },
            });

            const baseUsername = (
                data.username ||
                existing?.username ||
                primaryEmail.split("@")[0]
            )
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, "")
                .slice(0, 25) || `user_${data.id.slice(-8)}`;

            let username = baseUsername;

            for (let i = 1; i <= 100; i++) {
                const conflict = await prisma.user.findFirst({
                    where: {
                        username,
                        NOT: { clerkId: data.id },
                    },
                    select: { id: true },
                });

                if (!conflict) break;

                username = `${baseUsername}_${i}`;

                if (i === 100) {
                    throw new Error("Unable to generate unique username");
                }
            }

            const name = 
                [data.first_name, data.last_name]
                    .filter(Boolean)
                    .join(" ") || null;

                await prisma.user.upsert({
                    where: { clerkId: data.id},
                    update: {
                        email: primaryEmail,
                        username,
                        name,
                        image: data.image_url ?? null,
                    },
                    create: {
                        clerkId: data.id,
                        email: primaryEmail,
                        username,
                        name,
                        image: data.image_url ?? null,
                    },
                });
        }

        if (type === "user.deleted") {
            await prisma.user.deleteMany({
                where: { clerkId: data.id },
            });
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