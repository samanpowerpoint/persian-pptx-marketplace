import { Star } from "lucide-react";

export interface RatingStarsProps {
  value: number;
  count?: number;
  size?: "sm" | "md";
}

export function RatingStars({ value, count, size = "sm" }: RatingStarsProps): JSX.Element {
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className="flex items-center gap-1" aria-label={`امتیاز ${value} از ۵`}>
      <Star className={[iconSize, "fill-accent-500 text-accent-500"].join(" ")} aria-hidden="true" />
      <span className="text-sm font-medium text-foreground">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-xs text-foreground-muted">({count.toLocaleString("fa-IR")})</span>}
    </div>
  );
}
