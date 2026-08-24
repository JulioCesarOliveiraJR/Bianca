import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, SlidersHorizontal, MapPin } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { StarRatingDisplay } from '../components/ui/StarRating'
import { EmptyState } from '../components/ui/Misc'
import { CreditPill } from '../components/ui/Misc'
import { getActiveOffersExcluding, getUserById, fakeDistanceKm } from '../lib/selectors'
import { CATEGORIES, getCategory } from '../data/categories'
import type { Formato } from '../types'

export function Find() {
  const { currentUser, db } = useApp()
  const [query, setQuery] = useState('')
  const [categoriaId, setCategoriaId] = useState<string>('')
  const [formato, setFormato] = useState<Formato | ''>('')
  const [maxDistancia, setMaxDistancia] = useState(10)
  const [minAvaliacao, setMinAvaliacao] = useState(0)
  const [maxCreditos, setMaxCreditos] = useState(4)
  const [showFilters, setShowFilters] = useState(false)

  if (!currentUser) return null

  const offers = useMemo(() => {
    const base = getActiveOffersExcluding(db, currentUser.id, currentUser.bloqueados)
    return base
      .map((o) => ({ offer: o, user: getUserById(db, o.usuarioId)!, distancia: fakeDistanceKm(o.id) }))
      .filter((x) => x.user)
      .filter((x) => !query.trim() || x.offer.titulo.toLowerCase().includes(query.trim().toLowerCase()) || x.offer.descricao.toLowerCase().includes(query.trim().toLowerCase()))
      .filter((x) => !categoriaId || x.offer.categoriaId === categoriaId)
      .filter((x) => !formato || x.offer.formato === formato || x.offer.formato === 'ambos')
      .filter((x) => x.distancia <= maxDistancia)
      .filter((x) => x.user.avaliacaoMedia >= minAvaliacao)
      .filter((x) => x.offer.creditos <= maxCreditos)
      .sort((a, b) => b.user.avaliacaoMedia - a.user.avaliacaoMedia)
  }, [db, currentUser, query, categoriaId, formato, maxDistancia, minAvaliacao, maxCreditos])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800 flex items-center gap-2">🔎 Encontrar</h1>
        <p className="text-slate-500 text-sm mt-1">O que você precisa?</p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="O que você precisa?"
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <button
          onClick={() => setShowFilters((s) => !s)}
          className={`rounded-xl px-3.5 flex items-center gap-1.5 text-sm font-semibold border ${
            showFilters ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-600 border-slate-200'
          }`}
        >
          <SlidersHorizontal size={15} /> Filtros
        </button>
      </div>

      {showFilters && (
        <Card className="p-4 grid sm:grid-cols-2 gap-4">
          <label className="text-sm">
            <span className="block font-semibold text-slate-700 mb-1">Categoria</span>
            <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-slate-50">
              <option value="">Todas</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.emoji} {c.nome}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="block font-semibold text-slate-700 mb-1">Formato</span>
            <select value={formato} onChange={(e) => setFormato(e.target.value as Formato | '')} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-slate-50">
              <option value="">Online ou presencial</option>
              <option value="presencial">Presencial</option>
              <option value="online">Online</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="block font-semibold text-slate-700 mb-1">Distância até {maxDistancia} km</span>
            <input type="range" min={1} max={10} value={maxDistancia} onChange={(e) => setMaxDistancia(Number(e.target.value))} className="w-full accent-brand-600" />
          </label>
          <label className="text-sm">
            <span className="block font-semibold text-slate-700 mb-1">Avaliação mínima {minAvaliacao > 0 ? `${minAvaliacao}★` : ''}</span>
            <input type="range" min={0} max={5} step={0.5} value={minAvaliacao} onChange={(e) => setMinAvaliacao(Number(e.target.value))} className="w-full accent-brand-600" />
          </label>
          <label className="text-sm sm:col-span-2">
            <span className="block font-semibold text-slate-700 mb-1">Até {maxCreditos} créditos</span>
            <input type="range" min={1} max={4} value={maxCreditos} onChange={(e) => setMaxCreditos(Number(e.target.value))} className="w-full accent-brand-600" />
          </label>
        </Card>
      )}

      {offers.length === 0 ? (
        <EmptyState icon="🔎" title="Nenhuma oferta encontrada" description="Tente ajustar os filtros ou a busca." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {offers.map(({ offer, user, distancia }) => {
            const cat = getCategory(offer.categoriaId)
            return (
              <Link key={offer.id} to={`/encontrar/${offer.id}`}>
                <Card className="p-4 h-full hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{cat.emoji}</span>
                      <div>
                        <p className="font-semibold text-slate-800 text-sm leading-tight">{offer.titulo}</p>
                        <p className="text-xs text-slate-400">{user.nome}</p>
                      </div>
                    </div>
                    <StarRatingDisplay value={user.avaliacaoMedia} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <Badge tone="slate"><MapPin size={11} className="inline -mt-0.5" /> {distancia} km</Badge>
                    <Badge tone="slate">{offer.formato === 'online' ? '💻 Online' : offer.formato === 'presencial' ? '📍 Presencial' : '💻📍 Online ou presencial'}</Badge>
                    <CreditPill value={offer.creditos} />
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
