import { useCallback, useState } from 'react'
import { fetchGameStats, RobloxApiError } from './api/roblox'
import type { GameStats } from './types'
import { GameSearch } from './components/GameSearch'
import { GameCard } from './components/GameCard'
import { ComparePanel } from './components/ComparePanel'

export default function App() {
  const [games, setGames] = useState<GameStats[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const lookUp = useCallback(async (universeId: number) => {
    setBusy(true)
    setError(null)
    try {
      const stats = await fetchGameStats(universeId)
      setGames((current) => {
        const without = current.filter((g) => g.universeId !== universeId)
        return [...without, stats].slice(-2)
      })
    } catch (err) {
      setError(err instanceof RobloxApiError ? err.message : 'Something went wrong fetching that game.')
    } finally {
      setBusy(false)
    }
  }, [])

  return (
    <main className="app">
      <header className="app__header">
        <h1>RoBoard</h1>
        <p>Roblox game analytics, without the spreadsheet archaeology.</p>
      </header>

      <GameSearch onSearch={lookUp} busy={busy} />
      {error ? <p className="app__error" role="alert">{error}</p> : null}

      {games.length === 0 && !busy ? (
        <p className="app__empty">
          Look up any Roblox game by its universe ID to see live visits, players, favorites and
          like ratio. Look up a second game to compare them side by side.
        </p>
      ) : null}

      {games.map((game) => (
        <GameCard key={game.universeId} game={game} />
      ))}

      {games.length === 2 ? <ComparePanel a={games[0]} b={games[1]} /> : null}
    </main>
  )
}
