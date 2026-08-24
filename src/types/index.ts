// Modelo de dados do Habili.
// Pensado para hoje viver em localStorage e amanhã virar chamadas de API
// sem mudar o fluxo de acesso (por nome, sem login/senha).

export type Formato = 'presencial' | 'online' | 'ambos'

export type StatusProposta = 'pendente' | 'aceita' | 'recusada' | 'cancelada'

export type StatusTroca =
  | 'aguardando_agendamento'
  | 'agendada'
  | 'aguardando_confirmacao'
  | 'concluida'
  | 'nao_realizada'
  | 'cancelada'

export type TipoNotificacao =
  | 'nova_proposta'
  | 'proposta_aceita'
  | 'proposta_recusada'
  | 'nova_mensagem'
  | 'troca_proxima'
  | 'troca_concluida'
  | 'creditos_recebidos'
  | 'nova_avaliacao'
  | 'possivel_match'

export interface Category {
  id: string
  nome: string
  emoji: string
}

export interface User {
  id: string
  nome: string
  avatarEmoji: string
  cidade: string
  bio: string
  creditos: number
  trocasRealizadas: number
  avaliacaoMedia: number
  totalAvaliacoes: number
  criadoEm: string
  bloqueados: string[]
}

export interface Offer {
  id: string
  usuarioId: string
  titulo: string
  categoriaId: string
  descricao: string
  duracaoHoras: number
  formato: Formato
  localizacao: string
  creditos: number
  criadoEm: string
  ativa: boolean
}

export interface Interest {
  id: string
  usuarioId: string
  titulo: string
  categoriaId: string
  criadoEm: string
}

export interface Proposal {
  id: string
  remetenteId: string
  destinatarioId: string
  ofertaOferecidaId: string
  ofertaDesejadaId: string
  compatibilidade: number
  status: StatusProposta
  mensagem?: string
  criadoEm: string
}

export interface Trade {
  id: string
  proposalId: string
  usuarioAId: string
  usuarioBId: string
  duracaoHoras: number
  creditos: number
  data?: string
  horario?: string
  formato?: Formato
  local?: string
  status: StatusTroca
  creditosTransferidos: boolean
  confirmacoes: Record<string, boolean>
  criadoEm: string
}

export interface Message {
  id: string
  tradeId: string
  remetenteId: string
  texto: string
  criadoEm: string
}

export interface RatingCriteria {
  pontualidade: number
  comunicacao: number
  qualidade: number
  cumprimento: number
}

export interface Rating {
  id: string
  tradeId: string
  avaliadorId: string
  avaliadoId: string
  nota: number
  criterios: RatingCriteria
  comentario?: string
  criadoEm: string
}

export interface Notification {
  id: string
  usuarioId: string
  tipo: TipoNotificacao
  mensagem: string
  link?: string
  lida: boolean
  criadoEm: string
}

export interface CreditHistoryEntry {
  id: string
  usuarioId: string
  quantidade: number
  tipo: string
  descricao: string
  tradeId?: string
  criadoEm: string
}

export interface Database {
  users: User[]
  offers: Offer[]
  interests: Interest[]
  proposals: Proposal[]
  trades: Trade[]
  messages: Message[]
  ratings: Rating[]
  notifications: Notification[]
  creditHistory: CreditHistoryEntry[]
}
