import { syncUser } from "@/lib/auth/auth";
import { currentUser } from "@clerk/nextjs/server";
import { Pacifico } from "next/font/google"
import ThemeSwitcherButton from "./ThemeSwitcherButton";
import DesktopNavbar from "./DesktopNavbar";


const pacifico = Pacifico({
    subsets: ["latin"],
    weight: "400",
});

async function Navbar() {
    const user = await currentUser();
    
    if (user) await syncUser();

  return (
    <>
      <nav className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="mx-auto max-w-7xl px-4">
            <div className="flex h-16 items-center justify-between">
                <div className="flex items-center">
                    <span className={`${pacifico.className} text-xl tracking-wider text-primary`}>
                        Wanhsta
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <ThemeSwitcherButton />

                    <DesktopNavbar />
                </div>
            </div>
        </div>
      </nav>
    </>
  )
}

export default Navbar
