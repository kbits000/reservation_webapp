import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const session = await auth();
  if (session) {
    redirect("/post_login");
  }
  redirect("/api/auth/signin?callbackUrl=/post_login");
}
