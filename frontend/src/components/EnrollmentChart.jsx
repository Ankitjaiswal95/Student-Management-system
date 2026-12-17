import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

export default function EnrollmentChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#edf0f5" />
        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8a94a6', fontSize: 12 }} dy={10} />
        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8a94a6', fontSize: 12 }} />
        <Tooltip
          cursor={{ fill: '#f4f6fb' }}
          contentStyle={{ border: '1px solid #e8ebf2', borderRadius: 12, boxShadow: '0 8px 24px rgba(30, 43, 73, .08)' }}
          labelFormatter={(label, payload) => payload?.[0]?.payload?.year ? `${label} ${payload[0].payload.year}` : label}
        />
        <Bar dataKey="count" name="Students" fill="#5865e8" radius={[6, 6, 0, 0]} maxBarSize={38} />
      </BarChart>
    </ResponsiveContainer>
  );
}
