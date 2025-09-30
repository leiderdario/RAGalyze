import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react'

const SentimentChart = ({ data = [], loading = false, onRefresh, onExport }) => {
  const [chartType, setChartType] = useState('area')
  const [timeRange, setTimeRange] = useState('7d')
  const [showFilters, setShowFilters] = useState(false)

  // Sample data if none provided
  const sampleData = [
    { date: '2024-01-01', positive: 65, negative: 20, neutral: 15, total: 100 },
    { date: '2024-01-02', positive: 70, negative: 18, neutral: 12, total: 100 },
    { date: '2024-01-03', positive: 60, negative: 25, neutral: 15, total: 100 },
    { date: '2024-01-04', positive: 75, negative: 15, neutral: 10, total: 100 },
    { date: '2024-01-05', positive: 68, negative: 22, neutral: 10, total: 100 },
    { date: '2024-01-06', positive: 72, negative: 20, neutral: 8, total: 100 },
    { date: '2024-01-07', positive: 80, negative: 12, neutral: 8, total: 100 }
  ]

  const chartData = data.length > 0 ? data : sampleData

  // Chart color palette
  const colors = {
    positive: '#10B981',
    negative: '#EF4444',
    neutral: '#6B7280',
    primary: '#3B82F6',
    secondary: '#8B5CF6'
  }

  // Calculate summary metrics
  const summaryMetrics = useMemo(() => {
    if (!chartData.length) return null

    const totals = chartData.reduce(
      (acc, item) => ({
        positive: acc.positive + item.positive,
        negative: acc.negative + item.negative,
        neutral: acc.neutral + item.neutral,
        total: acc.total + item.total
      }),
      { positive: 0, negative: 0, neutral: 0, total: 0 }
    )

    const avg = {
      positive: Math.round((totals.positive / chartData.length) * 10) / 10,
      negative: Math.round((totals.negative / chartData.length) * 10) / 10,
      neutral: Math.round((totals.neutral / chartData.length) * 10) / 10
    }

    return { totals, avg }
  }, [chartData])

  // Pie chart data
  const pieData = summaryMetrics ? [
    { name: 'Positivo', value: summaryMetrics.avg.positive, color: colors.positive },
    { name: 'Negativo', value: summaryMetrics.avg.negative, color: colors.negative },
    { name: 'Neutral', value: summaryMetrics.avg.neutral, color: colors.neutral }
  ] : []

  // Chart components
  const renderAreaChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <AreaChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis 
          dataKey="date" 
          stroke="#6B7280"
          fontSize={12}
          tickFormatter={(value) => new Date(value).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
        />
        <YAxis stroke="#6B7280" fontSize={12} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}
          labelFormatter={(value) => new Date(value).toLocaleDateString('es-ES')}
        />
        <Legend />
        <Area
          type="monotone"
          dataKey="positive"
          stackId="1"
          stroke={colors.positive}
          fill={colors.positive}
          fillOpacity={0.8}
          name="Positivo"
        />
        <Area
          type="monotone"
          dataKey="neutral"
          stackId="1"
          stroke={colors.neutral}
          fill={colors.neutral}
          fillOpacity={0.8}
          name="Neutral"
        />
        <Area
          type="monotone"
          dataKey="negative"
          stackId="1"
          stroke={colors.negative}
          fill={colors.negative}
          fillOpacity={0.8}
          name="Negativo"
        />
      </AreaChart>
    </ResponsiveContainer>
  )

  const renderLineChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis 
          dataKey="date" 
          stroke="#6B7280"
          fontSize={12}
          tickFormatter={(value) => new Date(value).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
        />
        <YAxis stroke="#6B7280" fontSize={12} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}
          labelFormatter={(value) => new Date(value).toLocaleDateString('es-ES')}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="positive"
          stroke={colors.positive}
          strokeWidth={3}
          dot={{ fill: colors.positive, strokeWidth: 2, r: 4 }}
          name="Positivo"
        />
        <Line
          type="monotone"
          dataKey="neutral"
          stroke={colors.neutral}
          strokeWidth={3}
          dot={{ fill: colors.neutral, strokeWidth: 2, r: 4 }}
          name="Neutral"
        />
        <Line
          type="monotone"
          dataKey="negative"
          stroke={colors.negative}
          strokeWidth={3}
          dot={{ fill: colors.negative, strokeWidth: 2, r: 4 }}
          name="Negativo"
        />
      </LineChart>
    </ResponsiveContainer>
  )

  const renderBarChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis 
          dataKey="date" 
          stroke="#6B7280"
          fontSize={12}
          tickFormatter={(value) => new Date(value).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
        />
        <YAxis stroke="#6B7280" fontSize={12} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}
          labelFormatter={(value) => new Date(value).toLocaleDateString('es-ES')}
        />
        <Legend />
        <Bar dataKey="positive" fill={colors.positive} name="Positivo" />
        <Bar dataKey="neutral" fill={colors.neutral} name="Neutral" />
        <Bar dataKey="negative" fill={colors.negative} name="Negativo" />
      </BarChart>
    </ResponsiveContainer>
  )

  const renderPieChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <PieChart>
        <Pie
          data={pieData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
          outerRadius={120}
          fill="#8884d8"
          dataKey="value"
        >
          {pieData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )

  const chartComponents = {
    area: renderAreaChart,
    line: renderLineChart,
    bar: renderBarChart,
    pie: renderPieChart
  }

  const chartTypeIcons = {
    area: Activity,
    line: TrendingUp,
    bar: BarChart3,
    pie: PieChartIcon
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Análisis de Sentimientos
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Tendencias temporales de sentimientos por período
            </p>
          </div>

          <div className="flex items-center space-x-2">
            {/* Time range selector */}
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="1d">Último día</option>
              <option value="7d">Últimos 7 días</option>
              <option value="30d">Últimos 30 días</option>
              <option value="90d">Últimos 90 días</option>
            </select>

            {/* Chart type buttons */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              {Object.entries(chartTypeIcons).map(([type, Icon]) => (
                <motion.button
                  key={type}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setChartType(type)}
                  className={`p-2 rounded-md transition-colors ${
                    chartType === type
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  title={`Gráfico ${type}`}
                >
                  <Icon className="w-4 h-4" />
                </motion.button>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex items-center space-x-2 border-l border-gray-200 pl-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFilters(!showFilters)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
                title="Filtros"
              >
                <Filter className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onRefresh}
                disabled={loading}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md disabled:opacity-50"
                title="Actualizar"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onExport}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
                title="Exportar"
              >
                <Download className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-gray-50 rounded-lg"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Idioma
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="">Todos</option>
                  <option value="es">Español</option>
                  <option value="en">Inglés</option>
                  <option value="pt">Portugués</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Producto
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="">Todos</option>
                  <option value="product1">Producto A</option>
                  <option value="product2">Producto B</option>
                  <option value="product3">Producto C</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuente
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="">Todas</option>
                  <option value="amazon">Amazon</option>
                  <option value="google">Google Reviews</option>
                  <option value="facebook">Facebook</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Summary metrics */}
      {summaryMetrics && (
        <div className="p-6 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium text-gray-600">Positivo</span>
              </div>
              <div className="text-2xl font-bold text-green-600">
                {summaryMetrics.avg.positive}%
              </div>
              <div className="text-xs text-gray-500">
                {summaryMetrics.totals.positive} reviews
              </div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <div className="w-4 h-4 bg-gray-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium text-gray-600">Neutral</span>
              </div>
              <div className="text-2xl font-bold text-gray-600">
                {summaryMetrics.avg.neutral}%
              </div>
              <div className="text-xs text-gray-500">
                {summaryMetrics.totals.neutral} reviews
              </div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium text-gray-600">Negativo</span>
              </div>
              <div className="text-2xl font-bold text-red-600">
                {summaryMetrics.avg.negative}%
              </div>
              <div className="text-xs text-gray-500">
                {summaryMetrics.totals.negative} reviews
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <span className="ml-2 text-gray-500">Cargando datos...</span>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {chartComponents[chartType]()}
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default SentimentChart