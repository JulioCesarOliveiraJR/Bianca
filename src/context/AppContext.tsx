import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Database, User, Formato, Proposal, Trade, RatingCriteria, TipoNotificacao } from '../types'
import { loadDatabase, saveDatabase, loadSession, saveSession, clearSession } from '../lib/storage'
import { calcCompatibility, generateId, nowIso } from '../lib/utils'
import { getOfferById, getUserById, otherPartyOfTrade } from '../lib/selectors'

interface AppContextValue {
  db: Database
  currentUser: User | null
  isReady: boolean
  login: (nome: string) => void
  logout: () => void
  updateProfile: (patch: Partial<Pick<User, 'nome' | 'cidade' | 'bio' | 'avatarEmoji'>>) => void
  addInterest: (titulo: string, categoriaId: string) => void
  removeInterest: (interestId: string) => void
  createOffer: (data: { titulo: string; categoriaId: string; descricao: string; duracaoHoras: number; formato: Formato; localizacao: string; creditos: number }) => void
  toggleOfferActive: (offerId: string) => void
  sendProposal: (data: { destinatarioId: string; ofertaOferecidaId: string; ofertaDesejadaId: string; mensagem?: string }) => void
  respondProposal: (proposalId: string, aceitar: boolean) => void
  cancelProposal: (proposalId: string) => void
  scheduleTrade: (tradeId: string, data: { data: string; horario: string; formato: Formato; local: string }) => void
  confirmTrade: (tradeId: string, realizou: boolean) => void
  sendMessage: (tradeId: string, texto: string) => void
  submitRating: (tradeId: string, avaliadoId: string, criterios: RatingCriteria, comentario: string) => void
  markNotificationRead: (notificationId: string) => void
  markAllNotificationsRead: () => void
  blockUser: (userId: string) => void
  reportUser: (userId: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

const STARTER_CREDITS = 3

function notify(db: Database, usuarioId: string, tipo: TipoNotificacao, mensagem: string, link?: string) {
  db.notifications = [
    {
      id: generateId('notif'),
      usuarioId,
      tipo,
      mensagem,
      link,
      lida: false,
      criadoEm: nowIso(),
    },
    ...db.notifications,
  ]
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Database>(() => loadDatabase())
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadSession())
  const [isReady] = useState(true)

  useEffect(() => {
    saveDatabase(db)
  }, [db])

  const currentUser = useMemo(
    () => (currentUserId ? db.users.find((u) => u.id === currentUserId) ?? null : null),
    [db.users, currentUserId],
  )

  function login(nomeInput: string) {
    const nome = nomeInput.trim()
    if (!nome) return
    setDb((prev) => {
      const existing = prev.users.find((u) => u.nome.toLowerCase() === nome.toLowerCase())
      if (existing) {
        setCurrentUserId(existing.id)
        saveSession(existing.id)
        return prev
      }
      const newUser: User = {
        id: generateId('user'),
        nome,
        avatarEmoji: '🙂',
        cidade: 'Sua cidade',
        bio: '',
        creditos: STARTER_CREDITS,
        trocasRealizadas: 0,
        avaliacaoMedia: 0,
        totalAvaliacoes: 0,
        criadoEm: nowIso(),
        bloqueados: [],
      }
      const next = { ...prev, users: [...prev.users, newUser] }
      next.creditHistory = [
        {
          id: generateId('ch'),
          usuarioId: newUser.id,
          quantidade: STARTER_CREDITS,
          tipo: 'bonus',
          descricao: 'Bônus de boas-vindas ao Habili',
          criadoEm: nowIso(),
        },
        ...next.creditHistory,
      ]
      setCurrentUserId(newUser.id)
      saveSession(newUser.id)
      return next
    })
  }

  function logout() {
    setCurrentUserId(null)
    clearSession()
  }

  function updateProfile(patch: Partial<Pick<User, 'nome' | 'cidade' | 'bio' | 'avatarEmoji'>>) {
    if (!currentUserId) return
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUserId ? { ...u, ...patch } : u)),
    }))
  }

  function addInterest(titulo: string, categoriaId: string) {
    if (!currentUserId || !titulo.trim()) return
    setDb((prev) => ({
      ...prev,
      interests: [
        ...prev.interests,
        { id: generateId('interest'), usuarioId: currentUserId, titulo: titulo.trim(), categoriaId, criadoEm: nowIso() },
      ],
    }))
  }

  function removeInterest(interestId: string) {
    setDb((prev) => ({ ...prev, interests: prev.interests.filter((i) => i.id !== interestId) }))
  }

  function createOffer(data: { titulo: string; categoriaId: string; descricao: string; duracaoHoras: number; formato: Formato; localizacao: string; creditos: number }) {
    if (!currentUserId) return
    setDb((prev) => ({
      ...prev,
      offers: [
        ...prev.offers,
        {
          id: generateId('offer'),
          usuarioId: currentUserId,
          ativa: true,
          criadoEm: nowIso(),
          ...data,
        },
      ],
    }))
  }

  function toggleOfferActive(offerId: string) {
    setDb((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === offerId ? { ...o, ativa: !o.ativa } : o)),
    }))
  }

  function sendProposal(data: { destinatarioId: string; ofertaOferecidaId: string; ofertaDesejadaId: string; mensagem?: string }) {
    if (!currentUserId) return
    setDb((prev) => {
      const ofertaOferecida = getOfferById(prev, data.ofertaOferecidaId)
      const ofertaDesejada = getOfferById(prev, data.ofertaDesejadaId)
      if (!ofertaOferecida || !ofertaDesejada) return prev

      const compatibilidade = calcCompatibility(
        ofertaOferecida.titulo,
        ofertaOferecida.categoriaId,
        ofertaDesejada.titulo,
        ofertaDesejada.categoriaId,
      )

      const proposal: Proposal = {
        id: generateId('proposal'),
        remetenteId: currentUserId,
        destinatarioId: data.destinatarioId,
        ofertaOferecidaId: data.ofertaOferecidaId,
        ofertaDesejadaId: data.ofertaDesejadaId,
        compatibilidade,
        status: 'pendente',
        mensagem: data.mensagem,
        criadoEm: nowIso(),
      }

      const next = { ...prev, proposals: [...prev.proposals, proposal] }
      const remetente = getUserById(next, currentUserId)
      notify(next, data.destinatarioId, 'nova_proposta', `${remetente?.nome ?? 'Alguém'} propôs uma troca com você.`, '/historico')
      return next
    })
  }

  function respondProposal(proposalId: string, aceitar: boolean) {
    setDb((prev) => {
      const proposal = prev.proposals.find((p) => p.id === proposalId)
      if (!proposal || proposal.status !== 'pendente') return prev

      const next = {
        ...prev,
        proposals: prev.proposals.map((p) =>
          p.id === proposalId ? { ...p, status: (aceitar ? 'aceita' : 'recusada') as Proposal['status'] } : p,
        ),
      }

      const destinatario = getUserById(next, proposal.destinatarioId)
      const ofertaDesejada = getOfferById(next, proposal.ofertaDesejadaId)
      const ofertaOferecida = getOfferById(next, proposal.ofertaOferecidaId)

      if (aceitar) {
        const trade: Trade = {
          id: generateId('trade'),
          proposalId: proposal.id,
          usuarioAId: proposal.remetenteId,
          usuarioBId: proposal.destinatarioId,
          duracaoHoras: Math.max(ofertaOferecida?.duracaoHoras ?? 1, ofertaDesejada?.duracaoHoras ?? 1),
          creditos: ofertaDesejada?.creditos ?? 1,
          status: 'aguardando_agendamento',
          creditosTransferidos: false,
          confirmacoes: {},
          criadoEm: nowIso(),
        }
        next.trades = [...next.trades, trade]
        notify(next, proposal.remetenteId, 'proposta_aceita', `${destinatario?.nome ?? 'Alguém'} aceitou sua proposta de troca!`, `/trocas/${trade.id}`)
      } else {
        notify(next, proposal.remetenteId, 'proposta_recusada', `${destinatario?.nome ?? 'Alguém'} recusou sua proposta de troca.`)
      }

      return next
    })
  }

  function cancelProposal(proposalId: string) {
    setDb((prev) => ({
      ...prev,
      proposals: prev.proposals.map((p) => (p.id === proposalId ? { ...p, status: 'cancelada' } : p)),
    }))
  }

  function scheduleTrade(tradeId: string, data: { data: string; horario: string; formato: Formato; local: string }) {
    setDb((prev) => {
      const trade = prev.trades.find((t) => t.id === tradeId)
      if (!trade) return prev
      const next = {
        ...prev,
        trades: prev.trades.map((t) => (t.id === tradeId ? { ...t, ...data, status: 'agendada' as const } : t)),
      }
      const outro = otherPartyOfTrade(trade, currentUserId ?? '')
      notify(next, outro, 'troca_proxima', 'Sua próxima troca foi agendada. Confira os detalhes!', `/trocas/${tradeId}`)
      return next
    })
  }

  function confirmTrade(tradeId: string, realizou: boolean) {
    if (!currentUserId) return
    setDb((prev) => {
      const trade = prev.trades.find((t) => t.id === tradeId)
      if (!trade || trade.creditosTransferidos || trade.status === 'concluida' || trade.status === 'nao_realizada') return prev

      const confirmacoes = { ...trade.confirmacoes, [currentUserId]: realizou }

      if (!realizou) {
        const next = {
          ...prev,
          trades: prev.trades.map((t) => (t.id === tradeId ? { ...t, status: 'nao_realizada' as const, confirmacoes } : t)),
        }
        const outro = otherPartyOfTrade(trade, currentUserId)
        notify(next, outro, 'troca_concluida', 'A outra pessoa indicou que a troca não foi realizada.')
        return next
      }

      const proposal = prev.proposals.find((p) => p.id === trade.proposalId)
      const ofertaOferecida = proposal ? getOfferById(prev, proposal.ofertaOferecidaId) : undefined
      const ofertaDesejada = proposal ? getOfferById(prev, proposal.ofertaDesejadaId) : undefined
      const remetenteId = proposal?.remetenteId ?? trade.usuarioAId
      const destinatarioId = proposal?.destinatarioId ?? trade.usuarioBId
      const creditosRemetenteGanha = ofertaOferecida?.creditos ?? trade.creditos
      const creditosDestinatarioGanha = ofertaDesejada?.creditos ?? trade.creditos

      const next: Database = {
        ...prev,
        trades: prev.trades.map((t) =>
          t.id === tradeId ? { ...t, status: 'concluida' as const, creditosTransferidos: true, confirmacoes } : t,
        ),
        users: prev.users.map((u) => {
          if (u.id === remetenteId) {
            return { ...u, creditos: u.creditos + creditosRemetenteGanha - creditosDestinatarioGanha, trocasRealizadas: u.trocasRealizadas + 1 }
          }
          if (u.id === destinatarioId) {
            return { ...u, creditos: u.creditos + creditosDestinatarioGanha - creditosRemetenteGanha, trocasRealizadas: u.trocasRealizadas + 1 }
          }
          return u
        }),
      }

      next.creditHistory = [
        {
          id: generateId('ch'),
          usuarioId: remetenteId,
          quantidade: creditosRemetenteGanha,
          tipo: 'recebido',
          descricao: `${ofertaOferecida?.titulo ?? 'Serviço'} realizado`,
          tradeId,
          criadoEm: nowIso(),
        },
        {
          id: generateId('ch'),
          usuarioId: remetenteId,
          quantidade: -creditosDestinatarioGanha,
          tipo: 'utilizado',
          descricao: `${ofertaDesejada?.titulo ?? 'Serviço'} recebido`,
          tradeId,
          criadoEm: nowIso(),
        },
        {
          id: generateId('ch'),
          usuarioId: destinatarioId,
          quantidade: creditosDestinatarioGanha,
          tipo: 'recebido',
          descricao: `${ofertaDesejada?.titulo ?? 'Serviço'} realizado`,
          tradeId,
          criadoEm: nowIso(),
        },
        {
          id: generateId('ch'),
          usuarioId: destinatarioId,
          quantidade: -creditosRemetenteGanha,
          tipo: 'utilizado',
          descricao: `${ofertaOferecida?.titulo ?? 'Serviço'} recebido`,
          tradeId,
          criadoEm: nowIso(),
        },
        ...next.creditHistory,
      ]

      notify(next, remetenteId, 'creditos_recebidos', `Você recebeu ${creditosRemetenteGanha} crédito(s) pela troca concluída.`)
      notify(next, destinatarioId, 'creditos_recebidos', `Você recebeu ${creditosDestinatarioGanha} crédito(s) pela troca concluída.`)
      notify(next, remetenteId, 'troca_concluida', 'Troca concluída! Avalie a sua experiência.', `/trocas/${tradeId}`)
      notify(next, destinatarioId, 'troca_concluida', 'Troca concluída! Avalie a sua experiência.', `/trocas/${tradeId}`)

      return next
    })
  }

  function sendMessage(tradeId: string, texto: string) {
    if (!currentUserId || !texto.trim()) return
    setDb((prev) => {
      const trade = prev.trades.find((t) => t.id === tradeId)
      if (!trade) return prev
      const next = {
        ...prev,
        messages: [
          ...prev.messages,
          { id: generateId('msg'), tradeId, remetenteId: currentUserId, texto: texto.trim(), criadoEm: nowIso() },
        ],
      }
      const outro = otherPartyOfTrade(trade, currentUserId)
      notify(next, outro, 'nova_mensagem', 'Você recebeu uma nova mensagem no chat da troca.', `/trocas/${tradeId}`)
      return next
    })
  }

  function submitRating(tradeId: string, avaliadoId: string, criterios: RatingCriteria, comentario: string) {
    if (!currentUserId) return
    setDb((prev) => {
      const already = prev.ratings.find((r) => r.tradeId === tradeId && r.avaliadorId === currentUserId)
      if (already) return prev

      const nota = Math.round(((criterios.pontualidade + criterios.comunicacao + criterios.qualidade + criterios.cumprimento) / 4) * 10) / 10

      const next: Database = {
        ...prev,
        ratings: [
          ...prev.ratings,
          {
            id: generateId('rating'),
            tradeId,
            avaliadorId: currentUserId,
            avaliadoId,
            nota,
            criterios,
            comentario: comentario.trim() || undefined,
            criadoEm: nowIso(),
          },
        ],
        users: prev.users.map((u) => {
          if (u.id !== avaliadoId) return u
          const novoTotal = u.totalAvaliacoes + 1
          const novaMedia = Math.round(((u.avaliacaoMedia * u.totalAvaliacoes + nota) / novoTotal) * 10) / 10
          return { ...u, avaliacaoMedia: novaMedia, totalAvaliacoes: novoTotal }
        }),
      }
      const avaliador = getUserById(next, currentUserId)
      notify(next, avaliadoId, 'nova_avaliacao', `${avaliador?.nome ?? 'Alguém'} avaliou sua troca.`)
      return next
    })
  }

  function markNotificationRead(notificationId: string) {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notificationId ? { ...n, lida: true } : n)),
    }))
  }

  function markAllNotificationsRead() {
    if (!currentUserId) return
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.usuarioId === currentUserId ? { ...n, lida: true } : n)),
    }))
  }

  function blockUser(userId: string) {
    if (!currentUserId) return
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUserId && !u.bloqueados.includes(userId) ? { ...u, bloqueados: [...u.bloqueados, userId] } : u,
      ),
    }))
  }

  function reportUser(_userId: string) {
    // Denúncias não fazem parte do modelo de dados desta versão de demonstração;
    // a ação é apenas confirmada visualmente para o usuário.
  }

  const value: AppContextValue = {
    db,
    currentUser,
    isReady,
    login,
    logout,
    updateProfile,
    addInterest,
    removeInterest,
    createOffer,
    toggleOfferActive,
    sendProposal,
    respondProposal,
    cancelProposal,
    scheduleTrade,
    confirmTrade,
    sendMessage,
    submitRating,
    markNotificationRead,
    markAllNotificationsRead,
    blockUser,
    reportUser,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp deve ser usado dentro de <AppProvider>')
  return ctx
}
