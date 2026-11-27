import type { GameStats, GameVotes } from '../types'

const GAMES_API = 'https://games.roblox.com/v1/games'
const THUMBNAILS_API = 'https://thumbnails.roblox.com/v1/games/icons'
const UNIVERSES_API = 'https://apis.roblox.com/universes/v1'

export class RobloxApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message)
    this.name = 'RobloxApiError'
  }
}

async function getJson<T>(url: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new RobloxApiError('Could not reach the Roblox API. Check your connection and try again.')
  }
  if (!response.ok) {
    throw new RobloxApiError(`Roblox API returned ${response.status} for ${url}`, response.status)
  }
  return (await response.json()) as T
}

interface GamesResponse {
  data: Array<{
    id: number
    name: string
    description: string
    playing: number
    visits: number
    favoritedCount: number
    maxPlayers: number
    created: string
    updated: string
  }>
}

interface VotesResponse {
  data: Array<{ id: number; upVotes: number; downVotes: number }>
}

interface IconsResponse {
  data: Array<{ targetId: number; imageUrl: string | null }>
}

const cache = new Map<number, GameStats>()

export async function resolveUniverseId(placeId: number): Promise<number> {
  const body = await getJson<{ universeId: number }>(
    `${UNIVERSES_API}/places/${placeId}/universe`,
  )
  return body.universeId
}

export async function fetchVotes(universeId: number): Promise<GameVotes> {
  const body = await getJson<VotesResponse>(`${GAMES_API}/votes?universeIds=${universeId}`)
  const row = body.data[0]
  return { upVotes: row?.upVotes ?? 0, downVotes: row?.downVotes ?? 0 }
}

export async function fetchIconUrl(universeId: number): Promise<string | null> {
  const body = await getJson<IconsResponse>(
    `${THUMBNAILS_API}?universeIds=${universeId}&size=512x512&format=Png&isCircular=false`,
  )
  return body.data[0]?.imageUrl ?? null
}

export async function fetchGameStats(universeId: number): Promise<GameStats> {
  const cached = cache.get(universeId)
  if (cached) return cached

  const body = await getJson<GamesResponse>(`${GAMES_API}?universeIds=${universeId}`)
  const game = body.data[0]
  if (!game) {
    throw new RobloxApiError(`No game found for universe ID ${universeId}.`)
  }

  const [votes, iconUrl] = await Promise.all([fetchVotes(universeId), fetchIconUrl(universeId)])

  const stats: GameStats = {
    universeId: game.id,
    name: game.name,
    description: game.description,
    playing: game.playing,
    visits: game.visits,
    favorites: game.favoritedCount,
    maxPlayers: game.maxPlayers,
    created: game.created,
    updated: game.updated,
    iconUrl,
    upVotes: votes.upVotes,
    downVotes: votes.downVotes,
  }
  cache.set(universeId, stats)
  return stats
}
