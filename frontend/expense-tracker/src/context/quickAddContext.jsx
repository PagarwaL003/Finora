import { createContext, useContext } from "react";

/**
 * Lets any screen open the global "add transaction" dialog and react to saves.
 * `dataVersion` increments after every create/update/delete so pages can refetch.
 */
export const QuickAddContext = createContext({
  openQuickAdd: () => {},
  notifyChange: () => {},
  dataVersion: 0,
});

export const useQuickAdd = () => useContext(QuickAddContext);
