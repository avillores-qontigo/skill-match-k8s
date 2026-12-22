import type { ReactNode } from "react";
import { BlotsAvatar } from "@winkfold/avatars/blots";

export function BlobsPlaceholder({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty__avatar">
        <BlotsAvatar name="Vacío" size={120} motion="always" colors="pastel" />
      </div>
      <p>No hay oportunidades para mostrar.</p>
      <p>{children}</p>
    </div>
  );
}
