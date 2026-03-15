import { useTheme } from "next-themes";
import { useMemo } from "react";

/**
 * Resolves a CSS variable (e.g. --chart-1) to a computed color string (e.g. rgb(...))
 * so it can be used by Recharts and other libs that don't read CSS variables.
 */
function getComputedChartColor(cssVar: string): string {
  if (typeof document === "undefined") return "";
  const el = document.createElement("div");
  el.style.background = `var(${cssVar})`;
  el.style.position = "absolute";
  el.style.visibility = "hidden";
  el.style.pointerEvents = "none";
  document.documentElement.appendChild(el);
  const style = getComputedStyle(el);
  const value = style.backgroundColor;
  el.remove();
  if (value && value !== "rgba(0, 0, 0, 0)") return value;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
  return raw || "";
}

const CHART_VARS = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"] as const;

export function useChartColors(): { chartColors: string[]; gridStroke: string } {
  const { resolvedTheme } = useTheme();

  return useMemo(() => {
    const chartColors = CHART_VARS.map((v) => getComputedChartColor(v));
    const gridStroke = getComputedChartColor("--border");
    return { chartColors, gridStroke: gridStroke || "rgba(0,0,0,0.1)" };
  }, [resolvedTheme]);
}
