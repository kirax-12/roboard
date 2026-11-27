import { useState } from 'react'

interface GameSearchProps {
  onSearch: (universeId: number) => void
  busy: boolean
}

export function GameSearch({ onSearch, busy }: GameSearchProps) {
  const [value, setValue] = useState('')
  const [invalid, setInvalid] = useState(false)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const id = Number(value.trim())
    if (!Number.isInteger(id) || id <= 0) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    onSearch(id)
  }

  return (
    <form className="game-search" onSubmit={submit}>
      <label htmlFor="universe-id">Roblox universe ID</label>
      <div className="game-search__row">
        <input
          id="universe-id"
          inputMode="numeric"
          placeholder="e.g. 6035872082"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit" disabled={busy}>
          {busy ? 'Loading…' : 'Look up'}
        </button>
      </div>
      {invalid ? <p className="game-search__error">Enter a valid numeric universe ID.</p> : null}
    </form>
  )
}
