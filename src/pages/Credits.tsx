import { Coins, Info } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/Misc'
import { formatDateTime } from '../lib/utils'

export function Credits() {
  const { currentUser, db } = useApp()
  if (!currentUser) return null

  const history = db.creditHistory
    .filter((h) => h.usuarioId === currentUser.id)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800">🪙 Créditos Habili</h1>
        <p className="text-slate-500 text-sm mt-1">1 hora de ajuda = 1 crédito.</p>
      </div>

      <Card className="p-6 bg-gradient-to-br from-brand-600 to-brand-700 text-white border-brand-600">
        <p className="text-brand-50/80 text-sm">Saldo atual</p>
        <p className="font-display font-extrabold text-5xl mt-1 flex items-center gap-2">
          <Coins size={36} /> {currentUser.creditos}
        </p>
        <p className="text-brand-50/80 text-xs mt-2">créditos disponíveis</p>
      </Card>

      <Card className="p-4 flex items-start gap-3 bg-amber-50 border-amber-100">
        <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">
          Os créditos só são transferidos depois que uma troca é confirmada como concluída por ambas as partes, evitando qualquer transferência duplicada.
        </p>
      </Card>

      <div>
        <h2 className="font-display font-semibold text-slate-800 mb-3">Histórico de créditos</h2>
        {history.length === 0 ? (
          <EmptyState icon="🪙" title="Nenhuma movimentação ainda" description="Assim que você concluir uma troca, os créditos aparecerão aqui." />
        ) : (
          <Card className="divide-y divide-slate-100">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-slate-800">{h.descricao}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{formatDateTime(h.criadoEm)}</p>
                </div>
                <span className={`font-display font-bold text-sm shrink-0 ${h.quantidade > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {h.quantidade > 0 ? '+' : ''}{h.quantidade} crédito{Math.abs(h.quantidade) > 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  )
}
