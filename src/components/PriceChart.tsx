import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatPrice, formatPriceAxis } from '../utils/currency';
import { mergeSeriesForChart, type PriceSeries } from '../utils/priceChart';

export default function PriceChart({
  series,
  currency,
}: {
  series: PriceSeries[];
  currency: string;
}) {
  const hasData = series.some((s) => s.data.length > 0);

  if (!hasData) {
    return (
      <div className="flex h-52 items-center justify-center rounded border border-dashed border-slate-300 px-3 text-center text-xs text-slate-500 sm:h-64 sm:text-sm">
        No price history yet — run a crawl to collect data
      </div>
    );
  }

  const chartData = mergeSeriesForChart(series);

  return (
    <div className="chart-tight h-48 w-full min-w-0 sm:h-72 md:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 4, right: 8, left: 4, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#d5d9d9" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: '#565959' }}
            interval="preserveStartEnd"
            minTickGap={16}
            height={32}
          />
          <YAxis
            width={36}
            tick={{ fontSize: 10, fill: '#565959' }}
            domain={[0, 'auto']}
            tickFormatter={(value) => formatPriceAxis(Number(value), currency)}
          />
          <Tooltip
            formatter={(value, name) => {
              const label = series.find((s) => s.key === name)?.label ?? String(name);
              return [formatPrice(Number(value), currency), label];
            }}
            labelFormatter={(label) => String(label)}
            contentStyle={{
              borderColor: '#d5d9d9',
              borderRadius: '4px',
              fontSize: '12px',
              maxWidth: 'min(280px, calc(100vw - 2rem))',
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: '11px', paddingTop: '8px', width: '100%' }}
            formatter={(value) =>
              value.length > 28 ? `${value.slice(0, 28)}…` : value
            }
          />
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              dot={{ r: 2 }}
              activeDot={{ r: 4 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
