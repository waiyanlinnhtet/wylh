import { getDbUser } from "@/lib/auth/auth";
import MobileDock from "./MobileDock";

export default async function MobileNavbar() {
  const user = await getDbUser();
  if (!user) return null;

  return <MobileDock username={user.username} />;
}