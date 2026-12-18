import { useMemo, useState } from 'react'
import {
  Activity, CalendarDays, ChartNoAxesCombined, Clock3, Gauge, Target,
  Trophy, Type, Zap,
} from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useStore } from '../store/useStore'
import EmptyState from '../components/EmptyState'
import StatsCard from '../components/StatsCard'
import { ActivityBars, TrendChart, WpmAreaChart } from '../components/Charts'
import {
  averageAccuracy, averageWpm, bestWpm, buildChartData, buildWpmTrend,
  filterSessions, longestStreak, totalMinutes, totalWords,
} from '../utils/stats'

const FILTERS = [
  { id: 7, label: '7 days' }, { id: 30, label: '30 days' },
  { id: 90, label: '90 days' }, { id: 'all', label: 'All time' },
]

export default function Statistics() {
  useSEO({
    title: 'Typing Statistics & Progress Charts | TYPEFLOW',
    description: 'See your typing progress with WPM charts, accuracy trends, daily activity and weekly or monthly performance. All statistics come from your real sessions.',
  })
  const sessions = useStore((s) => s.sessions)
  const [range, setRange] = useState(7)

  const filtered = useMemo(() => filterSessions(sessions, range), [sessions, range])
  const chartData = useMemo(() => buildChartData(filtered, range === 'all' ? 30 : range), [filtered, range])
  const trend = useMemo(() => buildWpmTrend(filtered, range), [filtered, range])
  const best = bestWpm(filtered)
  const avg = averageWpm(filtered)
  const acc = averageAccuracy(filtered)

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="section-title">Your numbers</h2>
          <p className="mt-1 text-xs text-muted">{filtered.length} sessions in this period</p>
        </div>
        <div className="segmented">
          {FILTERS.map((f) => <button key={f.id} type="button" className={`chip ${range === f.id ? 'is-active' : ''}`} onClick={() => setRange(f.id)}>{f.label}</button>)}
        </div>
      </section>

      {!sessions.length ? (
        <div className="card"><EmptyState icon={ChartNoAxesCombined} title="No data to analyse yet" description="Finish a typing test and your statistics will appear here, calculated from real sessions." /></div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
            <StatsCard icon={Gauge} label="Current WPM" value={filtered.length ? filtered[0].wpm : 0} tone="gold" />
            <StatsCard icon={Trophy} label="Personal best" value={best} />
            <StatsCard icon={ChartNoAxesCombined} label="Average WPM" value={avg} />
            <StatsCard icon={Target} label="Avg accuracy" value={acc} suffix="%" tone="success" />
            <StatsCard icon={Activity} label="Tests completed" value={filtered.length} />
            <StatsCard icon={Type} label="Words typed" value={totalWords(filtered).toLocaleString()} />
            <StatsCard icon={Clock3} label="Practice hours" value={(totalMinutes(filtered) / 60).toFixed(1)} />
            <StatsCard icon={CalendarDays} label="Longest streak" value={longestStreak(filtered)} tone="gold" />
          </section>

          <div className="grid gap-5 xl:grid-cols-2">
            <section className="card p-5">
              <h3 className="text-sm font-semibold text-ink">WPM & accuracy progress</h3>
              <p className="mt-1 text-xs text-muted">Average per day over the selected period</p>
              <div className="mt-4"><WpmAreaChart data={chartData} height={260} /></div>
            </section>
            <section className="card p-5">
              <h3 className="text-sm font-semibold text-ink">Daily practice activity</h3>
              <p className="mt-1 text-xs text-muted">Minutes practiced per day</p>
              <div className="mt-4"><ActivityBars data={chartData} dataKey="minutes" height={260} /></div>
            </section>
            <section className="card p-5">
              <h3 className="text-sm font-semibold text-ink">Test-by-test WPM trend</h3>
              <p className="mt-1 text-xs text-muted">Every session in chronological order</p>
              <div className="mt-4">{trend.length ? <TrendChart data={trend} height={260} /> : <EmptyState compact action={null} title="No tests in this period" />}</div>
            </section>
            <section className="card p-5">
              <h3 className="text-sm font-semibold text-ink">Tests per day</h3>
              <p className="mt-1 text-xs text-muted">How often you show up</p>
              <div className="mt-4"><ActivityBars data={chartData} dataKey="tests" height={260} /></div>
            </section>
          </div>

          <section className="card overflow-hidden">
            <div className="px-5 py-4"><h3 className="text-sm font-semibold text-ink">Session log</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-line bg-surface text-[11px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Session</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">WPM</th>
                    <th className="px-5 py-3 font-medium">Raw</th>
                    <th className="px-5 py-3 font-medium">Accuracy</th>
                    <th className="px-5 py-3 font-medium">Consistency</th>
                    <th className="px-5 py-3 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.slice(0, 30).map((s) => (
                    <tr key={s.id} className="hover:bg-surface/60">
                      <td className="px-5 py-3 capitalize text-ink">{s.label || s.mode}</td>
                      <td className="px-5 py-3 text-muted">{new Date(s.date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</td>
                      <td className="px-5 py-3 font-semibold text-gold">{s.wpm}</td>
                      <td className="px-5 py-3 text-muted">{s.rawWpm}</td>
                      <td className="px-5 py-3 text-success">{s.accuracy}%</td>
                      <td className="px-5 py-3 text-muted">{s.consistency}%</td>
                      <td className="px-5 py-3 text-muted">{s.durationSec}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
