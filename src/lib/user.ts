const DEMO_USER_ID = "demo-user-0000-0000-000000000000";

export async function getUserId(): Promise<string> {
  const { auth } = await import("@/lib/auth");
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }
  return DEMO_USER_ID;
}
