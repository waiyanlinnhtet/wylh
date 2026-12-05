"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createPost } from "../actions/post.action";
import toast from "react-hot-toast";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2Icon } from "lucide-react";

type Visibility = "PUBLIC" | "FOLLOWERS";

function CreatePost({ onPosted }: { onPosted?: () => void }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [visibility] = useState<Visibility>("PUBLIC");

  const handleSubmit = async () => {
    if ((!content.trim() && !imageUrl) || isPosting) return;

    setIsPosting(true);

    try {
      const result = await createPost(content, imageUrl, visibility);

      if (!result.success) {
        toast.error(result.error || "Failed to create post");
        return;
      }

      setContent("");
      setImageUrl("");
      setShowImageUpload(false);

      toast.success("Post created");

      onPosted?.();
      router.refresh();
    } catch (error) {
      console.error("Failed to create post:", error);
      toast.error("Failed to create post");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <Card className="mb-4">
      <CardContent className="pt-1">
        <div className="space-y-2">
          <p className="font-bold">Create new post</p>

          <div className="flex space-x-4">
            <Textarea
              placeholder="What's on your mind..."
              className="min-h-25 resize-none focus-visible:ring-0 p-2 text-base"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isPosting}
              maxLength={2000}
            />
          </div>

          {/* to do image */}

          <div className="flex items-center justify-between border-t pt-2">
            <div className="ml-4 flex items-center space-x-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => setShowImageUpload(!showImageUpload)}
                disabled={isPosting}
                aria-label="Toggle image upload"
              >
                <Image
                  src={"/gallery.svg"}
                  alt=""
                  width={35}
                  height={35}
                  className="dark:invert"
                />
              </Button>
              
            </div>

            <div className="mr-4">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleSubmit}
                disabled={(!content.trim() && !imageUrl) || isPosting}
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