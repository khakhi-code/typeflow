import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

const tooltipStyle = {
  background: 'var(--elevated)',
  border: '1px solid var(--line)',
  borderRadius: 10,
  color: 'var(--ink)',
  fontSize: 12,
  boxShadow: '0 12px 30px -12px rgba(0,0,0,.5)',
}
const axis = { stroke: 'var(--muted)', fontSize: 11 }

export function WpmAreaChart({ data = [], height = 260, showAccuracy = true }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="wpmFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" stroke="var(--line)" vertical={false} />
        <XAxis dataKey="date" {...axis} tickLine={false} axisLine={false} />
        <YAxis {...axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'var(--line)' }} />
        <Area type="monotone" dataKey="wpm" name="WPM" stroke="var(--gold)" strokeWidth={2.2} fill="url(#wpmFill)" />
        {showAccuracy && <Area type="monotone" dataKey="accuracy" name="Accuracy %" stroke="var(--indigo)" strokeWidth={1.6} fill="transparent" />}
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function ActivityBars({ data = [], height = 240, dataKey = 'minutes', color = 'var(--gold)' }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 6" stroke="var(--line)" vertical={false} />
        <XAxis dataKey="date" {...axis} tickLine={false} axisLine={false} />
        <YAxis {...axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--surface)' }} />
        <Bar dataKey={dataKey} name={dataKey === 'tests' ? 'Tests' : 'Minutes'} radius={[5, 5, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={i === data.length - 1 ? 'var(--gold)' : 'var(--indigo)'} opacity={i === data.length - 1 ? 1 : 0.55} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function TestWpmChart({ history = [], height = 220 }) {
  const data = history.map((p, i) => ({ second: p.t ?? i, wpm: p.wpm, raw: p.raw, accuracy: p.acc }))
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 10, left: -22, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 6" stroke="var(--line)" vertical={false} />
        <XAxis dataKey="second" {...axis} tickLine={false} axisLine={false} unit="s" />
        <YAxis {...axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line type="monotone" dataKey="wpm" name="WPM" stroke="var(--gold)" strokeWidth={2.2} dot={false} />
        <Line type="monotone" dataKey="raw" name="Raw WPM" stroke="var(--indigo)" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function TrendChart({ data = [], height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 10, left: -22, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 6" stroke="var(--line)" vertical={false} />
        <XAxis dataKey="date" {...axis} tickLine={false} axisLine={false} />
        <YAxis {...axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line type="monotone" dataKey="wpm" name="WPM" stroke="var(--gold)" strokeWidth={2.2} dot={false} />
        <Line type="monotone" dataKey="accuracy" name="Accuracy %" stroke="var(--success)" strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
