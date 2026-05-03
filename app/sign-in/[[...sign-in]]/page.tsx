import { AuthShell } from "@/components/AuthShell";
import { FirebaseAuthForm } from "@/components/FirebaseAuthForm";

export default function Page() {
  return (
    <AuthShell
      title="Sign in"
      subtitle="Access your reports, uploads, and AI assistant in one secure workspace."
    >
      <FirebaseAuthForm mode="sign-in" />
    </AuthShell>
  );
}
