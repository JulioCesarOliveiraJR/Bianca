import { useState } from 'react'
import { ShieldCheck, MapPin, KeyRound, CreditCard, ClipboardCheck, Flag, Ban } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Avatar } from '../components/ui/Avatar'
import { Modal } from '../components/ui/Misc'

const TIPS = [
  { icon: MapPin, text: 'Prefira locais públicos para encontros presenciais.' },
  { icon: KeyRound, text: 'Não compartilhe senhas com outros usuários.' },
  { icon: CreditCard, text: 'Não compartilhe dados bancários dentro da plataforma.' },
  { icon: ClipboardCheck, text: 'Confirme os detalhes da troca antes de realizá-la.' },
  { icon: Flag, text: 'Denuncie comportamentos inadequados que você presenciar.' },
  { icon: Ban, text: 'Bloqueie usuários sempre que sentir necessidade.' },
]

export function Security() {
  const { currentUser, db, blockUser, reportUser } = useApp()
  const [action, setAction] = useState<{ type: 'bloquear' | 'denunciar'; userId: string } | null>(null)
  const [done, setDone] = useState<string | null>(null)

  if (!currentUser) return null
  const others = db.users.filter((u) => u.id !== currentUser.id)

  function confirmAction() {
    if (!action) return
    if (action.type === 'bloquear') blockUser(action.userId)
    else reportUser(action.userId)
    setDone(action.type === 'bloquear' ? 'Usuário bloqueado.' : 'Denúncia enviada. Nossa equipe irá analisar.')
    setAction(null)
    setTimeout(() => setDone(null), 3000)
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800 flex items-center gap-2">
          <ShieldCheck className="text-brand-600" /> Segurança
        </h1>
        <p className="text-slate-500 text-sm mt-1">Trocas seguras começam com boas práticas.</p>
      </div>

      <Card className="p-5">
        <ul className="space-y-4">
          {TIPS.map((t, i) => (
            <li key={i} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
                <t.icon size={15} />
              </div>
              <p className="text-sm text-slate-600 pt-1">{t.text}</p>
            </li>
          ))}
        </ul>
      </Card>

      {done && <p className="text-center text-sm font-medium text-brand-700 bg-brand-50 rounded-xl py-2.5">{done}</p>}

      <Card className="p-5">
        <h2 className="font-display font-semibold text-slate-800 mb-1">Denunciar ou bloquear</h2>
        <p className="text-sm text-slate-500 mb-4">Selecione uma pessoa da comunidade.</p>
        <div className="space-y-2">
          {others.map((u) => (
            <div key={u.id} className="flex items-center gap-3 py-2">
              <Avatar emoji={u.avatarEmoji} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">{u.nome}</p>
                {currentUser.bloqueados.includes(u.id) && <p className="text-xs text-rose-500">Bloqueado</p>}
              </div>
              <Button size="sm" variant="ghost" onClick={() => setAction({ type: 'denunciar', userId: u.id })}>Denunciar</Button>
              <Button
                size="sm"
                variant={currentUser.bloqueados.includes(u.id) ? 'outline' : 'danger'}
                disabled={currentUser.bloqueados.includes(u.id)}
                onClick={() => setAction({ type: 'bloquear', userId: u.id })}
              >
                {currentUser.bloqueados.includes(u.id) ? 'Bloqueado' : 'Bloquear'}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={!!action} onClose={() => setAction(null)} title={action?.type === 'bloquear' ? 'Bloquear usuário' : 'Denunciar usuário'}>
        <p className="text-sm text-slate-600 mb-5">
          {action?.type === 'bloquear'
            ? `Tem certeza que deseja bloquear ${db.users.find((u) => u.id === action?.userId)?.nome}? Vocês não poderão mais interagir na plataforma.`
            : `Tem certeza que deseja denunciar ${db.users.find((u) => u.id === action?.userId)?.nome}? Nossa equipe irá analisar o comportamento relatado.`}
        </p>
        <div className="flex gap-2">
          <Button fullWidth variant="outline" onClick={() => setAction(null)}>Cancelar</Button>
          <Button fullWidth variant="danger" onClick={confirmAction}>Confirmar</Button>
        </div>
      </Modal>
    </div>
  )
}
