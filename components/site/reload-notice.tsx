"use client";

import { usePathname } from "next/navigation";
import { RefreshCw } from "lucide-react";

import { isChunkError } from "@/lib/lazy";

/**
 * Small notice shown when an on-demand module (scanner, passkey dialog…)
 * cannot load. The page keeps working; the visitor can reload to get the
 * current version.
 */
export function ReloadNotice({ error, onClose }: { error: Error; onClose: () => void }) {
  const es = usePathname().split("/")[1] !== "en";
  const stale = isChunkError(error);
  return (
    <div role="alert" className="reload-notice g-night">
      <p className="text-[15px]">
        {stale ? (es ? "Hay una versión nueva del sitio." : "There is a new version of the site.") : es ? "Este módulo no se pudo cargar." : "This module could not load."}
      </p>
      <div className="flex gap-2">
        <button type="button" className="btn btn--primary !h-9 !px-3 !text-[14px]" onClick={() => window.location.reload()}>
          <RefreshCw className="size-4" aria-hidden="true" />
          {es ? "Recargar" : "Reload"}
        </button>
        <button type="button" className="btn btn--secondary !h-9 !px-3 !text-[14px]" onClick={onClose}>
          {es ? "Cerrar" : "Close"}
        </button>
      </div>
    </div>
  );
}
