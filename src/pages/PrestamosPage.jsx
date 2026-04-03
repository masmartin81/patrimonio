import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchAll } from '../lib/supabase'
import { PageHeader, EntityCard, KPI } from '../components/UI'

export default function PrestamosPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  useEffect(() => { fetchAll('prestamos').then(setItems).finally(() => setLoading(false)) }, [])

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>

  const activos = items.filter(p => p.activo)
  const deuda = activos.reduce((s, p) => s + (Number(p.saldo_actual) || 0), 0)
  const cuotaMes = activos.reduce((s, p) => s + (Number(p.cuota_mensual) || 0), 0)

  return (
    <div>
      <PageHeader title="Contratos de Financiación" subtitle={`${items.length} préstamos · ${activos.length} activos`} />
      <div className="flex gap-3 mb-4">
        <KPI value={`${deuda.toLocaleString('es')} €`} label="Deuda total" color="text-cr" />
        <KPI value={`${cuotaMes.toFixed(2)} €`} label="Cuota mensual total" color="text-am" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map(p => (
          <EntityCard key={p.id} title={p.nombre}
            badge={p.activo ? p.tipo : 'Cancelado'} badgeColor={p.activo ? 'bg-am/10 text-am' : 'bg-cr/10 text-cr'}
            onClick={() => navigate(`/prestamos/${p.id}`)}
            rows={[
              { label: 'Entidad', value: p.entidad },
              { label: 'Cuota', value: Number(p.cuota_mensual).toFixed(2) + ' €/mes', className: 'text-cr font-semibold' },
              ...(p.tipo_interes > 0 ? [{ label: 'Interés', value: (Number(p.tipo_interes) * 100).toFixed(2) + '% ' + (p.tipo_interes_tipo || '') }] : [{ label: 'Interés', value: 'Sin intereses' }]),
              ...(p.saldo_actual ? [{ label: 'Saldo pendiente', value: Number(p.saldo_actual).toLocaleString('es') + ' €', className: 'text-cr' }] : []),
              ...(p.fecha_vencimiento ? [{ label: 'Vencimiento', value: p.fecha_vencimiento }] : []),
              ...(p.inmueble_codigo ? [{ label: 'Inmueble', value: p.inmueble_codigo }] : []),
            ]}
          />
        ))}
      </div>
    </div>
  )
}
