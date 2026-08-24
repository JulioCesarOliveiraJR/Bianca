import { Link } from 'react-router-dom'
import { Coins, Handshake, Star, ListChecks, Bell, PlusCircle, Search, Repeat, Sparkles, CalendarClock } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { EmptyState } from '../components/ui/Misc'
import { computeMatches, getOffersByUser, getTradesInvolving, getUnreadNotificationCount, getUserById, otherPartyOfTrade } from '../lib/selectors'
import { formatDateTime } from '../lib/utils'
import { getCategory } from '../data/categories'

export function Dashboard() {
  const { currentUser, db } = useApp()
  if (!currentUser) return null

  const myOffers = getOffersByUser(db, currentUser.id)
  const unread = getUnreadNotificationCount(db, currentUser.id)
  const matches = computeMatches(db, currentUser).slice(0, 3)

  const myTrades = getTradesInvolving(db, currentUser.id)
  const nextTrade = myTrades
    .filter((t) => t.status === 'agendada' && t.data)
    .sort((a, b) => (a.data! + a.horario!).localeCompare(b.data! + b.horario!))[0]
  const nextTradeOther = nextTrade ? getUserById(db, otherPartyOfTrade(nextTrade, currentUser.id)) : undefined

  const cards = [
    { to: '/creditos', icon: Coins, label: 'Meus créditos', value: currentUser.creditos, tone: 'amber' as const },
    { to: '/historico', icon: Handshake, label: 'Trocas realizadas', value: currentUser.trocasRealizadas, tone: 'brand' as const },
    { to: '/perfil', icon: Star, label: 'Minha avaliação', value: currentUser.avaliacaoMedia > 0 ? currentUser.avaliacaoMedia.toFixed(1) : 'Novo', tone: 'plum' as const },
    { to: '/oferecer', icon: ListChecks, label: 'Minhas ofertas', value: myOffers.length, tone: 'green' as const },
    { to: '/notificacoes', icon: Bell, label: 'Notificações', value: unread, tone: 'rose' as const },
  ]

  const toneBg: Record<string, string> = {
    amber: 'bg-amber-50 text-amber-600',
    brand: 'bg-brand-50 text-brand-600',
    plum: 'bg-plum-100 text-plum-600',
    green: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800">Olá, {currentUser.nome}! 👋</h1>
        <p className="text-slate-500 text-sm mt-1">No Habili, seu conhecimento tem valor.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {cards.map((c) => (
          <Link key={c.to} to={c.to}>
            <Card className="p-4 h-full hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${toneBg[c.tone]}`}>
                <c.icon size={17} />
              </div>
              <p className="font-display font-bold text-xl text-slate-800">{c.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{c.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div>
        <h2 className="font-display font-semibold text-lg text-slate-800 mb-3">O que você deseja fazer hoje?</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <Link to="/oferecer">
            <Card className="p-5 h-full !bg-brand-600 !border-brand-600 !text-white hover:!bg-brand-700 transition-colors">
              <PlusCircle size={22} className="mb-3" />
              <p className="font-display font-semibold">Oferecer uma habilidade</p>
              <p className="text-brand-50/80 text-xs mt-1">Compartilhe o que você sabe fazer</p>
            </Card>
          </Link>
          <Link to="/encontrar">
            <Card className="p-5 h-full hover:shadow-md transition-all">
              <Search size={22} className="mb-3 text-plum-600" />
              <p className="font-display font-semibold text-slate-800">Encontrar uma habilidade</p>
              <p className="text-slate-500 text-xs mt-1">Veja o que a comunidade oferece</p>
            </Card>
          </Link>
          <Link to="/matches">
            <Card className="p-5 h-full hover:shadow-md transition-all">
              <Repeat size={22} className="mb-3 text-amber-600" />
              <p className="font-display font-semibold text-slate-800">Criar uma troca</p>
              <p className="text-slate-500 text-xs mt-1">Veja seus possíveis matches</p>
            </Card>
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold text-lg text-slate-800 flex items-center gap-2">
              <Sparkles size={18} className="text-amber-500" /> Possíveis matches
            </h2>
            <Link to="/matches" className="text-xs font-semibold text-brand-600">Ver todos</Link>
          </div>
          <Card className="p-2">
            {matches.length === 0 ? (
              <EmptyState icon="🤝" title="Ainda sem matches" description="Ofereça uma habilidade e diga o que procura para encontrarmos combinações." />
            ) : (
              <div className="divide-y divide-slate-100">
                {matches.map((m) => (
                  <Link key={m.user.id} to="/matches" className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl">
                    <Avatar emoji={m.user.avatarEmoji} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800">{m.user.nome}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {getCategory(m.suaOferta.categoriaId).emoji} {m.suaOferta.titulo}
                      </p>
                    </div>
                    <Badge tone="green">{m.compatibilidade}%</Badge>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div>
          <h2 className="font-display font-semibold text-lg text-slate-800 flex items-center gap-2 mb-3">
            <CalendarClock size={18} className="text-brand-600" /> Minha próxima troca
          </h2>
          <Card className="p-4">
            {!nextTrade || !nextTradeOther ? (
              <EmptyState icon="📅" title="Nenhuma troca agendada" description="Aceite uma proposta e agende um horário para vê-la aqui." />
            ) : (
              <Link to={`/trocas/${nextTrade.id}`} className="flex items-center gap-3">
                <Avatar emoji={nextTradeOther.avatarEmoji} />
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800">Troca com {nextTradeOther.nome}</p>
                  <p className="text-sm text-slate-500">{formatDateTime(`${nextTrade.data}T${nextTrade.horario}:00`)}</p>
                  <div className="flex gap-2 mt-1.5">
                    <Badge tone="brand">{nextTrade.formato === 'online' ? '💻 Online' : '📍 Presencial'}</Badge>
                    <Badge tone="slate">Duração: {nextTrade.duracaoHoras}h</Badge>
                  </div>
                </div>
              </Link>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
