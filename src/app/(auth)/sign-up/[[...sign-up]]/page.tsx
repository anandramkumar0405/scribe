import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)]">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-medium text-[var(--foreground)] mb-1" style={{ fontFamily: "var(--font-heading)" }}>
          Scribe
        </h1>
        <p className="text-sm text-gray-500">App planning for vibe coders</p>
      </div>
      <SignUp />
    </div>
  );
}
