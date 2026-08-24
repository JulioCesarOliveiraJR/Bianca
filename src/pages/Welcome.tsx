import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Handshake } from 'lucide-react'
import { useApp } from '../context/AppContext'

const QUICK_NAMES = ['Bianca', 'Carlos', 'Mariana', 'Ana', 'Rafael']

export function Welcome() {
  const { login } = useApp()
  const navigate = useNavigate()
  const [nome, setNome] = useState('')

  function handleEnter(nomeParaEntrar: string) {
    const trimmed = nomeParaEntrar.trim()
    if (!trimmed) return
    login(trimmed)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-700 via-brand-600 to-brand-500 flex flex-col items-center justify-center px-6 py-12 text-white">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mb-4">
            <Handshake size={30} />
          </div>
          <h1 className="font-display font-extrabold text-3xl">Habili</h1>
          <p className="text-brand-50/90 mt-2">Troque habilidades. Ganhe experiências.</p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-xl text-slate-800">
          <h2 className="font-display font-bold text-xl mb-1">Bem-vindo ao Habili!</h2>
          <p className="text-sm text-slate-500 mb-5">Qual é o seu nome?</p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleEnter(nome)
            }}
          >
            <input
              autoFocus
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite seu nome"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent mb-4"
            />
            <button
              type="submit"
              disabled={!nome.trim()}
              className="w-full rounded-full bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white font-semibold py-3 flex items-center justify-center gap-2 transition-colors"
            >
              Entrar no Habili
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400 mb-2">Apresentação: experimente entrar como</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_NAMES.map((n) => (
                <button
                  key={n}
                  onClick={() => handleEnter(n)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-brand-50/80 mt-6 px-4">
          Sem e-mail, sem senha. No Habili, seu conhecimento tem valor.
        </p>
      </div>
    </div>
  )
}
