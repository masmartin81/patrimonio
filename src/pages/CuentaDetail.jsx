import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchOne, fetchWhere } from '../lib/supabase'
import { PageHeader, KPI, DataTable, Badge } from '../components/UI'
import { ArrowLeft } from 'lucide-react'

export default function CuentaDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cuenta, setCuenta] = useState(null)
  const [movimientos, setMovimientos] = useState([])
  const [tarjetas, setTarjetas] = useState([])
  const [tab, setTab] = useState('movimientos')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const c = await fetchOne('cuentas', id)
        setCuenta(c)
        const [m, t] = await Promise.all([
          fetchWhere('movimientos', 'cuenta_codigo', c.codigo, 'fecha'),
          fetchWhere('tarjetas', 'cuenta_cargo', c.codigo),
        ])
        setMovimientos(m)
        setTarjetas(t)
      } catch (e) { console.error(e) }
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>
  if (!cuenta) return <div className="text-cr text-xs p-8">Cuenta no encontrada</div>

  const ingresos = movimientos.filter(m => Number(m.importe) > 0).reduce((s, m) => s + Number(m.importe), 0)
  const gastos = movimientos.filter(m => Number(m.importe) < 0).reduce((s, m) => s + Number(m.importe), 0)

  const TABS = ['movimientos', 'condiciones', 'tarjetas']

  return (
    <div>
      <button onClick={() => navigate('/cuentas')} className="flex items-center gap-1 text-tx3 hover:text-tx text-xs mb-3 transition">
        <ArrowLeft size={14} /> Volver a cuentas
      </button>

      <PageHeader
        title={cuenta.nombre || cuenta.codigo}
        subtitle={`${cuenta.banco} · ${cuenta.tipo} · ${cuenta.codigo}`}
      />

      <div className="flex gap-3 mb-4 flex-wrap">
        <KPI value={movimientos.length} label="Movimientos" />
        <KPI value={`${Math.round(ingresos).toLocaleString('es')} €`} label="Entradas" color="text-tl" />
        <KPI value={`${Math.round(gastos).toLocaleString('es')} €`} label="Salidas" color="text-cr" />
        {Number(cuenta.interes_actual) > 0 && (
          <KPI value={`${(Number(cuenta.interes_actual) * 100).toFixed(2)}%`} label="Interés" color="text-am" />
        )}
      </div>

      <div className="flex gap-1 mb-4">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-md text-[10px] font-medium transition capitalize ${tab === t ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>
            {t} {t === 'movimientos' ? `(${movimientos.length})` : t === 'tarjetas' ? `(${tarjetas.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'movimientos' && (
        <DataTable
          columns={[
            { key: 'fecha', label: 'Fecha', mono: true },
            { key: 'descripcion', label: 'Descripción' },
            { key: 'proveedor', label: 'Proveedor', render: v => <span className="text-am">{v || ''}</span> },
            { key: 'importe', label: 'Importe', align: 'right', mono: true, render: v => <span className={Number(v) >= 0 ? 'text-tl' : 'text-cr'}>{Number(v).toFixed(2)}</span> },
            { key: 'tipo', label: 'Tipo', render: v => {
              const colors = { gasto: 'danger', ingreso: 'success', transferencia: 'info', inversion: 'purple', ingreso_financiero: 'success', gasto_financiero: 'warning' }
              return <Badge variant={colors[v] || 'default'}>{v}</Badge>
            }},
            { key: 'categoria', label: 'Categoría', render: v => <span className="text-tl text-[9px]">{v || ''}</span> },
            { key: 'persona', label: 'Persona', render: v => <span className="text-tx3">{v || ''}</span> },
          ]}
          data={movimientos.sort((a, b) => b.fecha.localeCompare(a.fecha))}
        />
      )}

      {tab === 'condiciones' && (
        <div className="bg-s1 border border-brd rounded-lg p-4">
          <div className="space-y-2">
            {[
              ['Código', cuenta.codigo],
              ['Banco', cuenta.banco],
              ['Tipo', cuenta.tipo],
              ['IBAN', cuenta.iban || '—'],
              ['Titular 1', cuenta.titular1],
              ['Titular 2', cuenta.titular2 || '—'],
              ['Apoderado 1', cuenta.apoderado1 || '—'],
              ['Apoderado 2', cuenta.apoderado2 || '—'],
              ['Interés actual', Number(cuenta.interes_actual) > 0 ? (Number(cuenta.interes_actual) * 100).toFixed(2) + '%' : 'Sin interés'],
              ['Comisiones', cuenta.comisiones || '—'],
              ['Fecha apertura', cuenta.fecha_apertura || '—'],
              ['Estado', cuenta.activa ? 'Activa' : 'Cancelada (' + (cuenta.fecha_cancelacion || '') + ')'],
              ['Notas', cuenta.notas || '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-1 border-b border-brd/20 last:border-0">
                <span className="text-tx3 text-[10px]">{k}</span>
                <span className="text-tx2 text-[10px] font-mono">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'tarjetas' && (
        <div className="space-y-2">
          {tarjetas.length === 0 && <div className="text-tx3 text-xs bg-s1 border border-brd rounded-lg p-6 text-center">Sin tarjetas vinculadas</div>}
          {tarjetas.map(t => (
            <div key={t.id} className="bg-s1 border border-brd rounded-lg p-3">
              <div className="flex justify-between">
                <div className="text-[11px] font-medium">{t.nombre || t.codigo}</div>
                <Badge variant={t.tipo === 'credito' ? 'purple' : t.tipo === 'debito' ? 'info' : 'warning'}>{t.tipo}</Badge>
              </div>
              <div className="mt-1 text-[9px] text-tx3">
                {t.titular} · {t.limite_credito ? `Límite ${Number(t.limite_credito).toLocaleString('es')} €` : ''} {t.dia_liquidacion ? ` · Liq. día ${t.dia_liquidacion}` : ''}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
