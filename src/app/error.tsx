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
      <ErrorState title="Algo salió mal al cargar esta página" action={<div className="flex justify-center gap-3"><Button onClick={reset}>Intentar de nuevo</Button><ButtonLink href="/" variant="secondary">Ir al inicio</ButtonLink></div>}>
        Inténtalo de nuevo. Si el problema continúa, comunícate con la oficina de la iglesia.
      </ErrorState>
    </div>
  );
}
