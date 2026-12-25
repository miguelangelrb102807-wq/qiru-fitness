"use client";

import { useEffect } from "react";
import { applyCloudState, QiruState } from "@/lib/qiruStore";

export default function CloudSync() {
  useEffect(() => {
    let isMounted = true;

    const pullFromCloud = async () => {
      try {
        const res = await fetch("/api/cloud", { cache: "no-store" });
        if (!res.ok) return;

        const data: { state?: QiruState; updated_at?: string } = await res.json();
        if (!isMounted || !data?.state || !data?.updated_at) return;

        const changed = applyCloudState(data.state, data.updated_at);
        if (changed) {
          // Recarga suave para que los componentes muestren los datos nuevos de la nube
          window.location.reload();
        }
      } catch {
        // Si no hay internet o falla la red, sigue funcionando con los datos locales
      }
    };

    // 1. Descargar cambios apenas abre la app en el celular
    pullFromCloud();

    // 2. Descargar cambios si el usuario vuelve a la pestaña o app
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        pullFromCloud();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // 3. Revisar cada 30 segundos en segundo plano
    const interval = setInterval(pullFromCloud, 30000);

    return () => {
      isMounted = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(interval);
    };
  }, []);

  return null;
}
