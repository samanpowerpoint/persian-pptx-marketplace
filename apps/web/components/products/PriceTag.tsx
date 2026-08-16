export interface PriceTagProps {
  priceToman: number;
  compareAtPriceToman?: number | null;
}

function formatToman(value: number): string {
  return `${value.toLocaleString("fa-IR")} تومان`;
}

export function PriceTag({ priceToman, compareAtPriceToman }: PriceTagProps): JSX.Element {
  const hasDiscount = compareAtPriceToman !== null && compareAtPriceToman !== undefined && compareAtPriceToman > priceToman;

  return (
    <div className="flex items-baseline gap-2">
      <span className="text-base font-semibold text-foreground">{formatToman(priceToman)}</span>
      {hasDiscount && (
        <span className="text-sm text-foreground-muted line-through">{formatToman(compareAtPriceToman)}</span>
      )}
    </div>
  );
}
