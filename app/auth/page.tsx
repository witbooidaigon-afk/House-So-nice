import { Suspense } from "react";
import { AuthPanel } from "@/components/auth/auth-panel";
import { Footer } from "@/components/site/footer";

export default function AuthPage() {
  return (
    <>
      <Suspense>
        <AuthPanel />
      </Suspense>
      <Footer minimal />
    </>
  );
}

