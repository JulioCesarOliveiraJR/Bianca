# Habili

Troque habilidades. Ganhe experiências.

Plataforma de troca de serviços e conhecimentos entre pessoas, usando **créditos baseados em tempo** (1 hora = 1 crédito) em vez de dinheiro. Sem login, sem senha — o acesso é feito só pelo nome.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`. Na tela inicial, digite qualquer nome ou use um dos atalhos de demonstração (Bianca, Carlos, Mariana, Ana, Rafael) para entrar com um perfil já preenchido com histórico de trocas, propostas, mensagens e avaliações.

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- React Router
- Persistência em `localStorage`, isolada em `src/lib/storage.ts` para facilitar a troca por uma API/banco real no futuro sem alterar o fluxo de acesso por nome.

## Estrutura

- `src/types` — modelo de dados (usuários, ofertas, propostas, trocas, mensagens, avaliações, notificações, histórico de créditos)
- `src/data` — categorias e dados fictícios de demonstração
- `src/context/AppContext.tsx` — estado global e todas as ações (propor, aceitar, agendar, confirmar, avaliar, etc.)
- `src/lib` — seletores de dados, cálculo de compatibilidade e utilitários
- `src/pages` — uma página por tela do fluxo (dashboard, perfil, oferecer, encontrar, matches, trocas, histórico, notificações, segurança)
- `src/components` — layout (navegação) e componentes de UI reutilizáveis
