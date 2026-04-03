# Patrimonio — Family Office Platform

## Setup local

```bash
npm install
npm run dev
```

Abre http://localhost:3000

## Deploy en Netlify

1. Sube esta carpeta a un repo en GitHub
2. En Netlify: New Site → Import from Git → selecciona el repo
3. Build command: `npm install && npm run build`
4. Publish directory: `dist`
5. Deploy

## Stack
- React 18 + Vite
- Tailwind CSS (dark theme custom)
- Supabase (PostgreSQL)
- Recharts (gráficos)
- Lucide React (iconos)
- React Router v6

## Estructura
```
src/
  lib/supabase.js      — Cliente Supabase + CRUD helpers
  components/
    Sidebar.jsx        — Navegación lateral
    UI.jsx             — Componentes reutilizables
  pages/
    Dashboard.jsx      — Vista general
    CuentasPage.jsx    — CRUD cuentas bancarias
    CuentaDetail.jsx   — Detalle cuenta con movimientos
    TarjetasPage.jsx   — CRUD tarjetas
    InmueblesPage.jsx  — Inmuebles
    VehiculosPage.jsx  — Vehículos
    PrestamosPage.jsx  — Financiación
    PrestamoDetail.jsx — Cuadro amortización
    ContratosInvPage.jsx — Inversiones
    DomiciliacionesPage.jsx — Suscripciones
    MovimientosPage.jsx — Movimientos
```
