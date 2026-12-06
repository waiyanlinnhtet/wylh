"use client";

import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { useSignIn, useSignUp } from "@clerk/nextjs/legacy";
import { useRouter } from "next/navigation";
import { requestSignInToken, setInitialPassword } from "../actions/auth.action";
import { Button } from "@/components/ui/button";
import { FormEvent, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Loader2Icon } from "lucide-react";


type Mode = "signin" | "signup";

function AuthForm() {
    const router = useRouter();

    const { isLoaded: signInLoaded, signIn, setActive: setSignInActive } = useSignIn();
    const { isLoaded: signUpLoaded, signUp, setActive: setSignUpActive } = useSignUp();

    const [mode, setMode] = useState<Mode>("signin");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [code, setCode] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [verified, setVerified] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const switchMode = (next: Mode) => {
        setMode(next);
        setError("");
        setVerifying(false);
        setVerified(false);
    };


    const getMessage = (err: unknown) =>
        isClerkAPIResponseError(err)
            ? err.errors[0]?.longMessage ?? err.errors[0]?.message ?? "Something went wrong."
            : "Something went wrong. Please try again.";

    async function handleSignIn() {
        if (!signInLoaded) return;
        const res = await requestSignInToken(email, password);
        if(!res.ok) {
            setError(res.error);
            return;
        }
        const attempt = await signIn.create({ strategy: "ticket", ticket: res.token });
        if (attempt.status === "complete") {
            await setSignInActive({ session: attempt.createdSessionId });
            router.push("/");
        } else {
            setError("Couldn't complete sign in. Please try again.");
        }
    }

    async function handleSignUp() {
        if (!signUpLoaded) return;
        if (password.length < 8) return setError("Use at least 8 characters.");
        if (password !== confirm) return setError("Password don't match.");

        // No password sent to clerk; it only verifies the email.
        await signUp.create({ emailAddress: email.trim() });
        await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
        setVerifying(true);
    }

    async function handleVerify() {
        if (!signUpLoaded) return;

        if (!verified) {
            const res = await signUp.attemptEmailAddressVerification({ code: code.trim() });
            if (res.status !== "complete") {
                setError("Verification isn't complete. Check the code and try again.")
                return;
            }
            await setSignUpActive({ session: res.createdSessionId });
            setVerified(true);
            console.log("verify:", res.status, res.missingFields, res.unverifiedFields);
        }
        
        // email is now verified, so save password. if fails, retry
        const saved = await setInitialPassword(password);
        if (!saved.ok) {
            setError(saved.error);
            return;
        }
        router.push("/");
    }

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            if (verifying) await handleVerify();
            else if (mode === "signin") await handleSignIn();
            else await handleSignUp();
        } catch (err) {
            console.error("auth form error:", err);
            setError(getMessage(err));
        } finally {
            setLoading(false);
        }
    }
  return (
    <div className="space-y-4">
      {!verifying && (
        <div className="grid grid-cols-2 gap-1 rounded-lg border p-1">
            {(["signin", "signup"] as const).map((m) => (
                <Button
                    key={m}
                    type="button"
                    onClick={() => switchMode(m)}
                    className={`rounded-md py-2 text-sm font-medium transition-colors ${
                        mode === m ? "bg-blue-900 text-white" : "text-black hover:bg-blue-700"
                    }`}
                >
                    {m === "signin" ? "Sign in" : "Create account"}
                </Button>
            ))}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {verifying ? (
            <div className="space-y-2">
                <Label htmlFor="code">
                    Verification code
                </Label>
                <Input
                    id="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                />
                <p className="text-xs text-muted-foreground">
                    We sent a code to {email}.
                </p>
            </div>
        ) : (
            <>
                <div className="space-y-2">
                    <Label htmlFor="email">
                        Email
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">
                        Password
                    </Label>
                    <div className="relative">
                        <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete={mode === "signin" ? "current-password" : "new-password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="pr-10"
                            required
                        />

                        <Button
                            type="button"
                            variant={"ghost"}
                            onClick={() => setShowPassword((s) => !s)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                    </div>
                </div>

                {mode === "signup" && (
                    <div className="space-y-2">
                        <Label htmlFor="confirm">
                            Confirm password
                        </Label>
                        <Input
                            id="confirm"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            required
                        />
                    </div>
                
                )}
            </>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Required by Clerk's bot protection on sign-up */}
        {mode === "signup" && <div id="clerk-captcha" />}

        <Button 
            type="submit" 
            disabled={loading} 
            className="h-11 w-full bg-blue-700 text-white"
        >
          {loading && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
          {verifying ? "Verify email" : mode === "signin" ? "Sign in" : "Create account"}
        </Button>

      </form>
    </div>
  )
}

export default AuthForm;
