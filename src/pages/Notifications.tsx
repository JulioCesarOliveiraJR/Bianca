import { Link } from 'react-router-dom'
import { Bell, Handshake, XCircle, MessageCircle, CalendarClock, CheckCircle2, Coins, Star, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Misc'
import { getNotificationsForUser } from '../lib/selectors'
import { timeAgo } from '../lib/utils'
import type { TipoNotificacao } from '../types'

const ICONS: Record<TipoNotificacao, typeof Bell> = {
  nova_proposta: Handshake,
  proposta_aceita: CheckCircle2,
  proposta_recusada: XCircle,
  nova_mensagem: MessageCircle,
  troca_proxima: CalendarClock,
  troca_concluida: CheckCircle2,
  creditos_recebidos: Coins,
  nova_avaliacao: Star,
  possivel_match: Sparkles,
}

export function Notifications() {
  const { currentUser, db, markNotificationRead, markAllNotificationsRead } = useApp()
  if (!currentUser) return null

  const notifications = getNotificationsForUser(db, currentUser.id)
  const unreadCount = notifications.filter((n) => !n.lida).length

  return (
    <div className="max-w-xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-800">🔔 Notificações</h1>
          <p className="text-slate-500 text-sm mt-1">{unreadCount > 0 ? `${unreadCount} não lida(s)` : 'Tudo em dia'}</p>
        </div>
        {unreadCount > 0 && <Button size="sm" variant="ghost" onClick={markAllNotificationsRead}>Marcar tudo como lido</Button>}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon="🔔" title="Nenhuma notificação" description="Você será avisado sobre propostas, mensagens e trocas por aqui." />
      ) : (
        <Card className="divide-y divide-slate-100">
          {notifications.map((n) => {
            const Icon = ICONS[n.tipo]
            const content = (
              <div className={`p-4 flex items-start gap-3 ${!n.lida ? 'bg-brand-50/40' : ''}`}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${!n.lida ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-400'}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${!n.lida ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>{n.mensagem}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{timeAgo(n.criadoEm)}</p>
                </div>
                {!n.lida && <span className="w-2 h-2 rounded-full bg-brand-600 mt-2 shrink-0" />}
              </div>
            )
            return n.link ? (
              <Link key={n.id} to={n.link} onClick={() => markNotificationRead(n.id)}>
                {content}
              </Link>
            ) : (
              <button key={n.id} onClick={() => markNotificationRead(n.id)} className="w-full text-left">
                {content}
              </button>
            )
          })}
        </Card>
      )}
    </div>
  )
}
