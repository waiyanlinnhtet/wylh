"use client";

import {
  createComment,
  deletePost,
  getPosts,
  toggleLike,
} from "@/features/posts/actions/post.action";
import { SignInButton, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import PostOption from "./PostOption";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Loader2Icon, Users } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Posts = Awaited<ReturnType<typeof getPosts>>;
type Post = Posts[number];

const DEFAULT_AVATAR = "/user.svg";

function PostCard({ post, dbUserId }: { post: Post; dbUserId: string | null }) {
  const router = useRouter();
  const { user, isLoaded } = useUser();

  const [newComment, setNewComment] = useState("");
  const [isCommenting, setIsCommenting] = useState(false);
  const [showComment, setShowComment] = useState(false);

  const [isLiking, setIsLiking] = useState(false);
  const [showLikes, setShowLikes] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);

  const [optimisticLikes, setOptmisticLikes] = useState(post._count.likes);

  const [hasLiked, setHasLiked] = useState(post.likedByMe);

  const handleLike = async () => {
    if (isLiking || !dbUserId) return;

    const previousLiked = hasLiked;
    const previousLikes = optimisticLikes;

    try {
      setIsLiking(true);

      setHasLiked(!previousLiked);
      setOptmisticLikes(previousLikes + (previousLiked ? -1 : 1));

      const result = await toggleLike(post.id);
      if (!result?.success) throw new Error(result?.error || "Like failed");
    } catch (error) {
      setHasLiked(previousLiked);
      setOptmisticLikes(previousLikes);

      toast.error("Failed to update like");
      console.log(error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleAddComment = async () => {
    const content = newComment.trim();

    if (!content || isCommenting || !dbUserId) return;

    try {
      setIsCommenting(true);

      const result = await createComment(post.id, content);

      if (!result?.success) {
        throw new Error("Comment failed");
      }

      setNewComment("");
      setShowComment(true);

      toast.success("Comment posted");

      router.refresh();
    } catch (error) {
      toast.error("Failed to add comment");
      console.log(error);
    } finally {
      setIsCommenting(false);
    }
  };

  const handleDeletePost = async () => {
    if (isDeleting) return;

    try {
      setIsDeleting(true);

      const result = await deletePost(post.id);

      if (!result.success) {
        throw new Error(result.error || "Delete failed");
      }

      toast.success("Post deleted");

      router.refresh();
    } catch (error) {
      toast.error("Failed to delete post");
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  const author = post.author;

  return (
    <Card className="mt-2 overflow-hidden border-border/70">
      <CardContent className="p-4 sm:p-5">
        {/* post header */}
        <div className="flex items-start gap-3">
          <Link href={`/profile/${author.username}`} className="shrink-0">
            <Avatar className="size-10">
              <AvatarImage
                src={author.image || DEFAULT_AVATAR}
                alt={`${author.name || author.username}'s avatar`}
              />
            </Avatar>
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              href={`/profile/${author.username}`}
              className="block truncate font-semibold hover:underline"
            >
              {author.name || author.username}
            </Link>

            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Link
                href={`/profile/${author.username}`}
                className="hover:text-primary"
              >
                @{author.username}
              </Link>

              <span>•</span>

              <span>{formatDistanceToNow(new Date(post.createdAt))} ago</span>

              {post.visibility === "FOLLOWERS" && (
                <>
                  <span>•</span>
                  <span
                    className="inline-flex items-center gap-1"
                    title="Visible to followers only"
                    aria-label="Followers only"
                  >
                    <Users className="size-3" />
                  </span>
                </>
              )}
            </div>
          </div>

          {/* check current user = post author */}
          {dbUserId === author.id && (
            <div className="shrink-0">
              <PostOption
                postId={post.id}
                visibility={post.visibility}
                isDeleting={isDeleting}
                onDelete={handleDeletePost}
              />
            </div>
          )}
        </div>

        {/* post content */}
        {post.content && (
          <p className="mt-4 mb-3 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word">
            {post.content}
          </p>
        )}

        {/* post image */}
        {post.image && (
          <div className="relative mt-3 overflow-hidden rounded-xl bg-muted">
            <Image
              src={post.image}
              alt="Post image"
              width={1200}
              height={800}
              sizes="(max-width: 640px) 100vw, 600px"
              className="h-auto max-h-125 w-full object-contain"
            />
          </div>
        )}

        {/* like & comment button */}
        <div className="mt-4 flex items-center gap-5 border-t pt-3">
          {/* like */}
          {isLoaded && user ? (
            <div className="flex items-center gap-0">
              <Button
                variant={"ghost"}
                size={"icon-sm"}
                disabled={isLiking || !dbUserId}
                onClick={handleLike}
                className="rounded-full"
              >
                {isLiking ? (
                  <Loader2Icon className="size-5 animate-spin" />
                ) : (
                  <Image
                    src={hasLiked ? "/heart-filled.svg" : "/heart.svg"}
                    alt={hasLiked ? "Unlike" : "Like"}
                    width={20}
                    height={20}
                    className={hasLiked ? "" : "brightness-0 dark:invert"}
                  />
                )}
              </Button>

              <Button
                type="button"
                variant={"ghost"}
                onClick={() => setShowLikes(true)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {optimisticLikes} {optimisticLikes === 1 ? "like" : "likes"}
              </Button>
            </div>
          ) : (
            <SignInButton mode="modal">
              <Button variant={"ghost"} size={"sm"}>
                <Image
                  src="/heart.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="brightness-0 dark:invert"
                />
                {optimisticLikes}
              </Button>
            </SignInButton>
          )}

          <div className="flex items-center gap-2">
            <Button
              variant={"ghost"}
              size={"icon-sm"}
              onClick={() => setShowComment((prev) => !prev)}
              className="rounded-full"
            >
              <Image
                src={showComment ? "/chat-filled.svg" : "/chat.svg"}
                alt=""
                width={20}
                height={20}
                className={showComment ? "" : "brightness-0 dark:invert"}
              />
            </Button>

            <span className="text-sm text-muted-foreground">
              {post._count.comments}{" "}
              {post._count.comments === 1 ? "comment" : "comments"}
            </span>
          </div>
        </div>

        {/* comment session */}
        {showComment && (
          <div className="mt-4 space-y-4 border-t pt-4">
            <h4 className="text-center text-sm font-light">Comments</h4>

            {/* display comments */}
            {post.comments.length > 0 ? (
              <div className="space-y-4">
                {post.comments.map((comment) => (
                  <div key={comment.id} className="flex items-start gap-3">
                    <Link
                      href={`/profile/${comment.author.username}`}
                      className="shrink-0"
                    >
                      <Avatar className="size-8">
                        <AvatarImage
                          src={comment.author.image || DEFAULT_AVATAR}
                          alt={`${comment.author.username}'s avatar`}
                        />
                      </Avatar>
                    </Link>

                    <div className="min-w-0 flex-1 rounded-2xl rounded-tl-none border bg-muted/30 p-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Link
                          href={`/profile/${comment.author.username}`}
                          className="text-sm font-semibold hover:underline"
                        >
                          @{comment.author.username}
                        </Link>

                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(comment.createdAt))} ago
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No comments yet. Be the first comment!
              </p>
            )}

            {/* add comment */}
            {isLoaded && user ? (
              <div className="flex items-end gap-2">
                <Textarea
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-10 max-h-32 resize-none"
                  disabled={isCommenting}
                />

                <Button
                  size="icon"
                  variant={"ghost"}
                  onClick={handleAddComment}
                  disabled={!newComment.trim() || isCommenting || !dbUserId}
                  aria-label="Send comment"
                >
                  {isCommenting ? (
                    <Loader2Icon className="animate-spin" />
                  ) : (
                    <Image
                      src={"/plane.svg"}
                      alt=""
                      width={22}
                      height={22}
                      className="brightness-0 dark:invert"
                    />
                  )}
                </Button>
              </div>
            ) : (
              <SignInButton mode="modal">
                <Button variant={"outline"} className={"w-full"}>
                  Sign in to comment
                </Button>
              </SignInButton>
            )}
          </div>
        )}

        <Dialog open={showLikes} onOpenChange={setShowLikes}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-center">Likes</DialogTitle>
            </DialogHeader>

            <div className="max-h-80 overflow-y-auto space-y-3">
              {post.likes.length > 0 ? (
                post.likes
                  .filter((like) => like.user?.username)
                  .map((like) => (
                    <div key={like.id} className="flex items-center gap-3">
                      <Link
                        href={`/profile/${like.user.username}`}
                        onClick={() => setShowLikes(false)}
                      >
                        <Avatar className="size-10">
                          <AvatarImage
                            src={like.user.image || DEFAULT_AVATAR}
                            alt={like.user.username}
                          />
                        </Avatar>
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/profile/${like.user.username}`}
                          onClick={() => setShowLikes(false)}
                          className="text-sm font-semibold hover:underline"
                        >
                          {like.user.name || like.user.username}
                        </Link>

                        <p className="text-xs text-muted-foreground">
                          @{like.user.username}
                        </p>
                      </div>

                      {like.userId === dbUserId && (
                        <span className="text-xs text-primary">You</span>
                      )}
                      {post._count.likes > post.likes.length && (
                        <p className="py-2 text-center text-xs text-muted-foreground">
                          and {post._count.likes - post.likes.length} more
                        </p>
                      )}
                    </div>
                  ))
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No likes yet.
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

export default PostCard;
