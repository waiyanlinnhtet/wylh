import MobileNavbar from "@/components/layout/MobileNavbar";
import Navbar from "@/components/layout/Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import { getPosts } from "@/features/posts/actions/post.action";
import MobileCreatePost from "@/features/posts/components/MobileCreatePost";
import PostCard from "@/features/posts/components/PostCard";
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

      <div className="hidden md:block">
        <MobileCreatePost />
      </div>
      
      <MobileNavbar />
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
