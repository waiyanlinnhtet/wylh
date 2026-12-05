import Navbar from "@/components/ui/layout/Navbar";
import PostCard from "@/components/ui/layout/PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { getPosts } from "@/features/posts/actions/post.action";
import CreatePost from "@/features/posts/components/CreatePost";
import { syncUser } from "@/lib/auth/auth";
import { Loader2Icon } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function HomeContent() {
  const user = await syncUser();

  if (!user) {
    redirect("/authentication");
  }

  const posts = await getPosts(user.id);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-1">
      <Navbar />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-10">
        <div className="space-y-4 lg:col-span-6">
          <div className="hidden lg:block pt-2">
            <CreatePost />
          </div>

          {posts.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No posts yet. Be the first to share something.
            </p>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} dbUserId={user.id} />
            ))
          )}
        </div>

        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-20">Community</div>
        </aside>
        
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
