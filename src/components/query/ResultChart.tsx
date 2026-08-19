import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "@/lib/format";
import type { ChartSpec, QueryRow } from "@/types";

const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

const axisProps = {
  stroke: "var(--color-muted-foreground)",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
};

const tooltipStyle = {
  contentStyle: {
    background: "var(--color-popover)",
    border: "1px solid var(--color-border)",
    borderRadius: "0.65rem",
    fontSize: "0.78rem",
    color: "var(--color-popover-foreground)",
  },
  formatter: (value: number | string) =>
    typeof value === "number" ? formatNumber(value) : String(value),
};

function truncate(value: unknown) {
  const s = String(value);
  return s.length > 14 ? `${s.slice(0, 13)}…` : s;
}

export function ResultChart({ spec, rows }: { spec: ChartSpec; rows: QueryRow[] }) {
  if (spec.type === "none" || rows.length === 0) return null;
  const height = 280;

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      {spec.title && (
        <h4 className="mb-3 text-sm font-semibold text-foreground">{spec.title}</h4>
      )}
      <ResponsiveContainer width="100%" height={height}>
        {spec.type === "bar" ? (
          <BarChart data={rows} margin={{ left: 4, right: 8, top: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey={spec.xKey} tickFormatter={truncate} {...axisProps} />
            <YAxis tickFormatter={(v) => formatNumber(Number(v), true)} {...axisProps} />
            <Tooltip cursor={{ fill: "var(--color-muted)", opacity: 0.4 }} {...tooltipStyle} />
            {spec.series.map((s, i) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                fill={COLORS[i % COLORS.length]}
                radius={[6, 6, 0, 0]}
              />
            ))}
          </BarChart>
        ) : spec.type === "line" ? (
          <LineChart data={rows} margin={{ left: 4, right: 8, top: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey={spec.xKey} tickFormatter={truncate} {...axisProps} />
            <YAxis tickFormatter={(v) => formatNumber(Number(v), true)} {...axisProps} />
            <Tooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "0.75rem" }} />
            {spec.series.map((s, i) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={2.2}
                dot={false}
              />
            ))}
          </LineChart>
        ) : spec.type === "area" ? (
          <AreaChart data={rows} margin={{ left: 4, right: 8, top: 4 }}>
            <defs>
              <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.55} />
                <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey={spec.xKey} tickFormatter={truncate} {...axisProps} />
            <YAxis tickFormatter={(v) => formatNumber(Number(v), true)} {...axisProps} />
            <Tooltip {...tooltipStyle} />
            {spec.series.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke="var(--color-chart-1)"
                strokeWidth={2.2}
                fill="url(#areaFill)"
              />
            ))}
          </AreaChart>
        ) : (
          <PieChart>
            <Tooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "0.75rem" }} />
            <Pie
              data={rows}
              dataKey={spec.series[0]?.key ?? "value"}
              nameKey={spec.xKey}
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
            >
              {rows.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="var(--color-card)" />
              ))}
            </Pie>
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
