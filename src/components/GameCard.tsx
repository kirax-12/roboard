import type { GameStats } from '../types'
import { likeRatio } from '../types'
import { StatCard } from './StatCard'

function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n)
}

export function GameCard({ game }: { game: GameStats }) {
  const ratio = likeRatio(game)
  return (
    <section className="game-card">
      <header className="game-card__header">
        {game.iconUrl ? <img src={game.iconUrl} alt="" width={72} height={72} /> : null}
        <div>
          <h2>{game.name}</h2>
          <p className="game-card__meta">Universe {game.universeId}</p>
        </div>
      </header>
      <div className="stat-grid">
        <StatCard label="Playing now" value={formatNumber(game.playing)} />
        <StatCard label="Total visits" value={formatNumber(game.visits)} />
        <StatCard label="Favorites" value={formatNumber(game.favorites)} />
        <StatCard label="Like ratio" value={`${ratio}%`} hint={`${formatNumber(game.upVotes)} up / ${formatNumber(game.downVotes)} down`} />
        <StatCard label="Max players" value={formatNumber(game.maxPlayers)} hint="per server" />
        <StatCard label="Last updated" value={new Date(game.updated).toLocaleDateString('en-US')} />
      </div>
    </section>
  )
}
