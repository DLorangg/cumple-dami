import BirthdayInvite from "@/components/BirthdayInvite";
import { getAllGiftStates } from "@/lib/gifts-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { mode, gifts } = await getAllGiftStates({});

  return <BirthdayInvite initialGifts={gifts} initialMode={mode} />;
}
