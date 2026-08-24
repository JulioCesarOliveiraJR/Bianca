import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Field, Input, Select, Textarea } from '../components/ui/Field'
import { Button } from '../components/ui/Button'
import { CATEGORIES, getCategory } from '../data/categories'
import { getOffersByUser } from '../lib/selectors'
import type { Formato } from '../types'

const EXAMPLES = ['Design', 'Inglês', 'Fotografia', 'Informática', 'Culinária', 'Manutenção', 'Organização', 'Aulas particulares']

export function OfferSkill() {
  const { currentUser, db, createOffer } = useApp()
  const navigate = useNavigate()

  const [titulo, setTitulo] = useState('')
  const [categoriaId, setCategoriaId] = useState(CATEGORIES[0].id)
  const [descricao, setDescricao] = useState('')
  const [duracaoHoras, setDuracaoHoras] = useState(1)
  const [formato, setFormato] = useState<Formato>('ambos')
  const [localizacao, setLocalizacao] = useState(currentUser?.cidade ?? '')
  const [creditos, setCreditos] = useState(1)
  const [done, setDone] = useState(false)

  if (!currentUser) return null
  const myOffers = getOffersByUser(db, currentUser.id)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!titulo.trim()) return
    createOffer({ titulo: titulo.trim(), categoriaId, descricao: descricao.trim(), duracaoHoras, formato, localizacao: localizacao.trim() || 'A combinar', creditos })
    setDone(true)
    setTitulo('')
    setDescricao('')
    setTimeout(() => setDone(false), 2500)
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800">Oferecer uma habilidade</h1>
        <p className="text-slate-500 text-sm mt-1">O que você sabe fazer?</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit}>
          <Field label="Nome da habilidade">
            <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex: Aula de inglês" required />
          </Field>
          <div className="flex flex-wrap gap-1.5 -mt-2 mb-4">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setTitulo(ex)}
                className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                {ex}
              </button>
            ))}
          </div>

          <Field label="Categoria">
            <Select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.emoji} {c.nome}</option>
              ))}
            </Select>
          </Field>

          <Field label="Descrição">
            <Textarea rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Conte como funciona essa troca" />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Quanto tempo você oferece?">
              <Select value={duracaoHoras} onChange={(e) => setDuracaoHoras(Number(e.target.value))}>
                {[1, 2, 3, 4].map((h) => (
                  <option key={h} value={h}>{h} hora{h > 1 ? 's' : ''}</option>
                ))}
              </Select>
            </Field>
            <Field label="Créditos desejados">
              <Select value={creditos} onChange={(e) => setCreditos(Number(e.target.value))}>
                {[1, 2, 3, 4].map((c) => (
                  <option key={c} value={c}>{c} crédito{c > 1 ? 's' : ''}</option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Formato">
            <div className="flex gap-2">
              {(['presencial', 'online', 'ambos'] as Formato[]).map((f) => (
                <button
                  type="button"
                  key={f}
                  onClick={() => setFormato(f)}
                  className={`flex-1 rounded-xl border py-2 text-sm font-semibold capitalize ${
                    formato === f ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Localização aproximada">
            <Input value={localizacao} onChange={(e) => setLocalizacao(e.target.value)} placeholder="Ex: Osasco - SP" />
          </Field>

          <Button type="submit" fullWidth size="lg">Publicar oferta</Button>
          {done && (
            <p className="text-center text-sm text-brand-700 bg-brand-50 rounded-xl py-2 mt-3 flex items-center justify-center gap-1.5">
              <Sparkles size={14} /> Oferta publicada com sucesso!
            </p>
          )}
        </form>
      </Card>

      {myOffers.length > 0 && (
        <div>
          <h2 className="font-display font-semibold text-slate-800 mb-3">Minhas ofertas ({myOffers.length})</h2>
          <div className="space-y-2">
            {myOffers.map((o) => {
              const cat = getCategory(o.categoriaId)
              return (
                <Card key={o.id} className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-xl shrink-0">{cat.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">{o.titulo}</p>
                    <p className="text-xs text-slate-500">{o.duracaoHoras}h · {o.creditos} créditos · {o.formato}</p>
                  </div>
                  <button
                    onClick={() => navigate('/perfil')}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${o.ativa ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-400'}`}
                  >
                    {o.ativa ? 'Ativa' : 'Pausada'}
                  </button>
                </Card>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
