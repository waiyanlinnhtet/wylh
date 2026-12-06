import ThemeSwitcherButton from "./ThemeSwitcherButton";
import DesktopNavbar from "./DesktopNavbar";
import { Pacifico } from "next/font/google";



const pacifico = Pacifico({
    subsets: ["latin"],
    weight: "400",
});

function Navbar() {    

  return (
    <>
      <nav className="md:sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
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

export default Navbar;
