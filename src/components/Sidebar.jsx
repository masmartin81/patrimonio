import React from 'react'
import { Building2, CreditCard, Home, Car, FileText, TrendingUp, Lock, RefreshCw, ShoppingBag, BookOpen, ArrowLeftRight, LayoutDashboard } from 'lucide-react'

const NAV = [
  { section: 'General' },
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { section: 'Entidades' },
  { path: '/cuentas', label: 'Cuentas', icon: Building2, table: 'cuentas' },
  { path: '/tarjetas', label: 'Tarjetas', icon: CreditCard, table: 'tarjetas' },
  { path: '/inmuebles', label: 'Inmuebles', icon: Home, table: 'inmuebles' },
  { path: '/vehiculos', label: 'Vehículos', icon: Car, table: 'vehiculos' },
  { section: 'Financiero' },
  { path: '/prestamos', label: 'Financiación', icon: FileText, table: 'prestamos' },
  { path: '/inversiones', label: 'Inversiones', icon: TrendingUp, table: 'contratos_inversion' },
  { section: 'Operativo' },
  { path: '/domiciliaciones', label: 'Domiciliaciones', icon: RefreshCw, table: 'domiciliaciones' },
  { path: '/movimientos', label: 'Movimientos', icon: ArrowLeftRight, table: 'movimientos' },
]

export default function Sidebar({ counts, current, onNav }) {
  return (
    <aside className="w-56 bg-s1 border-r border-brd flex flex-col shrink-0">
      <div className="p-4 border-b border-brd">
        <h1 className="text-sm font-bold tracking-tight">
          <span className="text-ac">P</span>atrimonio
        </h1>
        <p className="text-[9px] font-mono text-tx3 mt-0.5">Family Office · v2</p>
      </div>
      <nav className="flex-1 overflow-y-auto py-1 px-2">
        {NAV.map((item, i) => {
          if (item.section) {
            return (
              <div key={i} className="text-[8px] uppercase tracking-widest text-tx3 font-semibold px-2.5 pt-3 pb-1">
                {item.section}
              </div>
            )
          }
          const Icon = item.icon
          const isActive = current === item.path || (item.path !== '/' && current.startsWith(item.path))
          const count = item.table ? counts[item.table] : null
          return (
            <button
              key={item.path}
              onClick={() => onNav(item.path)}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all mb-0.5 ${
                isActive
                  ? 'bg-ac/10 text-ac2 border border-ac/20'
                  : 'text-tx2 hover:bg-s2 hover:text-tx border border-transparent'
              }`}
            >
              <Icon size={14} />
              {item.label}
              {count !== null && count !== undefined && (
                <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-ac/20 text-ac2' : 'bg-s3 text-tx3'
                }`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
