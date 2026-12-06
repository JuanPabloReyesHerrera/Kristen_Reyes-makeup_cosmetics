import type { Metadata } from "next";
import { LoginForm } from "@/features/admin";

export const metadata: Metadata = {
  title: "Entrar al panel",
  robots: { index: false },
};

export default async function AdminLoginRoute({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <LoginForm initialError={error ?? null} />
    </div>
  );
}
