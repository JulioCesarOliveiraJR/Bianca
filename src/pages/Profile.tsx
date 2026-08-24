import { useState } from 'react'
import { MapPin, Pencil, Plus, X, Coins } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { StarRatingDisplay } from '../components/ui/StarRating'
import { Modal } from '../components/ui/Misc'
import { Field, Input, Select, Textarea } from '../components/ui/Field'
import { getOffersByUser, getInterestsByUser, getRatingsReceivedBy } from '../lib/selectors'
import { CATEGORIES, getCategory } from '../data/categories'
import { timeAgo } from '../lib/utils'

const EMOJI_OPTIONS = ['🙂', '👩🏻', '🧑🏻', '👩🏽', '🧑🏽', '👩🏻‍🦱', '🧑🏾', '👨🏼', '👩🏾', '🧔🏻', '👩🏼‍🦰', '🧑🏿']

export function Profile() {
  const { currentUser, db, addInterest, removeInterest, toggleOfferActive } = useApp()
  const [editOpen, setEditOpen] = useState(false)
  const [addInterestOpen, setAddInterestOpen] = useState(false)

  if (!currentUser) return null

  const offers = getOffersByUser(db, currentUser.id)
  const interests = getInterestsByUser(db, currentUser.id)
  const ratings = getRatingsReceivedBy(db, currentUser.id)

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <Avatar emoji={currentUser.avatarEmoji} size="xl" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-2xl text-slate-800">{currentUser.nome}</h1>
            </div>
            <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
              <MapPin size={14} /> {currentUser.cidade}
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              <StarRatingDisplay value={currentUser.avaliacaoMedia} />
              <Badge tone="brand">🤝 {currentUser.trocasRealizadas} trocas realizadas</Badge>
              <Badge tone="amber"><Coins size={12} className="inline -mt-0.5" /> {currentUser.creditos} créditos</Badge>
            </div>
            {currentUser.bio && <p className="text-sm text-slate-600 mt-3">{currentUser.bio}</p>}
          </div>
          <Button variant="outline" size="sm" icon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>
            Editar
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-semibold text-slate-800">Ofereço</h2>
        </div>
        {offers.length === 0 ? (
          <p className="text-sm text-slate-400">Você ainda não publicou nenhuma oferta.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {offers.map((o) => {
              const cat = getCategory(o.categoriaId)
              return (
                <button
                  key={o.id}
                  onClick={() => toggleOfferActive(o.id)}
                  title={o.ativa ? 'Clique para pausar esta oferta' : 'Clique para reativar'}
                  className={`text-sm font-medium px-3 py-1.5 rounded-full border ${
                    o.ativa ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-slate-50 text-slate-400 line-through'
                  }`}
                >
                  {cat.emoji} {o.titulo}
                </button>
              )
            })}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-semibold text-slate-800">Procuro</h2>
          <button onClick={() => setAddInterestOpen(true)} className="text-brand-600 flex items-center gap-1 text-xs font-semibold">
            <Plus size={14} /> Adicionar
          </button>
        </div>
        {interests.length === 0 ? (
          <p className="text-sm text-slate-400">Adicione o que você gostaria de aprender.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {interests.map((i) => {
              const cat = getCategory(i.categoriaId)
              return (
                <span key={i.id} className="text-sm font-medium px-3 py-1.5 rounded-full border border-plum-100 bg-plum-50 text-plum-700 flex items-center gap-1.5">
                  {cat.emoji} {i.titulo}
                  <button onClick={() => removeInterest(i.id)} className="text-plum-400 hover:text-plum-700">
                    <X size={13} />
                  </button>
                </span>
              )
            })}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="font-display font-semibold text-slate-800 mb-3">Avaliações recebidas</h2>
        {ratings.length === 0 ? (
          <p className="text-sm text-slate-400">Ainda sem avaliações.</p>
        ) : (
          <div className="space-y-3">
            {ratings.slice(0, 5).map((r) => (
              <div key={r.id} className="border-b border-slate-50 last:border-0 pb-3 last:pb-0">
                <div className="flex items-center justify-between">
                  <StarRatingDisplay value={r.nota} />
                  <span className="text-xs text-slate-400">{timeAgo(r.criadoEm)}</span>
                </div>
                {r.comentario && <p className="text-sm text-slate-600 mt-1">"{r.comentario}"</p>}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Editar perfil">
        <EditProfileForm onSaved={() => setEditOpen(false)} />
      </Modal>

      <Modal open={addInterestOpen} onClose={() => setAddInterestOpen(false)} title="O que você procura?">
        <AddInterestForm
          onSaved={(titulo, categoriaId) => {
            addInterest(titulo, categoriaId)
            setAddInterestOpen(false)
          }}
        />
      </Modal>
    </div>
  )
}

function EditProfileForm({ onSaved }: { onSaved: () => void }) {
  const { currentUser, updateProfile } = useApp()
  const [nome, setNome] = useState(currentUser?.nome ?? '')
  const [cidade, setCidade] = useState(currentUser?.cidade ?? '')
  const [bio, setBio] = useState(currentUser?.bio ?? '')
  const [emoji, setEmoji] = useState(currentUser?.avatarEmoji ?? '🙂')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        updateProfile({ nome: nome.trim() || currentUser!.nome, cidade: cidade.trim(), bio: bio.trim(), avatarEmoji: emoji })
        onSaved()
      }}
    >
      <Field label="Foto (opcional)">
        <div className="flex flex-wrap gap-2">
          {EMOJI_OPTIONS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEmoji(e)}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-xl border-2 ${
                emoji === e ? 'border-brand-500 bg-brand-50' : 'border-transparent bg-slate-50'
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Nome">
        <Input value={nome} onChange={(e) => setNome(e.target.value)} />
      </Field>
      <Field label="Cidade/região">
        <Input value={cidade} onChange={(e) => setCidade(e.target.value)} placeholder="Ex: Osasco - SP" />
      </Field>
      <Field label="Sobre você">
        <Textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Conte um pouco sobre você" />
      </Field>
      <Button type="submit" fullWidth>Salvar alterações</Button>
    </form>
  )
}

function AddInterestForm({ onSaved }: { onSaved: (titulo: string, categoriaId: string) => void }) {
  const [titulo, setTitulo] = useState('')
  const [categoriaId, setCategoriaId] = useState(CATEGORIES[0].id)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!titulo.trim()) return
        onSaved(titulo, categoriaId)
      }}
    >
      <Field label="Habilidade que você procura">
        <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex: Inglês, Fotografia..." autoFocus />
      </Field>
      <Field label="Categoria">
        <Select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.emoji} {c.nome}</option>
          ))}
        </Select>
      </Field>
      <Button type="submit" fullWidth>Adicionar</Button>
    </form>
  )
}
