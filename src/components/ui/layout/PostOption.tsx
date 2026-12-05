"use client";

import { updatePostVisibility } from "@/features/posts/actions/post.action";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import toast from "react-hot-toast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";
import { Button } from "../button";
import { Globe, Loader2Icon, Trash2, Users } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../alert-dialog";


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
  const router = useRouter();
  const [current, setOptmisticVisibility] = useOptimistic(visibility);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const toggleVisibility = async () => {
    if (isSaving) return;
    
    const next: Visibility = current === "PUBLIC" ? "FOLLOWERS" : "PUBLIC";

    startTransition(async () => {
      setOptmisticVisibility(next);
    })

    try {
      const res = await updatePostVisibility(postId, next);

      if (!res.success) throw new Error(res.error);

      toast.success(next === "PUBLIC" ? "Post is now public" : "Post is now followers only");

      router.refresh();
    } catch (error) {

      toast.error("Couldn't change visibility");

      console.error(error);
    } finally {
      setIsSaving(false);
    }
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
          <DropdownMenuItem 
            onClick={toggleVisibility}
            disabled={isSaving}
          >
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
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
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
