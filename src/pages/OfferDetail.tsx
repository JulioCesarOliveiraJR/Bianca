import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Clock, ArrowRightLeft } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { StarRatingDisplay } from '../components/ui/StarRating'
import { CreditPill, Modal, EmptyState } from '../components/ui/Misc'
import { getOfferById, getUserById, getOffersByUser, fakeDistanceKm } from '../lib/selectors'
import { getCategory } from '../data/categories'
import { calcCompatibility } from '../lib/utils'

export function OfferDetail() {
  const { offerId } = useParams()
  const { currentUser, db, sendProposal } = useApp()
  const navigate = useNavigate()
  const [proposeOpen, setProposeOpen] = useState(false)
  const [sent, setSent] = useState(false)

  if (!currentUser) return null
  const offer = offerId ? getOfferById(db, offerId) : undefined

  if (!offer) {
    return <EmptyState icon="🔎" title="Oferta não encontrada" description="Ela pode ter sido removida." action={<Button onClick={() => navigate('/encontrar')}>Voltar a buscar</Button>} />
  }

  const owner = getUserById(db, offer.usuarioId)!
  const cat = getCategory(offer.categoriaId)
  const distancia = fakeDistanceKm(offer.id)
  const myOffers = getOffersByUser(db, currentUser.id).filter((o) => o.ativa)

  return (
    <div className="max-w-xl space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
        <ArrowLeft size={16} /> Voltar
      </button>

      <Card className="p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-3xl shrink-0">{cat.emoji}</div>
          <div>
            <Badge tone="brand">{cat.nome}</Badge>
            <h1 className="font-display font-bold text-2xl text-slate-800 mt-1.5 leading-tight">{offer.titulo}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-5">
          <Avatar emoji={owner.avatarEmoji} size="sm" />
          <div className="text-left">
            <p className="font-semibold text-slate-800 text-sm">{owner.nome}</p>
            <StarRatingDisplay value={owner.avaliacaoMedia} />
          </div>
        </div>

        {offer.descricao && <p className="text-sm text-slate-600 mb-5">{offer.descricao}</p>}

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-xs text-slate-400 flex items-center gap-1"><Clock size={12} /> Duração</p>
            <p className="font-semibold text-slate-800 text-sm mt-0.5">{offer.duracaoHoras}h</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={12} /> Distância</p>
            <p className="font-semibold text-slate-800 text-sm mt-0.5">{distancia} km · {owner.cidade}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <Badge tone="slate">{offer.formato === 'online' ? '💻 Online' : offer.formato === 'presencial' ? '📍 Presencial' : '💻📍 Online ou presencial'}</Badge>
          <CreditPill value={offer.creditos} />
        </div>

        <Button fullWidth size="lg" icon={<ArrowRightLeft size={17} />} onClick={() => setProposeOpen(true)} disabled={owner.id === currentUser.id}>
          {owner.id === currentUser.id ? 'Esta é a sua oferta' : 'Propor troca'}
        </Button>
      </Card>

      <Modal open={proposeOpen} onClose={() => { setProposeOpen(false); setSent(false) }} title="Propor troca">
        {sent ? (
          <div className="text-center py-6">
            <p className="text-4xl mb-3">🎉</p>
            <p className="font-display font-semibold text-slate-800">Proposta enviada!</p>
            <p className="text-sm text-slate-500 mt-1">Você será avisado quando {owner.nome} responder.</p>
            <Button className="mt-5" onClick={() => navigate('/historico')} fullWidth>Ver minhas propostas</Button>
          </div>
        ) : myOffers.length === 0 ? (
          <EmptyState icon="✋" title="Você ainda não tem ofertas" description="Publique uma habilidade antes de propor uma troca." action={<Button onClick={() => navigate('/oferecer')}>Oferecer habilidade</Button>} />
        ) : (
          <ProposeForm
            offer={offer}
            myOffers={myOffers}
            onSend={(myOfferId, mensagem) => {
              sendProposal({ destinatarioId: owner.id, ofertaOferecidaId: myOfferId, ofertaDesejadaId: offer.id, mensagem })
              setSent(true)
            }}
          />
        )}
      </Modal>
    </div>
  )
}

function ProposeForm({ offer, myOffers, onSend }: { offer: ReturnType<typeof getOfferById>; myOffers: ReturnType<typeof getOffersByUser>; onSend: (myOfferId: string, mensagem: string) => void }) {
  const [selectedId, setSelectedId] = useState(myOffers[0]?.id ?? '')
  const [mensagem, setMensagem] = useState('')
  const selected = myOffers.find((o) => o.id === selectedId)
  const compat = selected && offer ? calcCompatibility(selected.titulo, selected.categoriaId, offer.titulo, offer.categoriaId) : 0

  return (
    <div>
      <p className="text-sm font-semibold text-slate-700 mb-2">Você oferece</p>
      <div className="space-y-1.5 mb-4">
        {myOffers.map((o) => {
          const c = getCategory(o.categoriaId)
          return (
            <button
              key={o.id}
              onClick={() => setSelectedId(o.id)}
              className={`w-full flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left ${
                selectedId === o.id ? 'border-brand-500 bg-brand-50' : 'border-slate-200'
              }`}
            >
              <span className="text-lg">{c.emoji}</span>
              <span className="text-sm font-medium text-slate-700 flex-1">{o.titulo}</span>
              <span className="text-xs text-slate-400">{o.duracaoHoras}h</span>
            </button>
          )
        })}
      </div>

      {offer && (
        <>
          <p className="text-sm font-semibold text-slate-700 mb-2">Você deseja receber</p>
          <div className="w-full flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 mb-4">
            <span className="text-lg">{getCategory(offer.categoriaId).emoji}</span>
            <span className="text-sm font-medium text-slate-700 flex-1">{offer.titulo}</span>
            <span className="text-xs text-slate-400">{offer.duracaoHoras}h</span>
          </div>
        </>
      )}

      <div className="rounded-xl bg-gradient-to-r from-brand-50 to-plum-50 p-4 mb-4 text-center">
        <p className="text-xs text-slate-500">🎯 Compatibilidade da troca</p>
        <p className="font-display font-bold text-2xl text-brand-700">{compat}%</p>
      </div>

      <textarea
        value={mensagem}
        onChange={(e) => setMensagem(e.target.value)}
        placeholder="Escreva uma mensagem (opcional)"
        rows={2}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-brand-500"
      />

      <Button fullWidth size="lg" disabled={!selected} onClick={() => selected && onSend(selected.id, mensagem)}>
        Enviar proposta
      </Button>
    </div>
  )
}
