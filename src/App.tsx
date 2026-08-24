import { Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import { AppShell } from './components/layout/AppShell'
import { Welcome } from './pages/Welcome'
import { Dashboard } from './pages/Dashboard'
import { Profile } from './pages/Profile'
import { OfferSkill } from './pages/OfferSkill'
import { Find } from './pages/Find'
import { OfferDetail } from './pages/OfferDetail'
import { Credits } from './pages/Credits'
import { Matches } from './pages/Matches'
import { Trades } from './pages/Trades'
import { TradeDetail } from './pages/TradeDetail'
import { History } from './pages/History'
import { Notifications } from './pages/Notifications'
import { Security } from './pages/Security'

function RequireUser() {
  const { currentUser } = useApp()
  if (!currentUser) return <Navigate to="/" replace />
  return <AppShell />
}

function RootRedirect() {
  const { currentUser } = useApp()
  return currentUser ? <Navigate to="/dashboard" replace /> : <Welcome />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route element={<RequireUser />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/perfil" element={<Profile />} />
        <Route path="/oferecer" element={<OfferSkill />} />
        <Route path="/encontrar" element={<Find />} />
        <Route path="/encontrar/:offerId" element={<OfferDetail />} />
        <Route path="/creditos" element={<Credits />} />
        <Route path="/matches" element={<Matches />} />
        <Route path="/trocas" element={<Trades />} />
        <Route path="/trocas/:tradeId" element={<TradeDetail />} />
        <Route path="/historico" element={<History />} />
        <Route path="/notificacoes" element={<Notifications />} />
        <Route path="/seguranca" element={<Security />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  )
}

export default App
