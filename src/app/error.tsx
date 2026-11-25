"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="container-page section-pad max-w-2xl">
      <ErrorState title="Something went wrong loading this page" action={<div className="flex justify-center gap-3"><Button onClick={reset}>Try again</Button><ButtonLink href="/" variant="secondary">Go home</ButtonLink></div>}>
        Please try again. If the problem continues, contact the church office.
      </ErrorState>
    </div>
  );
}
