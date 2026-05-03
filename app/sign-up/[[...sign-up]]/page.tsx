import { AuthShell } from "@/components/AuthShell";
import { FirebaseAuthForm } from "@/components/FirebaseAuthForm";

export default function Page() {
  return (
    <AuthShell
      title="Sign up"
      subtitle="Create your account to store results, manage uploads, and continue across sessions."
    >
      <FirebaseAuthForm mode="sign-up" />
    </AuthShell>
  );
}
