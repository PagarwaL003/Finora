import { useEffect } from "react";

export const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · Finora` : "Finora · Personal Finance";
  }, [title]);
};
