export interface SlideCanvasProps {
  /** Real preview image URL, once the backend renders one. Falls back to the abstract placeholder when absent. */
  imageUrl?: string | null;
  alt: string;
  slideNumber?: number;
  accentTone?: "neutral" | "accent";
  className?: string;
  /**
   * Optional category slug (e.g. `product.category.slug`) — selects a
   * deterministic placeholder motif appropriate to that category. When
   * absent, a motif is still chosen deterministically, derived from
   * `alt`/`slideNumber` — never random, so the same inputs always render
   * the same motif.
   */
  categorySlug?: string;
}

type Motif = "lines" | "bars" | "grid" | "diagram" | "quote";

const MOTIF_ORDER: Motif[] = ["lines", "bars", "grid", "diagram", "quote"];

/**
 * Presentation-only category → motif mapping.
 * This is a display choice, not part of the category data model.
 */
const CATEGORY_MOTIFS: Record<string, Motif> = {
  academic: "lines",
  education: "quote",
  medical: "diagram",
  business: "bars",
  management: "diagram",
  engineering: "grid",
  humanities: "quote",
  corporate: "bars",
};

/**
 * Small deterministic string hash.
 * Same input always produces the same output.
 */
function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function resolveMotif(
  categorySlug: string | undefined,
  alt: string,
  slideNumber: number | undefined,
): Motif {
  if (categorySlug) {
    const categoryMotif = CATEGORY_MOTIFS[categorySlug];

    if (categoryMotif) {
      return categoryMotif;
    }
  }

  const seed = `${alt}:${slideNumber ?? ""}`;

  const motifIndex = hashString(seed) % MOTIF_ORDER.length;

  return MOTIF_ORDER[motifIndex] ?? "lines";
}
export function SlideCanvas({
  imageUrl,
  alt,
  slideNumber,
  accentTone = "neutral",
  className = "",
  categorySlug,
}: SlideCanvasProps): JSX.Element {
  if (imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- placeholder path only; real product images route through next/image once product pages exist (Phase 4/5).
    return (
      <div className={["relative aspect-video overflow-hidden rounded-lg border border-border bg-surface", className].join(" ")}>
        <img src={imageUrl} alt={alt} className="h-full w-full object-cover" />
      </div>
    );
  }

  const barTone = accentTone === "accent" ? "bg-accent-200 dark:bg-accent-800" : "bg-border";
  const lineTone = accentTone === "accent" ? "bg-accent-100 dark:bg-accent-900" : "bg-border/70";
  const dotTone = accentTone === "accent" ? "bg-accent-300 dark:bg-accent-700" : "bg-border";
  const motif = resolveMotif(categorySlug, alt, slideNumber);

  return (
    <div
      role="img"
      aria-label={alt}
      className={[
        "relative flex aspect-video flex-col overflow-hidden rounded-lg border border-border bg-surface px-5 py-4",
        className,
      ].join(" ")}
    >
      <div className={["h-2 w-2/5 shrink-0 rounded-full", barTone].join(" ")} />

      {motif === "lines" && (
        <div className="flex flex-1 flex-col justify-center gap-1.5">
          <div className={["h-1.5 w-4/5 rounded-full", lineTone].join(" ")} />
          <div className={["h-1.5 w-3/5 rounded-full", lineTone].join(" ")} />
          <div className={["h-1.5 w-2/3 rounded-full", lineTone].join(" ")} />
        </div>
      )}

      {motif === "bars" && (
        <div className="flex flex-1 items-end justify-center gap-1.5 pb-1">
          {[40, 65, 50, 85, 30].map((heightPercent, index) => (
            <div
              key={index}
              className={["w-2 rounded-t-sm", lineTone].join(" ")}
              style={{ height: `${heightPercent}%` }}
            />
          ))}
        </div>
      )}

      {motif === "grid" && (
        <div className="grid flex-1 grid-cols-3 grid-rows-2 gap-1 py-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="rounded-sm border border-border/70" />
          ))}
        </div>
      )}

      {motif === "diagram" && (
        <div className="flex flex-1 items-center justify-center gap-2.5">
          <span className={["h-3 w-3 shrink-0 rounded-full", dotTone].join(" ")} />
          <span className="h-px w-6 bg-border" />
          <span className={["h-3 w-3 shrink-0 rounded-full", dotTone].join(" ")} />
          <span className="h-px w-6 bg-border" />
          <span className={["h-3 w-3 shrink-0 rounded-full", dotTone].join(" ")} />
        </div>
      )}

      {motif === "quote" && (
        <div className="flex flex-1 flex-col justify-center gap-2">
          <div className={["h-2.5 w-3/5 rounded-full", lineTone].join(" ")} />
          <div className={["h-1.5 w-2/5 rounded-full", lineTone].join(" ")} />
        </div>
      )}

      {slideNumber !== undefined && (
        <span className="absolute bottom-2 start-2 rounded-md bg-surface-raised px-1.5 py-0.5 text-[10px] font-medium text-foreground-muted">
          {slideNumber}
        </span>
      )}
    </div>
  );
}
