import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { UserButton } from "@clerk/nextjs";
import { getDbUser } from "@/lib/auth/auth";

async function DesktopNavbar() {
    const user = await getDbUser();
  return (
    <div className="hidden md:flex items-center space-x-4">
      {/* home button */}
      <Button
        variant={"ghost"}
        nativeButton={false}
        className={"flex items-center rounded-2xl gap-1"}
        render={<Link href={"/"} />}
      >
        <Image
          src={"/home.svg"}
          alt="Home"
          width={24}
          height={24}
          className="brightness-0 dark:invert"
        />
      </Button>
      {/* noti button */}
      <Button
        variant={"ghost"}
        nativeButton={false}
        className={"flex items-center rounded-2xl gap-1"}
        render={<Link href={"/notifications"} />}
      >
        <Image
          src={"/bell.svg"}
          alt="notifications"
          width={24}
          height={24}
          className="brightness-0 dark:invert"
        />
      </Button>
      {/* profile button */}
      <Button
        variant={"ghost"}
        nativeButton={false}
        className={"flex items-center rounded-2xl gap-1"}
        render={<Link href={user ? `/profile/${user.username}` : "/"} />}
        >
            <Image
            src={"/user.svg"}
            alt="profile"
            width={24}
            height={24}
            className="brightness-0 dark:invert"
            />
        </Button>
        {/* clerk user button */}
        <UserButton />
    </div>
  );
}

export default DesktopNavbar;
