import React, { useState, useEffect } from 'react'
import { fetchAll } from '../lib/supabase'
import { PageHeader, EntityCard } from '../components/UI'

export default function VehiculosPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { fetchAll('vehiculos').then(setItems).finally(() => setLoading(false)) }, [])
  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>
  return (
    <div>
      <PageHeader title="Vehículos" subtitle={items.length + ' registro(s)'} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map(i => (
          <EntityCard key={i.id} title={i.codigo || i.nombre || i.marca}
            badge={i.tipo || i.activo ? 'Activo' : 'Inactivo'} badgeColor="bg-tl/10 text-tl"
            rows={Object.entries(i).filter(([k]) => !['id','created_at','updated_at','activo','activa','notas'].includes(k) && i[k]).map(([k,v]) => ({label:k.replace(/_/g,' '),value:String(v)}))}
          />
        ))}
      </div>
    </div>
  )
}
