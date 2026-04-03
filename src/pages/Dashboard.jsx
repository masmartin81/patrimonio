import React, { useState, useEffect } from 'react'
import { fetchAll } from '../lib/supabase'
import { KPI, PageHeader } from '../components/UI'

export default function Dashboard() {
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [cuentas, tarjetas, prestamos, domiciliaciones, movimientos] = await Promise.all([
          fetchAll('cuentas'),
          fetchAll('tarjetas'),
          fetchAll('prestamos'),
          fetchAll('domiciliaciones'),
          fetchAll('movimientos'),
        ])
        setData({ cuentas, tarjetas, prestamos, domiciliaciones, movimientos })
      } catch (e) { console.error(e) }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>

  const { cuentas = [], tarjetas = [], prestamos = [], domiciliaciones = [], movimientos = [] } = data
  const ctasActivas = cuentas.filter(c => c.activa)
  const prestActivos = prestamos.filter(p => p.activo)
  const deudaTotal = prestActivos.reduce((s, p) => s + (Number(p.saldo_actual) || 0), 0)
  const domMensuales = domiciliaciones.filter(d => d.periodicidad === 'mensual' && d.activa)
  const costeMensual = domMensuales.reduce((s, d) => s + (Number(d.importe_estimado) || 0), 0)
  const ctasConInteres = ctasActivas.filter(c => Number(c.interes_actual) > 0)

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Visión general del patrimonio" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <KPI value={ctasActivas.length} label="Cuentas activas" color="text-sk" />
        <KPI value={tarjetas.length} label="Tarjetas" color="text-ac2" />
        <KPI value={`${deudaTotal.toLocaleString('es')} €`} label="Deuda total" color="text-cr" />
        <KPI value={`${Math.round(costeMensual).toLocaleString('es')} €`} label="Coste mensual fijo" color="text-am" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Cuentas remuneradas */}
        <div className="bg-s1 border border-brd rounded-lg p-4">
          <h3 className="text-xs font-semibold text-tx2 mb-3 uppercase tracking-wide">Cuentas con interés</h3>
          {ctasConInteres.map(c => (
            <div key={c.id} className="flex justify-between items-center py-1.5 border-b border-brd/20 last:border-0">
              <div>
                <div className="text-[11px] font-medium">{c.nombre || c.codigo}</div>
                <div className="text-[9px] text-tx3">{c.banco}</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-tl font-semibold">{(Number(c.interes_actual) * 100).toFixed(2)}%</div>
              </div>
            </div>
          ))}
        </div>

        {/* Préstamos activos */}
        <div className="bg-s1 border border-brd rounded-lg p-4">
          <h3 className="text-xs font-semibold text-tx2 mb-3 uppercase tracking-wide">Financiación activa</h3>
          {prestActivos.map(p => (
            <div key={p.id} className="flex justify-between items-center py-1.5 border-b border-brd/20 last:border-0">
              <div>
                <div className="text-[11px] font-medium">{p.nombre}</div>
                <div className="text-[9px] text-tx3">{p.entidad} · {(Number(p.tipo_interes) * 100).toFixed(2)}%</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-cr font-semibold">{Number(p.cuota_mensual).toFixed(2)} €/mes</div>
                {p.saldo_actual && <div className="text-[9px] font-mono text-tx3">{Number(p.saldo_actual).toLocaleString('es')} € pend.</div>}
              </div>
            </div>
          ))}
        </div>

        {/* Top domiciliaciones */}
        <div className="bg-s1 border border-brd rounded-lg p-4 md:col-span-2">
          <h3 className="text-xs font-semibold text-tx2 mb-3 uppercase tracking-wide">Domiciliaciones mensuales (top 10)</h3>
          <div className="space-y-1">
            {domMensuales
              .sort((a, b) => Number(b.importe_estimado) - Number(a.importe_estimado))
              .slice(0, 10)
              .map(d => (
                <div key={d.id} className="flex items-center gap-3 py-1 border-b border-brd/10 last:border-0">
                  <div className="flex-1 text-[11px]">{d.concepto}</div>
                  <div className="text-[9px] text-tx3">{d.proveedor}</div>
                  <div className="text-[9px] text-tl">{d.categoria || ''}</div>
                  <div className="text-xs font-mono text-cr font-medium w-20 text-right">{Number(d.importe_estimado).toFixed(2)} €</div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
