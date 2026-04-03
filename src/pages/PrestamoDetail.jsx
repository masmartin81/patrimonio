import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchOne, fetchWhere } from '../lib/supabase'
import { PageHeader, KPI, DataTable, Badge } from '../components/UI'
import { ArrowLeft } from 'lucide-react'

export default function PrestamoDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [prestamo, setPrestamo] = useState(null)
  const [cuadro, setCuadro] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const p = await fetchOne('prestamos', id)
      setPrestamo(p)
      if (p) setCuadro(await fetchWhere('cuadro_amortizacion', 'prestamo_codigo', p.codigo, 'numero_cuota'))
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>
  if (!prestamo) return <div className="text-cr text-xs p-8">Préstamo no encontrado</div>

  const pagadas = cuadro.filter(c => c.estado === 'pagado')
  const totalCapital = pagadas.reduce((s, c) => s + Number(c.capital), 0)
  const totalIntereses = pagadas.reduce((s, c) => s + Number(c.intereses), 0)

  return (
    <div>
      <button onClick={() => navigate('/prestamos')} className="flex items-center gap-1 text-tx3 hover:text-tx text-xs mb-3 transition">
        <ArrowLeft size={14} /> Volver
      </button>
      <PageHeader title={prestamo.nombre} subtitle={`${prestamo.entidad} · ${prestamo.codigo} · ${prestamo.tipo}`} />

      <div className="flex gap-3 mb-4 flex-wrap">
        <KPI value={`${Number(prestamo.cuota_mensual).toFixed(2)} €`} label="Cuota mensual" color="text-am" />
        <KPI value={`${(Number(prestamo.tipo_interes) * 100).toFixed(2)}%`} label="Tipo interés" color="text-sk" />
        {prestamo.saldo_actual && <KPI value={`${Number(prestamo.saldo_actual).toLocaleString('es')} €`} label="Saldo pendiente" color="text-cr" />}
        <KPI value={`${Math.round(totalCapital).toLocaleString('es')} €`} label="Capital amortizado" color="text-tl" />
        <KPI value={`${Math.round(totalIntereses).toLocaleString('es')} €`} label="Intereses pagados" color="text-cr" />
      </div>

      {cuadro.length > 0 && (
        <>
          <h3 className="text-xs font-semibold text-tx2 mb-2 uppercase tracking-wide">Cuadro de amortización ({cuadro.length} cuotas)</h3>
          <DataTable
            columns={[
              { key: 'numero_cuota', label: '#', mono: true },
              { key: 'fecha', label: 'Fecha', mono: true },
              { key: 'capital', label: 'Capital', align: 'right', mono: true, render: v => Number(v).toLocaleString('es', { minimumFractionDigits: 2 }) },
              { key: 'intereses', label: 'Intereses', align: 'right', mono: true, render: v => <span className="text-cr">{Number(v).toLocaleString('es', { minimumFractionDigits: 2 })}</span> },
              { key: 'total', label: 'Total', align: 'right', mono: true, render: v => <span className="font-semibold">{Number(v).toLocaleString('es', { minimumFractionDigits: 2 })}</span> },
              { key: 'saldo_pendiente', label: 'Saldo', align: 'right', mono: true, render: v => Number(v).toLocaleString('es', { minimumFractionDigits: 2 }) },
              { key: 'estado', label: 'Estado', render: v => <Badge variant={v === 'pagado' ? 'success' : 'warning'}>{v}</Badge> },
            ]}
            data={cuadro}
          />
        </>
      )}
    </div>
  )
}
