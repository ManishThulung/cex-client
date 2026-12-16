import { AuthShell } from "@/components/auth-shell";
import Link from "next/link";
import { RegisterForm } from "./register-form";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;
  return (
    <AuthShell
      title="Create your account"
      description="Start trading 400+ markets with zero fees for your first 30 days."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/signin"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <RegisterForm defaultEmail={typeof email === "string" ? email : ""} />
    </AuthShell>
  );
}
