import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/auth.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Landing from './pages/Landing.jsx'
import StafPortal from './pages/StafPortal.jsx'
import UsahawanPortal from './pages/UsahawanPortal.jsx'
import PengarahHome from './pages/PengarahHome.jsx'
import AccountStatus from './pages/AccountStatus.jsx'
import StaffHome from './pages/StaffHome.jsx'
import KetuaHome from './pages/KetuaHome.jsx'
import UsahawanHome from './pages/UsahawanHome.jsx'

function Home() {
  const { profile } = useAuth()
  if (!profile) return <p className="muted center">Memuatkan profil…</p>
  if (profile.role === 'pengarah') return <PengarahHome />
  if (profile.role === 'ketua_unit') return <KetuaHome />
  if (profile.role === 'usahawan') return <UsahawanHome />
  if (profile.status && profile.status !== 'aktif') return <AccountStatus />
  return <StaffHome />
}

export default function App() {
  const { session, loading } = useAuth()
  if (loading) return <div className="splash"><img src="/logo-mara.jpg" alt="MARA" /></div>

  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/staf" element={<StafPortal />} />
        <Route path="/usahawan" element={<UsahawanPortal />} />
        <Route path="/log-masuk" element={<Login />} />
        <Route path="/daftar" element={<Register />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
