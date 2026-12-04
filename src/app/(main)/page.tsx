import Navbar from "@/components/ui/layout/Navbar";
import PostCard from "@/components/ui/layout/PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { getPosts } from "@/features/posts/actions/post.action";
import CreatePost from "@/features/posts/components/CreatePost";
import { getDbUserId, syncUser } from "@/lib/auth/auth";
import { Loader2Icon } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";


async function HomeContent() {
  const user = await syncUser();
  const posts = await getPosts();
  const dbUserId = await getDbUserId();
  
  if (!user) {
    redirect("/authentication");
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-1">
      <Navbar />
      <div className="grid grid-cols-1 gap-0 lg:grid-cols-10">
        <div className="hidden lg:block lg:col-span-6 pt-2">
          <CreatePost />
        </div>

        <div className="space-y-4 lg:col-span-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} dbUserId={dbUserId} />
          ))}
        </div>
      </div>

      <div className="hidden lg:col-span-4 sticky top-20">
        Community
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Skeleton>
            <Loader2Icon className="animate-spin items-center justify-center" />
          </Skeleton>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
