"use server";

import { getDbUserId } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { getVisiblePost, visiblePostsWhere } from "../lib/visibility";

type Visibility = "PUBLIC" | "FOLLOWERS";
const isVisibility = (v: unknown): v is Visibility =>
  v === "PUBLIC" || v === "FOLLOWERS";

const MAX_POST_LENGTH = 2000;
const MAX_COMMENT_LENGTH = 1000;
const PAGE_SIZE = 20;

const authorSelect = {
  id: true,
  name: true,
  username: true,
  image: true,
} as const;

function isUniqueViolation(e: unknown) {
  return (e as { code?: string })?.code === "P2002";
}

export async function createPost(
  content: string,
  image?: string | null,
  visibility: Visibility = "PUBLIC",
) {
  try {
    const userId = await getDbUserId();

    if (!userId) return { success: false as const, error: "Not signed in" };

    if (!isVisibility(visibility))
      return { success: false as const, error: "Invalid visibility" };

    const text = (content ?? "").trim();
    const img = image?.trim() || null;

    if (!text && !img)
      return { success: false as const, error: "Post can't be empty" };

    if (text.length > MAX_POST_LENGTH) {
      return {
        success: false as const,
        error: `Posts are limited to ${MAX_POST_LENGTH} characters`,
      };
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (
      img &&
      (!cloudName ||
        img.length > 500 ||
        !img.startsWith(
          `https://res.cloudinary.com/${cloudName}/image/upload/`,
        ))
    ) {
      return { success: false as const, error: "Invalid image" };
    }

    const post = await prisma.post.create({
      data: { content: text || null, image: img, authorId: userId, visibility },
    });

    revalidatePath("/"); // cache for the home page

    return { success: true as const, post };
  } catch (error) {
    console.error("Failed to create post:", error);

    return { success: false as const, error: "Failed to create post" };
  }
}

export async function getPosts(viewerId: string, cursor?: string) {
  try {
    const posts = await prisma.post.findMany({
      where: visiblePostsWhere(viewerId),
      take: PAGE_SIZE,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],

      include: {
        author: { select: authorSelect },

        comments: {
          take: 20, //_count.comments has the real total
          orderBy: { createdAt: "asc" },
          include: { author: { select: authorSelect } },
        },

        likes: {
          take: 50,
          orderBy: { createdAt: "desc" },
          include: { user: { select: authorSelect } },
        },
        _count: { select: { likes: true, comments: true } },
      },
    });

    const liked =
      viewerId && posts.length
        ? await prisma.like.findMany({
            where: {
              userId: viewerId,
              postId: {
                in: posts.map((p) => p.id),
              },
            },
            select: { postId: true },
          })
        : [];
    const likedIds = new Set(liked.map((l) => l.postId));

    return posts.map((p) => ({
      ...p,
      likedByMe: likedIds.has(p.id),
    }));
  } catch (error) {
    console.error("Error in getPosts", error);

    throw new Error("Failed to fetch posts");
  }
}

export async function toggleLike(postId: string) {
  try {
    const userId = await getDbUserId();
    if (!userId) return { success: false as const, error: "Not signed in" };

    const post = await getVisiblePost(postId, userId);

    if (!post) return { success: false as const, error: "Post not found" };

    // delete first: if a like existed, unlike;
    const removed = await prisma.like.deleteMany({ where: { userId, postId } });

    if (removed.count > 0) {
      await prisma.notification.deleteMany({
        where: { type: "LIKE", creatorId: userId, postId },
      });
    } else {
      try {
        await prisma.$transaction([
          prisma.like.create({ data: { userId, postId } }),
          ...(post.authorId !== userId
            ? [
                prisma.notification.create({
                  data: {
                    type: "LIKE",
                    userId: post.authorId,
                    creatorId: userId,
                    postId,
                  },
                }),
              ]
            : []),
        ]);
      } catch (e) {
        if (!isUniqueViolation(e)) throw e;
      }
    }

    revalidatePath("/");
    return { success: true as const };
  } catch (error) {
    console.error("Failed to toggle like:", error);

    return { success: false as const, error: "Failed to toggle like" };
  }
}

export async function createComment(postId: string, content: string) {
  try {
    const userId = await getDbUserId();
    if (!userId) return { success: false as const, error: "Not signed in" };

    const text = (content ?? "").trim();
    if (!text)
      return { success: false as const, error: "Comment can't be empty" };

    if (text.length > MAX_COMMENT_LENGTH) {
      return {
        success: false as const,
        error: `Comment are limited to ${MAX_COMMENT_LENGTH} characters`,
      };
    }

    const post = await getVisiblePost(postId, userId);

    if (!post) return { success: false as const, error: "Post not found" };

    // Create comment and notification in a transaction
    const comment = await prisma.$transaction(async (tx) => {
      // Create comment first
      const newComment = await tx.comment.create({
        data: {
          content: text,
          authorId: userId,
          postId,
        },
      });

      // Create notification if commenting on someone else's post
      if (post.authorId !== userId) {
        await tx.notification.create({
          data: {
            type: "COMMENT",
            userId: post.authorId,
            creatorId: userId,
            postId,
            commentId: newComment.id,
          },
        });
      }

      return newComment;
    });

    revalidatePath("/");
    return { success: true as const, comment };
  } catch (error) {
    console.error("Failed to create comment:", error);

    return { success: false as const, error: "Failed to create comment" };
  }
}

export async function updatePostVisibility(
  postId: string,
  visibility: Visibility,
) {
  try {
    const userId = await getDbUserId();
    if (!userId) return { success: false as const, error: "Not signed in" };
    if (!isVisibility(visibility))
      return { success: false as const, error: "Invalid visibility" };

    const result = await prisma.post.updateMany({
      where: { id: postId, authorId: userId }, // owner only
      data: { visibility },
    });
    if (result.count === 0)
      return { success: false as const, error: "Not allowed" };

    revalidatePath("/");
    return { success: true as const };
  } catch (error) {
    console.error("Failed to update visibility:", error);
    return { success: false as const, error: "Failed to update visibility" };
  }
}

export async function deletePost(postId: string) {
  try {
    const userId = await getDbUserId();
    if (!userId) return { success: false as const, error: "Not signed in" };

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) return { success: false as const, error: "Post not found" };

    if (post.authorId !== userId)
      return { success: false as const, error: "Not allowed" };

    await prisma.post.delete({
      where: { id: postId },
    });

    revalidatePath("/"); // purge the cache
    return { success: true as const };
  } catch (error) {
    console.error("Failed to delete post:", error);
    return { success: false as const, error: "Failed to delete post" };
  }
}
