import type { ProductSummary } from '../types';
import { formatOwnProductLabel } from '../utils/productLabels';

type OwnProductSelectProps = {
  products: ProductSummary[];
  value: number | '';
  onChange: (productId: number) => void;
  disabled?: boolean;
  id?: string;
  label?: string;
  className?: string;
};

export default function OwnProductSelect({
  products,
  value,
  onChange,
  disabled,
  id = 'own-product-select',
  label = 'Your product',
  className = 'min-w-0 w-full max-w-md',
}: OwnProductSelectProps) {
  if (products.length === 0) {
    return <p className="text-sm text-slate-500">Add an own product on the Products tab first.</p>;
  }

  const selected = products.find((p) => p.id === value);

  return (
    <div className={className}>
      {label ? (
        <label htmlFor={id} className="block text-sm font-medium text-slate-600">
          {label}
        </label>
      ) : null}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        title={selected?.name ?? `Product ${selected?.id ?? ''}`}
        className={`${label ? 'mt-1 ' : ''}block w-full min-w-0 max-w-full truncate rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm`}
      >
        {products.map((product) => (
          <option key={product.id} value={product.id} title={product.name ?? `Product ${product.id}`}>
            {formatOwnProductLabel(product)}
          </option>
        ))}
      </select>
    </div>
  );
}
