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


function CreatePost() {
    const router = useRouter();
    const [content, setContent] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [isPosting, setIsPosting] = useState(false);
    const [showImageUpload, setShowImageUpload] = useState(false);

    const handleSubmit = async () => {
        if (!content.trim() && !imageUrl) return;

        setIsPosting(true);

        try {
            const result = await createPost(content, imageUrl);
            if (result?.success) {
                setContent("");
                setImageUrl("");
                setShowImageUpload(false);

                toast.success("Post created success");

                router.push("/")
                router.refresh();
            }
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
            />
          </div>

          {/* to do image */}

          <div className="flex items-center justify-between border-t pt-2">
            <div className="flex space-x-2 ml-4">
                <Button
                    type="button"
                    variant={"ghost"}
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
                variant={"ghost"}
                size="icon"
                className="flex items-center"
                onClick={handleSubmit}
                disabled={(!content.trim() && !imageUrl) || isPosting}
            >
                {isPosting ? (
                    <>
                        <Loader2Icon className="size-4 mr-2 animate-spin" />
                        Posting...
                    </>
                ) : (
                    <>
                        <Image
                            src={"/plane.svg"}
                            alt=""
                            width={35}
                            height={35}
                            className="dark:invert"
                        />
                    </>
                )}
            </Button>
            </div>

          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default CreatePost
