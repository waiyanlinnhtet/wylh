import Link from "next/link";
import { Button } from "../button";
import Image from "next/image";
import { currentUser } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";

async function DesktopNavbar() {
    const user = await currentUser();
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
        render={<Link href={`/profile/${user?.username ?? user?.emailAddresses[0].emailAddress.split("@")[0]}`} />}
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
