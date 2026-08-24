import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Misc'
import { getOfferById, getProposalsInvolving, getTradesInvolving, getUserById, otherPartyOfTrade } from '../lib/selectors'
import { formatDateTime, timeAgo } from '../lib/utils'
import { getCategory } from '../data/categories'
import type { StatusTroca } from '../types'

const STATUS_LABEL: Record<StatusTroca, { label: string; tone: 'brand' | 'amber' | 'green' | 'slate' | 'rose' }> = {
  aguardando_agendamento: { label: 'Aguardando agendamento', tone: 'amber' },
  agendada: { label: 'Agendada', tone: 'brand' },
  aguardando_confirmacao: { label: 'Aguardando confirmação', tone: 'amber' },
  concluida: { label: 'Concluída', tone: 'green' },
  nao_realizada: { label: 'Não realizada', tone: 'rose' },
  cancelada: { label: 'Cancelada', tone: 'slate' },
}

export function Trades() {
  const { currentUser, db, respondProposal, cancelProposal } = useApp()
  const navigate = useNavigate()
  if (!currentUser) return null

  const proposals = getProposalsInvolving(db, currentUser.id).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
  const received = proposals.filter((p) => p.destinatarioId === currentUser.id && p.status === 'pendente')
  const sent = proposals.filter((p) => p.remetenteId === currentUser.id && p.status === 'pendente')
  const trades = getTradesInvolving(db, currentUser.id).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800">🤝 Minhas trocas</h1>
        <p className="text-slate-500 text-sm mt-1">Propostas e trocas em andamento.</p>
      </div>

      {received.length > 0 && (
        <div>
          <h2 className="font-display font-semibold text-slate-800 mb-3">Propostas recebidas</h2>
          <div className="space-y-3">
            {received.map((p) => {
              const remetente = getUserById(db, p.remetenteId)!
              const ofertaOferecida = getOfferById(db, p.ofertaOferecidaId)!
              const ofertaDesejada = getOfferById(db, p.ofertaDesejadaId)!
              return (
                <Card key={p.id} className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar emoji={remetente.avatarEmoji} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{remetente.nome} quer trocar com você</p>
                      <p className="text-xs text-slate-400">{timeAgo(p.criadoEm)}</p>
                    </div>
                    <Badge tone="green">{p.compatibilidade}%</Badge>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 text-sm mb-3 space-y-1">
                    <p>{getCategory(ofertaOferecida.categoriaId).emoji} Oferece: <strong>{ofertaOferecida.titulo}</strong></p>
                    <p>{getCategory(ofertaDesejada.categoriaId).emoji} Quer receber: <strong>{ofertaDesejada.titulo}</strong></p>
                  </div>
                  {p.mensagem && <p className="text-sm text-slate-500 italic mb-3">"{p.mensagem}"</p>}
                  <div className="flex gap-2">
                    <Button size="sm" fullWidth onClick={() => respondProposal(p.id, true)}>Aceitar</Button>
                    <Button size="sm" fullWidth variant="outline" onClick={() => respondProposal(p.id, false)}>Recusar</Button>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {sent.length > 0 && (
        <div>
          <h2 className="font-display font-semibold text-slate-800 mb-3">Propostas enviadas</h2>
          <div className="space-y-3">
            {sent.map((p) => {
              const destinatario = getUserById(db, p.destinatarioId)!
              const ofertaDesejada = getOfferById(db, p.ofertaDesejadaId)!
              return (
                <Card key={p.id} className="p-4 flex items-center gap-3">
                  <Avatar emoji={destinatario.avatarEmoji} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">Aguardando resposta de {destinatario.nome}</p>
                    <p className="text-xs text-slate-500 truncate">Por: {ofertaDesejada.titulo}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => cancelProposal(p.id)}>Cancelar</Button>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      <div>
        <h2 className="font-display font-semibold text-slate-800 mb-3">Trocas</h2>
        {trades.length === 0 ? (
          <EmptyState icon="🤝" title="Nenhuma troca ainda" description="Encontre uma habilidade e proponha sua primeira troca." action={<Button onClick={() => navigate('/encontrar')}>Encontrar habilidades</Button>} />
        ) : (
          <div className="space-y-2">
            {trades.map((t) => {
              const other = getUserById(db, otherPartyOfTrade(t, currentUser.id))!
              const status = STATUS_LABEL[t.status]
              return (
                <Link key={t.id} to={`/trocas/${t.id}`}>
                  <Card className="p-4 flex items-center gap-3 hover:shadow-md transition-all">
                    <Avatar emoji={other.avatarEmoji} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{other.nome}</p>
                      <p className="text-xs text-slate-500">{t.data ? formatDateTime(`${t.data}T${t.horario}:00`) : 'Sem data agendada'}</p>
                    </div>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
