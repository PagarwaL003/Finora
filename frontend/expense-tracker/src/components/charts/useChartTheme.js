import { useTheme } from "../../context/themeContext";

/** SVG presentation attributes can't read CSS variables reliably, so charts pick colors here. */
export const useChartTheme = () => {
  const dark = useTheme().resolved === "dark";
  return {
    tick: { fontSize: 11, fill: dark ? "#8e9bb2" : "#64748b" },
    grid: dark ? "#1f2937" : "#eef1f6",
    cursorFill: dark ? "rgba(148,163,184,0.08)" : "#f1f5f9",
    cursorStroke: dark ? "#3a4760" : "#cbd5e1",
    dotStroke: dark ? "#111827" : "#ffffff",
  };
};
