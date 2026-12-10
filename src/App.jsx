import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/auth.jsx'
import { isPIC, isPimpinan } from './lib/supabase'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Landing from './pages/Landing.jsx'
import UsahawanPortal from './pages/UsahawanPortal.jsx'
import PengarahHome from './pages/PengarahHome.jsx'
import AccountStatus from './pages/AccountStatus.jsx'
import StaffHome from './pages/StaffHome.jsx'
import KetuaHome from './pages/KetuaHome.jsx'
import UsahawanHome from './pages/UsahawanHome.jsx'
import KpiDashboard from './pages/KpiDashboard.jsx'

// Menu ikut peranan
export function navFor(role) {
  const items = [{ to: '/', label: 'Dashboard KPI' }]
  if (isPIC(role)) items.push({ to: '/unit', label: 'Urus unit' })
  if (role === 'staff') items.push({ to: '/pencapaian', label: 'Pencapaian saya' })
  if (isPimpinan(role)) items.push({ to: '/penilaian', label: 'Penilaian pencapaian' })
  return items
}

export default function App() {
  const { session, profile, loading } = useAuth()
  if (loading) return <div className="splash"><img src="/logo-mara.jpg" alt="MARA" /></div>

  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/staf" element={<Login />} />
        <Route path="/usahawan" element={<UsahawanPortal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  if (!profile) return <div className="splash"><img src="/logo-mara.jpg" alt="MARA" /></div>
  if (profile.role === 'usahawan') return <Layout><UsahawanHome /></Layout>
  if (profile.status && profile.status !== 'aktif') return <Layout><AccountStatus /></Layout>

  const role = profile.role
  return (
    <Layout nav={navFor(role)}>
      <Routes>
        <Route path="/" element={<KpiDashboard />} />
        {isPIC(role) && <Route path="/unit" element={<KetuaHome />} />}
        {role === 'staff' && <Route path="/pencapaian" element={<StaffHome />} />}
        {isPimpinan(role) && <Route path="/penilaian" element={<PengarahHome />} />}
        <Route path="/usahawan" element={<UsahawanPortal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
