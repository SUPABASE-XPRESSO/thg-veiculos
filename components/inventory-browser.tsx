'use client'

import { useMemo, useState } from 'react'
import { VehicleCard } from '@/components/vehicle-card'
import type { VehicleSummary } from '@/lib/vehicles'

type Sort = 'destaque' | 'menor-preco' | 'maior-preco' | 'menor-km'

const selectClass =
  'h-11 w-full rounded-md border bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring'

export function InventoryBrowser({ vehicles }: { vehicles: VehicleSummary[] }) {
  const [query, setQuery] = useState('')
  const [categoria, setCategoria] = useState('')
  const [marca, setMarca] = useState('')
  const [cambio, setCambio] = useState('')
  const [sort, setSort] = useState<Sort>('destaque')

  const categorias = useMemo(() => [...new Set(vehicles.map((v) => v.categoria))].sort(), [vehicles])
  const marcas = useMemo(() => [...new Set(vehicles.map((v) => v.marca))].sort(), [vehicles])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = vehicles.filter(
      (v) =>
        (!q || `${v.title} ${v.marca} ${v.cor}`.toLowerCase().includes(q)) &&
        (!categoria || v.categoria === categoria) &&
        (!marca || v.marca === marca) &&
        (!cambio || v.cambio === cambio),
    )
    const sorted = [...filtered]
    if (sort === 'menor-preco') sorted.sort((a, b) => a.preco - b.preco)
    if (sort === 'maior-preco') sorted.sort((a, b) => b.preco - a.preco)
    if (sort === 'menor-km') sorted.sort((a, b) => a.km - b.km)
    return sorted
  }, [vehicles, query, categoria, marca, cambio, sort])

  const clear = () => {
    setQuery('')
    setCategoria('')
    setMarca('')
    setCambio('')
    setSort('destaque')
  }

  return (
    <div className="flex flex-col gap-8">
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="grid gap-3 rounded-lg border bg-muted p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <label className="flex flex-col gap-1.5 lg:col-span-1">
          <span className="text-xs font-semibold">Buscar</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Modelo, marca, cor..."
            className={selectClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold">Categoria</span>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className={selectClass}>
            <option value="">Todas</option>
            {categorias.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold">Marca</span>
          <select value={marca} onChange={(e) => setMarca(e.target.value)} className={selectClass}>
            <option value="">Todas</option>
            {marcas.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold">Câmbio</span>
          <select value={cambio} onChange={(e) => setCambio(e.target.value)} className={selectClass}>
            <option value="">Todos</option>
            <option>Automático</option>
            <option>Manual</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold">Ordenar por</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={selectClass}>
            <option value="destaque">Destaques</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
            <option value="menor-km">Menor km</option>
          </select>
        </label>
      </form>

      <div className="flex items-center justify-between text-sm">
        <p aria-live="polite" className="text-muted-foreground">
          {results.length === 1 ? '1 veículo encontrado' : `${results.length} veículos encontrados`}
        </p>
        <button type="button" onClick={clear} className="font-semibold hover:text-primary">
          Limpar filtros
        </button>
      </div>

      {results.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((vehicle) => (
            <VehicleCard key={vehicle.slug} vehicle={vehicle} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
          Nenhum veículo com esses filtros. Fale com a gente pelo WhatsApp — podemos encontrar o carro para você.
        </p>
      )}
    </div>
  )
}
