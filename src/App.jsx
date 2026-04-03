import React, { useState, useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { fetchAll } from './lib/supabase'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import CuentasPage from './pages/CuentasPage'
import CuentaDetail from './pages/CuentaDetail'
import TarjetasPage from './pages/TarjetasPage'
import InmueblesPage from './pages/InmueblesPage'
import VehiculosPage from './pages/VehiculosPage'
import PrestamosPage from './pages/PrestamosPage'
import PrestamoDetail from './pages/PrestamoDetail'
import ContratosInvPage from './pages/ContratosInvPage'
import DomiciliacionesPage from './pages/DomiciliacionesPage'
import MovimientosPage from './pages/MovimientosPage'

export default function App() {
  const [counts, setCounts] = useState({})
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    async function loadCounts() {
      const tables = ['cuentas','tarjetas','inmuebles','vehiculos','prestamos','contratos_inversion','depositos','domiciliaciones','proveedores','pgc','movimientos']
      const c = {}
      for (const t of tables) {
        try {
          const d = await fetchAll(t)
          c[t] = d.length
        } catch { c[t] = 0 }
      }
      setCounts(c)
    }
    loadCounts()
  }, [location.pathname])

  return (
    <div className="flex min-h-screen">
      <Sidebar counts={counts} current={location.pathname} onNav={p => navigate(p)} />
      <main className="flex-1 overflow-y-auto p-5">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cuentas" element={<CuentasPage />} />
          <Route path="/cuentas/:id" element={<CuentaDetail />} />
          <Route path="/tarjetas" element={<TarjetasPage />} />
          <Route path="/inmuebles" element={<InmueblesPage />} />
          <Route path="/vehiculos" element={<VehiculosPage />} />
          <Route path="/prestamos" element={<PrestamosPage />} />
          <Route path="/prestamos/:id" element={<PrestamoDetail />} />
          <Route path="/inversiones" element={<ContratosInvPage />} />
          <Route path="/domiciliaciones" element={<DomiciliacionesPage />} />
          <Route path="/movimientos" element={<MovimientosPage />} />
        </Routes>
      </main>
    </div>
  )
}
