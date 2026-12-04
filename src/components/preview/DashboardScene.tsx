import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import type { ComponentStylePreset } from '../../types/designSystem'

interface ServiceRow {
  id: string
  service: string
  region: string
  latencyMs: number
  uptime: number
  status: 'Healthy' | 'Degraded' | 'Error'
}

const ROWS: ServiceRow[] = [
  { id: '1', service: 'edge-token-compiler', region: 'us-east-1', latencyMs: 12, uptime: 99.99, status: 'Healthy' },
  { id: '2', service: 'font-subset-cdn', region: 'eu-west-1', latencyMs: 18, uptime: 99.97, status: 'Healthy' },
  { id: '3', service: 'a11y-contrast-worker', region: 'ap-southeast-1', latencyMs: 41, uptime: 99.82, status: 'Degraded' },
  { id: '4', service: 'figma-webhook-sync', region: 'us-west-2', latencyMs: 146, uptime: 97.4, status: 'Error' },
  { id: '5', service: 'snapshot-kv-store', region: 'eu-central-1', latencyMs: 9, uptime: 99.99, status: 'Healthy' },
  { id: '6', service: 'css-ast-bundler', region: 'us-east-1', latencyMs: 24, uptime: 99.95, status: 'Healthy' },
  { id: '7', service: 'preview-sandbox-edge', region: 'eu-west-2', latencyMs: 53, uptime: 99.61, status: 'Degraded' },
  { id: '8', service: 'w3c-schema-validator', region: 'us-west-1', latencyMs: 15, uptime: 99.98, status: 'Healthy' },
]

const SPARKLINE_DATA = [34, 42, 38, 56, 51, 68, 63, 78, 74, 88, 84, 94]
const BAR_DATA = [
  { label: 'Mon', val: 62 },
  { label: 'Tue', val: 78 },
  { label: 'Wed', val: 54 },
  { label: 'Thu', val: 89 },
  { label: 'Fri', val: 95 },
  { label: 'Sat', val: 71 },
  { label: 'Sun', val: 84 },
]

type SortField = 'service' | 'latencyMs' | 'uptime' | 'status'

