import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import "server-only";


export function visiblePostsWhere(viewerId: string): Prisma.PostWhereInput {
    return {
        OR: [
            { visibility: "PUBLIC" },
            { authorId: viewerId },
            {
                visibility: "FOLLOWERS",
                author: { followers: { some: { followerId: viewerId } } },
            },
        ],
    };
}

export function getVisiblePost(postId: string, viewerId: string) {
    return prisma.post.findFirst({
        where: { id: postId, AND: [visiblePostsWhere(viewerId)] },
        select: { authorId: true },
    });
}