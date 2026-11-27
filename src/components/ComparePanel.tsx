import type { GameStats } from '../types'
import { likeRatio } from '../types'

interface ComparePanelProps {
  a: GameStats
  b: GameStats
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n)
}

function Row({ label, aValue, bValue, better }: { label: string; aValue: string; bValue: string; better: 'a' | 'b' | null }) {
  return (
    <tr>
      <td className={better === 'a' ? 'compare__better' : undefined}>{aValue}</td>
      <td className="compare__label">{label}</td>
      <td className={better === 'b' ? 'compare__better' : undefined}>{bValue}</td>
    </tr>
  )
}

function higher(a: number, b: number): 'a' | 'b' | null {
  if (a === b) return null
  return a > b ? 'a' : 'b'
}

export function ComparePanel({ a, b }: ComparePanelProps) {
  return (
    <section className="compare">
      <h2>
        {a.name} <span className="compare__vs">vs</span> {b.name}
      </h2>
      <table>
        <tbody>
          <Row label="Playing now" aValue={formatNumber(a.playing)} bValue={formatNumber(b.playing)} better={higher(a.playing, b.playing)} />
          <Row label="Total visits" aValue={formatNumber(a.visits)} bValue={formatNumber(b.visits)} better={higher(a.visits, b.visits)} />
          <Row label="Favorites" aValue={formatNumber(a.favorites)} bValue={formatNumber(b.favorites)} better={higher(a.favorites, b.favorites)} />
          <Row label="Like ratio" aValue={`${likeRatio(a)}%`} bValue={`${likeRatio(b)}%`} better={higher(likeRatio(a), likeRatio(b))} />
        </tbody>
      </table>
    </section>
  )
}
