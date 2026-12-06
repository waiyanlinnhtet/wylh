"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Image from "next/image";
import { Globe, Loader2Icon, Users, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/constants";
import { createPost } from "../actions/post.action";
import { uploadImage } from "../lib/uploadImage";

type Visibility = "PUBLIC" | "FOLLOWERS";

function CreatePost({ onPosted }: { onPosted?: () => void }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  // If the upload worked but createPost failed, a retry reuses the uploaded image.
  const uploadedRef = useRef<{ file: File; url: string } | null>(null);

  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [visibility, setVisibility] = useState<Visibility>("PUBLIC");

  // Free the local preview when it changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearImage = () => {
    setFile(null);
    setPreviewUrl("");
    uploadedRef.current = null;
  };

  // Only checks the file and shows a local preview. Nothing is uploaded here.
  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again later
    if (!picked) return;

    if (!ALLOWED_IMAGE_TYPES.includes(picked.type)) {
      toast.error("Use a JPG, PNG, WebP or GIF image");
      return;
    }
    if (picked.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 5 MB or smaller");
      return;
    }

    uploadedRef.current = null;
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const handleSubmit = async () => {
    if ((!content.trim() && !file) || isPosting) return;

    setIsPosting(true);

    try {
      // Upload happens now, together with the post.
      let imageUrl = "";
      if (file) {
        if (uploadedRef.current?.file === file) {
          imageUrl = uploadedRef.current.url;
        } else {
          imageUrl = await uploadImage(file);
          uploadedRef.current = { file, url: imageUrl };
        }
      }

      const result = await createPost(content, imageUrl, visibility);

      if (!result.success) {
        toast.error(result.error || "Failed to create post");
        return;
      }

      setContent("");
      clearImage();

      toast.success("Post created");

      onPosted?.();
      router.refresh();
    } catch (error) {
      console.error("Failed to create post:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to create post",
      );
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <div className="space-y-2">
          {/* <p className="font-bold">Create new post</p> */}

          <div className="flex space-x-4">
            <Textarea
              placeholder="What's on your mind..."
              className="min-h-25 max-h-35 resize-none focus-visible:ring-0 p-2 text-base"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isPosting}
              maxLength={2000}
            />
          </div>

          {previewUrl && (
            <div className="relative w-fit max-w-full overflow-hidden rounded-xl border bg-muted">
              <Image
                src={previewUrl}
                alt="Selected image"
                width={1200}
                height={800}
                className="h-auto max-h-80 w-auto max-w-full"
              />
              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                className="absolute right-2 top-2 rounded-full"
                onClick={clearImage}
                disabled={isPosting}
                aria-label="Remove image"
              >
                <X className="size-4" />
              </Button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            className="hidden"
            onChange={handleFile}
          />

          <div className="flex items-center justify-between border-t pt-2">
            <div className="ml-4 flex items-center space-x-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => fileInputRef.current?.click()}
                disabled={isPosting}
                aria-label="Add image"
              >
                <Image
                  src={"/gallery.svg"}
                  alt=""
                  width={35}
                  height={35}
                  className="dark:invert"
                />
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="gap-1.5 text-muted-foreground"
                onClick={() =>
                  setVisibility((v) =>
                    v === "PUBLIC" ? "FOLLOWERS" : "PUBLIC",
                  )
                }
                disabled={isPosting}
                aria-label={
                  visibility === "PUBLIC"
                    ? "Visible to everyone. Click to limit to followers"
                    : "Visible to followers only. Click to make public"
                }
              >
                {visibility === "PUBLIC" ? (
                  <Globe className="size-4" />
                ) : (
                  <Users className="size-4" />
                )}
                {visibility === "PUBLIC" ? "Public" : "Followers"}
              </Button>
            </div>

            <div className="mr-4">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleSubmit}
                disabled={(!content.trim() && !file) || isPosting}
                aria-label="Post"
              >
                {isPosting ? (
                  <Loader2Icon className="size-5 animate-spin" />
                ) : (
                  <Image
                    src={"/plane.svg"}
                    alt=""
                    width={35}
                    height={35}
                    className="dark:invert"
                  />
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default CreatePost;
