import { createClerkClient } from "@clerk/backend";

let client: ReturnType<typeof createClerkClient> | null = null;

function getClient() {
  if (!client) {
    client = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
  }
  return client;
}

export async function getClerkUser(userId: string): Promise<{
  name: string;
  email: string;
}> {
  try {
    const user = await getClient().users.getUser(userId);
    const name =
      user.fullName ||
      [user.firstName, user.lastName].filter(Boolean).join(" ") ||
      user.emailAddresses[0]?.emailAddress?.split("@")[0] ||
      "Unknown";
    const email = user.emailAddresses[0]?.emailAddress || "";
    return { name, email };
  } catch {
    return { name: "Unknown", email: "" };
  }
}
