import { auth } from "@/lib/auth";

const DEMO_USER_ID = "demo-user-0000-0000-000000000000";

export async function getUserId(): Promise<string> {
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }
  return DEMO_USER_ID;
}
