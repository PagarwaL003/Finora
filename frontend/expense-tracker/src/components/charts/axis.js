import { formatCurrency } from "../../utils/helper";

export const compactTick = (v) => formatCurrency(v, { compact: true });
