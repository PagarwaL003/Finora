import { useEffect, useState } from "react";

/** True once `active` has stayed true for `delay` ms (e.g. a cold-starting API). */
export const useSlowNotice = (active, delay = 4000) => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) {
      setSlow(false);
      return;
    }
    const t = setTimeout(() => setSlow(true), delay);
    return () => clearTimeout(t);
  }, [active, delay]);
  return slow;
};
