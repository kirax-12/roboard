export interface GameStats {
  universeId: number
  name: string
  description: string
  playing: number
  visits: number
  favorites: number
  maxPlayers: number
  created: string
  updated: string
  iconUrl: string | null
  upVotes: number
  downVotes: number
}

export interface GameVotes {
  upVotes: number
  downVotes: number
}

export function likeRatio(votes: GameVotes): number {
  const total = votes.upVotes + votes.downVotes
  if (total === 0) return 0
  return Math.round((votes.upVotes / total) * 1000) / 10
}
