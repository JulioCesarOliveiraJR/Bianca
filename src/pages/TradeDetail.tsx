import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send, CalendarClock, CheckCircle2, XCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'
import { StarRatingInput, StarRatingDisplay } from '../components/ui/StarRating'
import { EmptyState } from '../components/ui/Misc'
import { getMessagesForTrade, getOfferById, getRatingForTradeBy, getUserById, otherPartyOfTrade } from '../lib/selectors'
import { formatDateTime, timeAgo } from '../lib/utils'
import { getCategory } from '../data/categories'
import type { Formato, RatingCriteria } from '../types'

export function TradeDetail() {
  const { tradeId } = useParams()
  const navigate = useNavigate()
  const { currentUser, db, scheduleTrade, confirmTrade, sendMessage, submitRating } = useApp()
  const [messageText, setMessageText] = useState('')

  if (!currentUser) return null
  const trade = db.trades.find((t) => t.id === tradeId)

  if (!trade) {
    return <EmptyState icon="🤝" title="Troca não encontrada" action={<Button onClick={() => navigate('/trocas')}>Voltar</Button>} />
  }

  const other = getUserById(db, otherPartyOfTrade(trade, currentUser.id))!
  const proposal = db.proposals.find((p) => p.id === trade.proposalId)
  const ofertaOferecida = proposal ? getOfferById(db, proposal.ofertaOferecidaId) : undefined
  const ofertaDesejada = proposal ? getOfferById(db, proposal.ofertaDesejadaId) : undefined
  const messages = getMessagesForTrade(db, trade.id)
  const myRating = getRatingForTradeBy(db, trade.id, currentUser.id)

  const scheduledPassed = trade.data && trade.horario ? new Date(`${trade.data}T${trade.horario}:00`).getTime() <= Date.now() : false
  const canConfirm = trade.status === 'aguardando_confirmacao' || (trade.status === 'agendada' && scheduledPassed)

  return (
    <div className="max-w-xl space-y-5">
      <button onClick={() => navigate('/trocas')} className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
        <ArrowLeft size={16} /> Voltar
      </button>

      <Card className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <Avatar emoji={other.avatarEmoji} />
          <div className="flex-1 min-w-0">
            <p className="font-display font-semibold text-slate-800">{other.nome}</p>
            <StarRatingDisplay value={other.avaliacaoMedia} />
          </div>
        </div>
        {ofertaOferecida && ofertaDesejada && (
          <div className="bg-slate-50 rounded-xl p-3 text-sm space-y-1">
            <p>{getCategory(ofertaOferecida.categoriaId).emoji} <strong>{ofertaOferecida.titulo}</strong> {proposal?.remetenteId === currentUser.id ? '(você oferece)' : `(${other.nome} oferece)`}</p>
            <p>{getCategory(ofertaDesejada.categoriaId).emoji} <strong>{ofertaDesejada.titulo}</strong> {proposal?.destinatarioId === currentUser.id ? '(você oferece)' : `(${other.nome} oferece)`}</p>
          </div>
        )}
      </Card>

      {trade.status === 'aguardando_agendamento' && (
        <ScheduleCard onSchedule={(data) => scheduleTrade(trade.id, data)} defaultLocal={other.cidade} defaultDuracao={trade.duracaoHoras} />
      )}

      {(trade.status === 'agendada' || trade.status === 'aguardando_confirmacao') && trade.data && (
        <Card className="p-5">
          <p className="font-display font-semibold text-slate-800 flex items-center gap-2 mb-2">
            <CalendarClock size={17} className="text-brand-600" /> Troca agendada
          </p>
          <p className="text-sm text-slate-600">{formatDateTime(`${trade.data}T${trade.horario}:00`)}</p>
          <div className="flex gap-2 mt-2">
            <Badge tone="brand">{trade.formato === 'online' ? '💻 Online' : '📍 Presencial'}</Badge>
            {trade.local && trade.local.toLowerCase() !== 'online' && <Badge tone="slate">{trade.local}</Badge>}
            <Badge tone="slate">Duração: {trade.duracaoHoras}h</Badge>
          </div>
        </Card>
      )}

      {canConfirm && (
        <Card className="p-5 text-center">
          <p className="font-display font-semibold text-slate-800 mb-3">A troca foi realizada?</p>
          <div className="flex gap-2">
            <Button fullWidth icon={<CheckCircle2 size={16} />} onClick={() => confirmTrade(trade.id, true)}>Sim, concluída</Button>
            <Button fullWidth variant="outline" icon={<XCircle size={16} />} onClick={() => confirmTrade(trade.id, false)}>Não foi realizada</Button>
          </div>
        </Card>
      )}

      {trade.status === 'nao_realizada' && (
        <Card className="p-5 text-center text-rose-600 text-sm font-medium">Esta troca foi marcada como não realizada.</Card>
      )}

      {trade.status === 'concluida' && (
        <Card className="p-5">
          {myRating ? (
            <div className="text-center">
              <p className="text-sm text-slate-500 mb-1">Sua avaliação</p>
              <StarRatingDisplay value={myRating.nota} size={20} />
              {myRating.comentario && <p className="text-sm text-slate-600 mt-2 italic">"{myRating.comentario}"</p>}
            </div>
          ) : (
            <RatingForm onSubmit={(criterios, comentario) => submitRating(trade.id, other.id, criterios, comentario)} />
          )}
        </Card>
      )}

      <div>
        <h2 className="font-display font-semibold text-slate-800 mb-3">Conversa com {other.nome}</h2>
        <Card className="p-4">
          <div className="max-h-80 overflow-y-auto flex flex-col gap-2 mb-3 pr-1">
            {messages.length === 0 && <p className="text-sm text-slate-400 text-center py-6">Combine horário, local e detalhes por aqui.</p>}
            {messages.map((m) => {
              const mine = m.remetenteId === currentUser.id
              return (
                <div key={m.id} className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${mine ? 'self-end bg-brand-600 text-white rounded-br-sm' : 'self-start bg-slate-100 text-slate-700 rounded-bl-sm'}`}>
                  {m.texto}
                  <p className={`text-[10px] mt-1 ${mine ? 'text-brand-100' : 'text-slate-400'}`}>{timeAgo(m.criadoEm)}</p>
                </div>
              )
            })}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!messageText.trim()) return
              sendMessage(trade.id, messageText)
              setMessageText('')
            }}
            className="flex gap-2"
          >
            <input
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Escreva uma mensagem..."
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button type="submit" className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0 disabled:opacity-40" disabled={!messageText.trim()}>
              <Send size={16} />
            </button>
          </form>
        </Card>
      </div>
    </div>
  )
}

function ScheduleCard({ onSchedule, defaultLocal, defaultDuracao }: { onSchedule: (data: { data: string; horario: string; formato: Formato; local: string }) => void; defaultLocal: string; defaultDuracao: number }) {
  const [data, setData] = useState('')
  const [horario, setHorario] = useState('19:00')
  const [formato, setFormato] = useState<Formato>('online')
  const [local, setLocal] = useState(defaultLocal)

  return (
    <Card className="p-5">
      <p className="font-display font-semibold text-slate-800 mb-3">Agendar troca</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!data || !horario) return
          onSchedule({ data, horario, formato, local })
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data">
            <Input type="date" value={data} onChange={(e) => setData(e.target.value)} required min={new Date().toISOString().slice(0, 10)} />
          </Field>
          <Field label="Horário">
            <Input type="time" value={horario} onChange={(e) => setHorario(e.target.value)} required />
          </Field>
        </div>
        <Field label="Formato">
          <div className="flex gap-2">
            {(['presencial', 'online'] as Formato[]).map((f) => (
              <button type="button" key={f} onClick={() => setFormato(f)} className={`flex-1 rounded-xl border py-2 text-sm font-semibold capitalize ${formato === f ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500'}`}>
                {f}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Local aproximado">
          <Input value={local} onChange={(e) => setLocal(e.target.value)} placeholder="Ex: Osasco - SP ou link da chamada" />
        </Field>
        <p className="text-xs text-slate-400 mb-4">Duração combinada: {defaultDuracao}h</p>
        <Button type="submit" fullWidth>Confirmar agendamento</Button>
      </form>
    </Card>
  )
}

function RatingForm({ onSubmit }: { onSubmit: (criterios: RatingCriteria, comentario: string) => void }) {
  const [pontualidade, setPontualidade] = useState(5)
  const [comunicacao, setComunicacao] = useState(5)
  const [qualidade, setQualidade] = useState(5)
  const [cumprimento, setCumprimento] = useState(5)
  const [comentario, setComentario] = useState('')

  const rows: [string, number, (v: number) => void][] = [
    ['Pontualidade', pontualidade, setPontualidade],
    ['Comunicação', comunicacao, setComunicacao],
    ['Qualidade', qualidade, setQualidade],
    ['Cumprimento do combinado', cumprimento, setCumprimento],
  ]

  return (
    <div>
      <p className="font-display font-semibold text-slate-800 mb-1">Como foi sua experiência?</p>
      <p className="text-xs text-slate-500 mb-4">Sua avaliação ajuda a manter a confiança da comunidade.</p>
      <div className="space-y-3 mb-4">
        {rows.map(([label, value, setter]) => (
          <div key={label} className="flex items-center justify-between">
            <span className="text-sm text-slate-600">{label}</span>
            <StarRatingInput value={value} onChange={setter} size={20} />
          </div>
        ))}
      </div>
      <Field label="Comentário (opcional)">
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={2}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          placeholder="Conte como foi a experiência"
        />
      </Field>
      <Button fullWidth onClick={() => onSubmit({ pontualidade, comunicacao, qualidade, cumprimento }, comentario)}>Enviar avaliação</Button>
    </div>
  )
}
