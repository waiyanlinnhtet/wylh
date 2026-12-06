import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AuthForm from "@/features/auth/components/AuthForm";
import { Sparkles } from "lucide-react";
import Image from "next/image";

function AuthPage() {
  return (
    <div className="w-full max-w-md mx-auto px-4 sm:px-0 mt-4">
      <Card className="overflow-hidden border-border/60 shadow-lg">
        <CardHeader className="pb-3 pt-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Image
              src={"/users-group.svg"}
              alt="AuthIcon"
              width={48}
              height={48}
              className="brightness-0 dark:invert"
            />
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-widest text-primary pt-1">
            <Sparkles className="h-4 w-4" />
            Connect & Share
            <Sparkles className="h-4 w-4" />
          </div>

          <CardTitle className="text-2xl font-bold tracking-tight">
            Welcome to Wanhsta!
          </CardTitle>

          <CardDescription className="mx-auto max-w-xs text-sm leading-relaxed">
            Join our community, share your moments, and connect with people who
            matter.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-8 pb-4">
          <AuthForm />
        </CardContent>
      </Card>
    </div>
  );
}

export default AuthPage;
