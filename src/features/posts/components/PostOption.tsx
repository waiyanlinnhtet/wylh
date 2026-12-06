"use client";

import { updatePostVisibility } from "@/features/posts/actions/post.action";
import Image from "next/image";
import { useOptimistic, useState, useTransition } from "react";
import toast from "react-hot-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Globe, Loader2Icon, Trash2, Users } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Visibility = "PUBLIC" | "FOLLOWERS";

interface PostOptionProps {
  postId: string;
  visibility: Visibility;
  isDeleting: boolean;
  onDelete: () => Promise<void>;
}

function PostOption({
  postId,
  visibility,
  isDeleting,
  onDelete,
}: PostOptionProps) {
  const [current, setOptimisticVisibility] = useOptimistic(visibility);
  const [isSaving, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const toggleVisibility = () => {
    if (isSaving) return;

    const next: Visibility = current === "PUBLIC" ? "FOLLOWERS" : "PUBLIC";

    startTransition(async () => {
      setOptimisticVisibility(next);
      try {
        const res = await updatePostVisibility(postId, next);
        if (!res.success) throw new Error(res.error);

        toast.success(
          next === "PUBLIC"
            ? "Post is now public"
            : "Post is now followers only",
        );
      } catch (error) {
        // useOptimistic goes back to the real value when the transition ends.
        toast.error("Couldn't change visibility");
        console.error(error);
      }
    });
  };

  const handleConfirmDelete = async () => {
    await onDelete();
    setDeleteOpen(false);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant={"ghost"}
              size={"icon"}
              className="size-9 shrink-0 rounded-full"
              aria-label="Post Option"
            >
              {isSaving || isDeleting ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : (
                <Image
                  src={"/grip.svg"}
                  alt=""
                  width={20}
                  height={20}
                  className="brightness-0 dark:invert"
                />
              )}
            </Button>
          }
        />

        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={toggleVisibility} disabled={isSaving}>
            {current === "PUBLIC" ? (
              <>
                <Users className="size-4" />
                Followers only
              </>
            ) : (
              <>
                <Globe className="size-4" />
                Public
              </>
            )}
          </DropdownMenuItem>

          <DropdownMenuItem
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
            disabled={isDeleting}
          >
            <Trash2 className="size-4" />
            Delete post
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete post</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-500 hover:bg-red-600"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default PostOption;
