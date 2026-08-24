import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/Misc'
import { getOfferById, getUserById } from '../lib/selectors'
import { formatDate } from '../lib/utils'
import type { Proposal, StatusProposta, StatusTroca, Trade } from '../types'

const TABS = ['Trocas realizadas', 'Trocas recebidas', 'Propostas enviadas', 'Propostas recebidas', 'Trocas canceladas'] as const
type Tab = (typeof TABS)[number]

const PROPOSAL_STATUS: Record<StatusProposta, { label: string; tone: 'brand' | 'amber' | 'green' | 'slate' | 'rose' }> = {
  pendente: { label: 'Pendente', tone: 'amber' },
  aceita: { label: 'Aceita', tone: 'green' },
  recusada: { label: 'Recusada', tone: 'rose' },
  cancelada: { label: 'Cancelada', tone: 'slate' },
}

const TRADE_STATUS: Record<StatusTroca, { label: string; tone: 'brand' | 'amber' | 'green' | 'slate' | 'rose' }> = {
  aguardando_agendamento: { label: 'Aguardando agendamento', tone: 'amber' },
  agendada: { label: 'Agendada', tone: 'brand' },
  aguardando_confirmacao: { label: 'Aguardando confirmação', tone: 'amber' },
  concluida: { label: 'Concluída', tone: 'green' },
  nao_realizada: { label: 'Não realizada', tone: 'rose' },
  cancelada: { label: 'Cancelada', tone: 'slate' },
}

export function History() {
  const { currentUser, db } = useApp()
  const [tab, setTab] = useState<Tab>('Trocas realizadas')
  if (!currentUser) return null

  const allProposals = db.proposals.filter((p) => p.remetenteId === currentUser.id || p.destinatarioId === currentUser.id)
  const allTrades = db.trades.filter((t) => t.usuarioAId === currentUser.id || t.usuarioBId === currentUser.id)

  let rows: { key: string; data: string; pessoa: string; servico: string; duracao: number; creditos: number; status: { label: string; tone: 'brand' | 'amber' | 'green' | 'slate' | 'rose' } }[] = []

  function proposalRow(p: Proposal) {
    const outroId = p.remetenteId === currentUser!.id ? p.destinatarioId : p.remetenteId
    const outro = getUserById(db, outroId)
    const oferta = getOfferById(db, p.ofertaDesejadaId)
    return {
      key: p.id,
      data: p.criadoEm,
      pessoa: outro?.nome ?? '—',
      servico: oferta?.titulo ?? '—',
      duracao: oferta?.duracaoHoras ?? 0,
      creditos: oferta?.creditos ?? 0,
      status: PROPOSAL_STATUS[p.status],
    }
  }

  function tradeRow(t: Trade) {
    const outroId = t.usuarioAId === currentUser!.id ? t.usuarioBId : t.usuarioAId
    const outro = getUserById(db, outroId)
    const proposal = db.proposals.find((p) => p.id === t.proposalId)
    const oferta = proposal ? getOfferById(db, proposal.ofertaDesejadaId) : undefined
    return {
      key: t.id,
      data: t.data ?? t.criadoEm,
      pessoa: outro?.nome ?? '—',
      servico: oferta?.titulo ?? '—',
      duracao: t.duracaoHoras,
      creditos: t.creditos,
      status: TRADE_STATUS[t.status],
    }
  }

  if (tab === 'Trocas realizadas') {
    rows = allTrades.filter((t) => t.usuarioAId === currentUser.id).map(tradeRow)
  } else if (tab === 'Trocas recebidas') {
    rows = allTrades.filter((t) => t.usuarioBId === currentUser.id).map(tradeRow)
  } else if (tab === 'Propostas enviadas') {
    rows = allProposals.filter((p) => p.remetenteId === currentUser.id).map(proposalRow)
  } else if (tab === 'Propostas recebidas') {
    rows = allProposals.filter((p) => p.destinatarioId === currentUser.id).map(proposalRow)
  } else {
    rows = [
      ...allProposals.filter((p) => p.status === 'recusada' || p.status === 'cancelada').map(proposalRow),
      ...allTrades.filter((t) => t.status === 'nao_realizada').map(tradeRow),
    ]
  }

  rows.sort((a, b) => b.data.localeCompare(a.data))

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800">📋 Histórico</h1>
        <p className="text-slate-500 text-sm mt-1">Acompanhe todas as suas trocas e propostas.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 text-sm font-semibold px-3.5 py-2 rounded-full whitespace-nowrap ${
              tab === t ? 'bg-brand-600 text-white' : 'bg-white text-slate-500 border border-slate-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="📋" title="Nada por aqui ainda" description="Este histórico será preenchido conforme você usa o Habili." />
      ) : (
        <Card className="divide-y divide-slate-100">
          {rows.map((r) => (
            <div key={r.key} className="p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">{r.pessoa} · {r.servico}</p>
                <p className="text-xs text-slate-400 mt-0.5">{formatDate(r.data)} · {r.duracao}h · {r.creditos} créditos</p>
              </div>
              <Badge tone={r.status.tone}>{r.status.label}</Badge>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