export function DashboardScene({ compStyle }: { compStyle: ComponentStylePreset }) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | ServiceRow['status']>('All')
  const [sortField, setSortField] = useState<SortField>('latencyMs')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const pageSize = 5

  const filtered = useMemo(() => {
    return ROWS.filter((row) => {
      if (statusFilter !== 'All' && row.status !== statusFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          row.service.toLowerCase().includes(q) ||
          row.region.toLowerCase().includes(q) ||
          row.status.toLowerCase().includes(q)
        )
      }
      return true
    }).sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1
      if (sortField === 'service') return a.service.localeCompare(b.service) * mul
      if (sortField === 'status') return a.status.localeCompare(b.status) * mul
      return (a[sortField] - b[sortField]) * mul
    })
  }, [query, statusFilter, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  const sparklinePoints = SPARKLINE_DATA.map((v, i) => {
    const x = (i / (SPARKLINE_DATA.length - 1)) * 220
    const y = 52 - (v / 100) * 44
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')

  return (
    <div className="px-4 @[520px]:px-7 @[760px]:px-10 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="ds-heading leading-tight" style={{ fontSize: 'var(--ds-text-h2)' }}>
            Token Telemetry Dashboard
          </h2>
          <p className="mt-1" style={{ color: 'var(--ds-text-muted)', fontSize: 'var(--ds-text-small)' }}>
            Sortable pipeline metrics and live token-colored SVG data visualizations.
          </p>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', 'Healthy', 'Degraded', 'Error'] as const).map((status) => {
            const active = statusFilter === status
            return (
              <button
                key={status}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatusFilter(status)
                  setPage(1)
                }}
                className="ds-focusable ds-transition px-2.5 py-1 text-xs font-medium cursor-pointer border"
                style={{
                  backgroundColor: active ? 'var(--ds-primary)' : 'var(--ds-surface)',
                  color: active ? 'var(--ds-primary-fg)' : 'var(--ds-text-muted)',
                  borderColor: active ? 'var(--ds-primary)' : 'var(--ds-border)',
                  borderRadius: 'var(--ds-radius-badge)',
                }}
              >
                {status}
              </button>
            )
          })}
        </div>
      </div>

      {/* Inline SVG Charts Row */}
      <div className="grid grid-cols-1 @[640px]:grid-cols-2 gap-4">
        {/* Sparkline Card */}
        <div className="ds-surface ds-transition space-y-3" style={{ padding: 'var(--ds-card-pad)' }}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                Token Sync Throughput
              </div>
              <div className="ds-heading mt-0.5 tabular-nums" style={{ fontSize: 'var(--ds-text-h2)' }}>
                94.2k/min
              </div>
            </div>
            <span
              className="px-2 py-0.5 text-[11px] font-medium tabular-nums"
              style={{
                backgroundColor: 'var(--ds-success-soft)',
                color: 'var(--ds-success)',
                borderRadius: 'var(--ds-radius-badge)',
              }}
            >
              +18.4%
            </span>
          </div>
          <svg viewBox="0 0 220 58" className="w-full h-14 overflow-visible" aria-label="Throughput sparkline">
            <polyline
              fill="none"
              stroke="var(--ds-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={sparklinePoints}
            />
            {SPARKLINE_DATA.map((v, i) => {
              const x = (i / (SPARKLINE_DATA.length - 1)) * 220
              const y = 52 - (v / 100) * 44
              return i === SPARKLINE_DATA.length - 1 ? (
                <circle key={i} cx={x} cy={y} r="4" fill="var(--ds-primary)" />
              ) : null
            })}
          </svg>
        </div>

        {/* Weekly Bar Chart Card */}
        <div className="ds-surface ds-transition space-y-3" style={{ padding: 'var(--ds-card-pad)' }}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                Contrast Pass Rate
              </div>
              <div className="ds-heading mt-0.5 tabular-nums" style={{ fontSize: 'var(--ds-text-h2)' }}>
                98.6%
              </div>
            </div>
            <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
              Last 7 days
            </span>
          </div>
          <svg viewBox="0 0 224 62" className="w-full h-14" aria-label="Weekly pass rate bar chart">
            {BAR_DATA.map((d, idx) => {
              const barW = 20
              const gap = 12
              const x = idx * (barW + gap) + 6
              const h = (d.val / 100) * 42
              const y = 46 - h
              const isPeak = d.val >= 89
              return (
                <g key={d.label}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx="3"
                    fill={isPeak ? 'var(--ds-primary)' : 'var(--ds-secondary)'}
                    stroke="var(--ds-border)"
                    strokeWidth="0.75"
                  />
                  <text
                    x={x + barW / 2}
                    y="58"
                    textAnchor="middle"
                    fill="var(--ds-text-muted)"
                    fontSize="8.5"
                  >
                    {d.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Filterable, Sortable Data Table */}
      <div className="ds-surface ds-transition overflow-hidden">
        <div
          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
          style={{
            borderBottomStyle: 'solid',
            borderBottomWidth: 'max(var(--ds-border-width), 1px)',
            borderBottomColor: 'var(--ds-border)',
          }}
        >
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--ds-text-muted)' }}
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              data-style={compStyle}
              placeholder="Filter services or regions..."
              aria-label="Filter services"
              className="ds-input"
              style={{ paddingLeft: '2rem' }}
            />
          </div>
          <span className="text-xs tabular-nums" style={{ color: 'var(--ds-text-muted)' }}>
            {filtered.length} service{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" style={{ fontSize: 'var(--ds-text-small)' }}>
            <thead>
              <tr
                style={{
                  backgroundColor: 'var(--ds-bg)',
                  borderBottomStyle: 'solid',
                  borderBottomWidth: 'max(var(--ds-border-width), 1px)',
                  borderBottomColor: 'var(--ds-border)',
                }}
              >
                {(
                  [
                    { id: 'service', label: 'Service' },
                    { id: 'latencyMs', label: 'Latency' },
                    { id: 'uptime', label: 'Uptime' },
                    { id: 'status', label: 'Status' },
                  ] as { id: SortField; label: string }[]
                ).map((col) => (
                  <th key={col.id} className="px-4 py-2.5 font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                    <button
                      type="button"
                      onClick={() => handleSort(col.id)}
                      className="ds-focusable inline-flex items-center gap-1 bg-transparent border-0 p-0 cursor-pointer font-medium"
                      style={{ color: sortField === col.id ? 'var(--ds-text)' : 'var(--ds-text-muted)' }}
                    >
                      {col.label}
                      {sortField === col.id &&
                        (sortDir === 'asc' ? (
                          <ArrowUp className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="w-3 h-3" aria-hidden="true" />
                        ))}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    No services match your filter.
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => {
                  const statusColor =
                    row.status === 'Healthy'
                      ? 'var(--ds-success)'
                      : row.status === 'Error'
                        ? 'var(--ds-error)'
                        : 'var(--ds-primary)'
                  const statusBg =
                    row.status === 'Healthy'
                      ? 'var(--ds-success-soft)'
                      : row.status === 'Error'
                        ? 'var(--ds-error-soft)'
                        : 'var(--ds-primary-soft)'
                  return (
                    <tr
                      key={row.id}
                      style={{
                        borderBottomStyle: 'solid',
                        borderBottomWidth: '1px',
                        borderBottomColor: 'var(--ds-border)',
                      }}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium" style={{ color: 'var(--ds-text)' }}>
                          {row.service}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                          {row.region}
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums" style={{ color: 'var(--ds-text)' }}>
                        {row.latencyMs}ms
                      </td>
                      <td className="px-4 py-3 tabular-nums" style={{ color: 'var(--ds-text-muted)' }}>
                        {row.uptime.toFixed(2)}%
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: statusBg,
                            color: statusColor,
                            borderRadius: 'var(--ds-radius-badge)',
                          }}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="tabular-nums" style={{ color: 'var(--ds-text-muted)' }}>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              data-style={compStyle}
              className="ds-btn ds-btn-secondary disabled:opacity-40"
              style={{ padding: '0.3rem 0.6rem' }}
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              data-style={compStyle}
              className="ds-btn ds-btn-secondary disabled:opacity-40"
              style={{ padding: '0.3rem 0.6rem' }}
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
