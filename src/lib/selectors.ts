import type { Database, User, Offer, Trade, Proposal } from '../types'
import { calcCompatibility, generateId } from './utils'

export function getUserById(db: Database, id: string): User | undefined {
  return db.users.find((u) => u.id === id)
}

export function getOfferById(db: Database, id: string): Offer | undefined {
  return db.offers.find((o) => o.id === id)
}

export function getOffersByUser(db: Database, userId: string): Offer[] {
  return db.offers.filter((o) => o.usuarioId === userId)
}

export function getInterestsByUser(db: Database, userId: string) {
  return db.interests.filter((i) => i.usuarioId === userId)
}

export function getActiveOffersExcluding(db: Database, userId: string, blockedIds: string[]): Offer[] {
  return db.offers.filter((o) => o.ativa && o.usuarioId !== userId && !blockedIds.includes(o.usuarioId))
}

export function getProposalsInvolving(db: Database, userId: string): Proposal[] {
  return db.proposals.filter((p) => p.remetenteId === userId || p.destinatarioId === userId)
}

export function getTradesInvolving(db: Database, userId: string): Trade[] {
  return db.trades.filter((t) => t.usuarioAId === userId || t.usuarioBId === userId)
}

export function otherPartyOfTrade(trade: Trade, userId: string): string {
  return trade.usuarioAId === userId ? trade.usuarioBId : trade.usuarioAId
}

export function getMessagesForTrade(db: Database, tradeId: string) {
  return db.messages.filter((m) => m.tradeId === tradeId).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm))
}

export function getRatingsReceivedBy(db: Database, userId: string) {
  return db.ratings.filter((r) => r.avaliadoId === userId)
}

export function getRatingForTradeBy(db: Database, tradeId: string, avaliadorId: string) {
  return db.ratings.find((r) => r.tradeId === tradeId && r.avaliadorId === avaliadorId)
}

export function getUnreadNotificationCount(db: Database, userId: string): number {
  return db.notifications.filter((n) => n.usuarioId === userId && !n.lida).length
}

export function getNotificationsForUser(db: Database, userId: string) {
  return db.notifications
    .filter((n) => n.usuarioId === userId)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
}

export interface MatchResult {
  user: User
  meuOferta: Offer
  suaOferta: Offer
  compatibilidade: number
}

/** Encontra usuários com interesses complementares aos do usuário atual. */
export function computeMatches(db: Database, currentUser: User): MatchResult[] {
  const myOffers = getOffersByUser(db, currentUser.id).filter((o) => o.ativa)
  const myInterests = getInterestsByUser(db, currentUser.id)
  const results: MatchResult[] = []

  for (const other of db.users) {
    if (other.id === currentUser.id) continue
    if (currentUser.bloqueados.includes(other.id)) continue

    const theirOffers = getOffersByUser(db, other.id).filter((o) => o.ativa)
    const theirInterests = getInterestsByUser(db, other.id)

    // Eles procuram algo que eu ofereço?
    let bestTheyWant: { offer: Offer; score: number } | undefined
    for (const myOffer of myOffers) {
      for (const theirInterest of theirInterests) {
        const score = calcCompatibility(theirInterest.titulo, theirInterest.categoriaId, myOffer.titulo, myOffer.categoriaId)
        if (theirInterest.categoriaId === myOffer.categoriaId && (!bestTheyWant || score > bestTheyWant.score)) {
          bestTheyWant = { offer: myOffer, score }
        }
      }
    }

    // Eu procuro algo que eles oferecem?
    let bestIWant: { offer: Offer; score: number } | undefined
    for (const theirOffer of theirOffers) {
      for (const myInterest of myInterests) {
        const score = calcCompatibility(myInterest.titulo, myInterest.categoriaId, theirOffer.titulo, theirOffer.categoriaId)
        if (myInterest.categoriaId === theirOffer.categoriaId && (!bestIWant || score > bestIWant.score)) {
          bestIWant = { offer: theirOffer, score }
        }
      }
    }

    if (bestTheyWant && bestIWant) {
      results.push({
        user: other,
        meuOferta: bestTheyWant.offer,
        suaOferta: bestIWant.offer,
        compatibilidade: Math.round((bestTheyWant.score + bestIWant.score) / 2),
      })
    }
  }

  return results.sort((a, b) => b.compatibilidade - a.compatibilidade)
}

/** Distância fictícia, porém estável, usada apenas para demonstração. */
export function fakeDistanceKm(id: string): number {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 9973
  return Math.round(((hash % 95) / 10 + 0.5) * 10) / 10
}

export function newId(prefix: string): string {
  return generateId(prefix)
}
