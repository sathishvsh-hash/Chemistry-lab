import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';

export interface LineChartConfig {
  title: string;
  subtitle: string;
  dataSourceLabel: string;
  data: Record<string, number | string>[];
  xKey: string;
  xLabel: string;
  yLabel: string;
  yDomain?: [number, number];
  lines: { dataKey: string; name: string; color: string }[];
  referenceX?: { value: number; label: string; color?: string };
}

export interface BarChartConfig {
  title: string;
  subtitle: string;
  dataSourceLabel: string;
  data: Record<string, number | string>[];
  xKey: string;
  xLabel: string;
  yLabel: string;
  bars: { dataKey: string; name: string; color: string; stackId?: string }[];
}

export const ScientificLineGraph: React.FC<{ config: LineChartConfig }> = ({ config }) => {
  return (
    <div className="border border-slate-200 rounded-lg p-4 bg-white space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{config.title}</h4>
          <p className="text-xs text-slate-500">{config.subtitle}</p>
        </div>
        <span className="text-[11px] font-mono text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 self-start sm:self-auto">
          {config.dataSourceLabel}
        </span>
      </div>

      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={config.data} margin={{ top: 14, right: 20, left: 10, bottom: 22 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis
              dataKey={config.xKey}
              tick={{ fontSize: 11, fill: '#475569' }}
              label={{ value: config.xLabel, position: 'insideBottom', offset: -12, fontSize: 11, fill: '#334155' }}
            />
            <YAxis
              domain={config.yDomain}
              tick={{ fontSize: 11, fill: '#475569' }}
              label={{ value: config.yLabel, angle: -90, position: 'insideLeft', fontSize: 11, fill: '#334155' }}
            />
            <Tooltip
              contentStyle={{ fontSize: '12px', borderRadius: '6px', borderColor: '#CBD5E1' }}
            />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: '11px' }} />
            {config.referenceX && (
              <ReferenceLine
                x={config.referenceX.value}
                stroke={config.referenceX.color ?? '#DC2626'}
                strokeDasharray="4 4"
                label={{
                  value: config.referenceX.label,
                  position: 'top',
                  fontSize: 10,
                  fill: config.referenceX.color ?? '#DC2626',
                }}
              />
            )}
            {config.lines.map((line) => (
              <Line
                key={line.dataKey}
                type="monotone"
                dataKey={line.dataKey}
                name={line.name}
                stroke={line.color}
                strokeWidth={2.2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const ScientificBarGraph: React.FC<{ config: BarChartConfig }> = ({ config }) => {
  return (
    <div className="border border-slate-200 rounded-lg p-4 bg-white space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{config.title}</h4>
          <p className="text-xs text-slate-500">{config.subtitle}</p>
        </div>
        <span className="text-[11px] font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 self-start sm:self-auto">
          {config.dataSourceLabel}
        </span>
      </div>

      {config.data.length === 0 ? (
        <div className="h-56 flex items-center justify-center bg-slate-50 rounded border border-dashed border-slate-200 text-xs text-slate-500">
          Record observation trials to populate this chart with experimental data.
        </div>
      ) : (
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={config.data} margin={{ top: 14, right: 20, left: 10, bottom: 22 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey={config.xKey}
                tick={{ fontSize: 11, fill: '#475569' }}
                label={{ value: config.xLabel, position: 'insideBottom', offset: -12, fontSize: 11, fill: '#334155' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#475569' }}
                label={{ value: config.yLabel, angle: -90, position: 'insideLeft', fontSize: 11, fill: '#334155' }}
              />
              <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '6px', borderColor: '#CBD5E1' }} />
              <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: '11px' }} />
              {config.bars.map((b) => (
                <Bar
                  key={b.dataKey}
                  dataKey={b.dataKey}
                  name={b.name}
                  fill={b.color}
                  stackId={b.stackId}
                  radius={b.stackId ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
