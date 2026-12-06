import { lazy, Suspense } from 'react'

// react-apexcharts is heavy, so it is only loaded when a page with charts opens.
const Chart = lazy(() => import('react-apexcharts'))

export const CHART_COLORS = ['#0E7C7B', '#17a2b8', '#f2a53b', '#e0555d', '#6f8ba4', '#7d6bd1', '#8bc34a', '#ff7f50']

const Frame = ({ height, children }) => (
  <Suspense fallback={<div className="d-flex align-items-center justify-content-center text-muted" style={{ height }}>Memuat grafik...</div>}>
    {children}
  </Suspense>
)

/**
 * Bar chart. Props: categories (x labels), series ([{ name, data: [] }]), height=320, horizontal, stacked, colors, formatter (value -> text, e.g. formatRupiah).
 */
export function BarChart({ categories = [], series = [], height = 320, horizontal = false, stacked = false, colors = CHART_COLORS, formatter }) {
  const options = {
    chart: { type: 'bar', stacked, toolbar: { show: false }, fontFamily: 'Poppins, sans-serif' },
    plotOptions: { bar: { horizontal, borderRadius: 4, columnWidth: '55%' } },
    xaxis: { categories, labels: { trim: true } },
    yaxis: horizontal ? undefined : { labels: { formatter: (v) => (formatter ? formatter(v) : Math.round(v)) } },
    dataLabels: { enabled: false },
    colors,
    legend: { position: 'top' },
    grid: { borderColor: '#eef1f5' },
    tooltip: { y: { formatter: (v) => (formatter ? formatter(v) : v) } },
  }
  return (
    <Frame height={height}>
      <Chart type="bar" height={height} options={options} series={series} />
    </Frame>
  )
}

/** Donut chart. Props: labels, series (numbers), height=320, colors, total label shown in the centre ('Total'). */
export function DonutChart({ labels = [], series = [], height = 320, colors = CHART_COLORS, totalLabel = 'Total', valueFormatter }) {
  const options = {
    chart: { type: 'donut', fontFamily: 'Poppins, sans-serif' },
    labels,
    colors,
    legend: { position: 'bottom' },
    dataLabels: { enabled: true },
    plotOptions: { pie: { donut: { size: '62%', labels: { show: true, total: { show: true, label: totalLabel, ...(valueFormatter ? { formatter: (w) => valueFormatter(w.globals.seriesTotals.reduce((a, b) => a + b, 0)) } : {}) } } } } },
    ...(valueFormatter ? { tooltip: { y: { formatter: valueFormatter } } } : {}),
    noData: { text: 'Belum ada data' },
  }
  return (
    <Frame height={height}>
      <Chart type="donut" height={height} options={options} series={series} />
    </Frame>
  )
}

/** Line/area chart. Props: categories, series ([{ name, data }]), height=320, colors, area (filled), formatter. */
export function LineChart({ categories = [], series = [], height = 320, colors = CHART_COLORS, area = false, formatter }) {
  const options = {
    chart: { type: area ? 'area' : 'line', toolbar: { show: false }, zoom: { enabled: false }, fontFamily: 'Poppins, sans-serif' },
    stroke: { curve: 'smooth', width: 3 },
    fill: area ? { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0.05 } } : undefined,
    xaxis: { categories },
    yaxis: { labels: { formatter: (v) => (formatter ? formatter(v) : Math.round(v)) } },
    dataLabels: { enabled: false },
    colors,
    legend: { position: 'top' },
    grid: { borderColor: '#eef1f5' },
    markers: { size: 4 },
  }
  return (
    <Frame height={height}>
      <Chart type={area ? 'area' : 'line'} height={height} options={options} series={series} />
    </Frame>
  )
}
