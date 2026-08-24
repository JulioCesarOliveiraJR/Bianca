import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Misc'
import { computeMatches } from '../lib/selectors'
import { getCategory } from '../data/categories'

export function Matches() {
  const { currentUser, db } = useApp()
  const navigate = useNavigate()
  if (!currentUser) return null

  const matches = computeMatches(db, currentUser)

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800">🤝 Possíveis combinações</h1>
        <p className="text-slate-500 text-sm mt-1">Pessoas com interesses complementares aos seus.</p>
      </div>

      {matches.length === 0 ? (
        <EmptyState
          icon="🤝"
          title="Nenhum match ainda"
          description="Ofereça uma habilidade e diga o que procura no seu perfil para encontrarmos combinações."
          action={<Button onClick={() => navigate('/oferecer')}>Oferecer uma habilidade</Button>}
        />
      ) : (
        <div className="space-y-3">
          {matches.map((m) => {
            const catMeu = getCategory(m.suaOferta.categoriaId)
            const catDele = getCategory(m.meuOferta.categoriaId)
            return (
              <Card key={m.user.id} className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar emoji={m.user.avatarEmoji} />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-semibold text-slate-800">{m.user.nome}</p>
                    <p className="text-xs text-slate-500">{m.user.cidade}</p>
                  </div>
                  <Badge tone="green">🎯 {m.compatibilidade}%</Badge>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 mb-4 space-y-2 text-sm">
                  <p>
                    <span className="text-slate-400">Você oferece:</span> {catDele.emoji} {m.meuOferta.titulo}
                  </p>
                  <p>
                    <span className="text-slate-400">{m.user.nome} procura:</span> {catDele.emoji} {m.meuOferta.titulo}
                  </p>
                  <p>
                    <span className="text-slate-400">{m.user.nome} oferece:</span> {catMeu.emoji} {m.suaOferta.titulo}
                  </p>
                  <p>
                    <span className="text-slate-400">Você procura:</span> {catMeu.emoji} {m.suaOferta.titulo}
                  </p>
                </div>

                <p className="text-sm font-semibold text-brand-700 bg-brand-50 rounded-xl py-2 text-center mb-3">
                  🎯 Match encontrado! Você e {m.user.nome} podem realizar uma troca.
                </p>

                <Button fullWidth onClick={() => navigate(`/encontrar/${m.suaOferta.id}`)}>
                  Ver proposta
                </Button>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
