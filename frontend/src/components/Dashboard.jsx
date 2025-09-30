import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from 'react-query'
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Globe,
  Activity
} from 'lucide-react'

import SentimentChart from './SentimentChart'
import UploadSection from './UploadSection'
import InsightsPanel from './InsightsPanel'
import ComparisonTable from './ComparisonTable'
import ReportGenerator from './ReportGenerator'
import { api } from '../services/api'

const Dashboard = ({ currentView = 'dashboard' }) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d')
  const [selectedProduct, setSelectedProduct] = useState('all')

  // Fetch statistics
  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery(
    ['stats', selectedTimeRange],
    () => api.getStats(),
    {
      refetchInterval: 60000, // Refresh every minute
      keepPreviousData: true
    }
  )

  // Fetch trends
  const { data: trends, isLoading: trendsLoading } = useQuery(
    ['trends', selectedTimeRange],
    () => api.getTrends({ days: selectedTimeRange === '7d' ? 7 : selectedTimeRange === '30d' ? 30 : 90 }),
    {
      enabled: currentView === 'dashboard' || currentView === 'insights',
      keepPreviousData: true
    }
  )

  // Calculate metrics from stats
  const metrics = useMemo(() => {
    if (!stats?.data) return null

    const { sentiment_distribution = {}, total_reviews_processed = 0 } = stats.data
    
    const positive = sentiment_distribution.positivo || 0
    const negative = sentiment_distribution.negativo || 0
    const neutral = sentiment_distribution.neutral || 0
    
    return {
      totalReviews: total_reviews_processed,
      positivePercentage: total_reviews_processed > 0 ? (positive / total_reviews_processed * 100).toFixed(1) : 0,
      negativePercentage: total_reviews_processed > 0 ? (negative / total_reviews_processed * 100).toFixed(1) : 0,
      neutralPercentage: total_reviews_processed > 0 ? (neutral / total_reviews_processed * 100).toFixed(1) : 0,
      sentimentDistribution: { positive, negative, neutral }
    }
  }, [stats])

  // Render different views based on currentView
  const renderMainContent = () => {
    switch (currentView) {
      case 'upload':
        return <UploadSection />
      case 'insights':
        return <InsightsPanel trends={trends?.data} stats={stats?.data} />
      case 'comparison':
        return <ComparisonTable />
      case 'reports':
        return <ReportGenerator />
      case 'analysis':
        return (
          <div className="space-y-6">
            <SentimentChart data={stats?.data} />
            <div className="dashboard-grid-2">
              <InsightsPanel trends={trends?.data} stats={stats?.data} />
              <ComparisonTable />
            </div>
          </div>
        )
      default: // dashboard
        return (
          <div className="space-y-6">
            {/* Metrics Cards */}
            <div className="dashboard-grid">
              <MetricCard
                title="Total Reviews"
                value={metrics?.totalReviews || 0}
                icon={MessageCircle}
                color="blue"
                loading={statsLoading}
              />
              <MetricCard
                title="Sentimiento Positivo"
                value={`${metrics?.positivePercentage || 0}%`}
                icon={ThumbsUp}
                color="green"
                loading={statsLoading}
              />
              <MetricCard
                title="Sentimiento Negativo"
                value={`${metrics?.negativePercentage || 0}%`}
                icon={ThumbsDown}
                color="red"
                loading={statsLoading}
              />
              <MetricCard
                title="Sentimiento Neutral"
                value={`${metrics?.neutralPercentage || 0}%`}
                icon={Minus}
                color="gray"
                loading={statsLoading}
              />
            </div>

            {/* Charts and Analysis */}
            <div className="dashboard-grid-2">
              <SentimentChart data={stats?.data} />
              <InsightsPanel trends={trends?.data} stats={stats?.data} />
            </div>

            {/* Additional sections */}
            <div className="dashboard-grid-3">
              <LanguageDistribution data={stats?.data?.language_distribution} loading={statsLoading} />
              <TopProducts data={stats?.data?.top_products} loading={statsLoading} />
              <SystemHealth />
            </div>
          </div>
        )
    }
  }

  if (statsError) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-500 text-lg mb-2">Error al cargar datos</div>
          <div className="text-gray-600">Por favor, recarga la página</div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header with filters */}
      {currentView === 'dashboard' && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard de Análisis</h1>
            <p className="text-gray-600">Vista general del análisis de sentimientos</p>
          </div>
          
          <div className="flex gap-3">
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="input-primary"
            >
              <option value="7d">Últimos 7 días</option>
              <option value="30d">Últimos 30 días</option>
              <option value="90d">Últimos 90 días</option>
            </select>
            
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="input-primary"
            >
              <option value="all">Todos los productos</option>
              {stats?.data?.top_products?.map((product) => (
                <option key={product.name} value={product.name}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Main content */}
      {renderMainContent()}
    </motion.div>
  )
}

// Metric Card Component
const MetricCard = ({ title, value, icon: Icon, color, loading, change }) => {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600 bg-blue-50',
    green: 'bg-green-500 text-green-600 bg-green-50',
    red: 'bg-red-500 text-red-600 bg-red-50',
    gray: 'bg-gray-500 text-gray-600 bg-gray-50',
    yellow: 'bg-yellow-500 text-yellow-600 bg-yellow-50'
  }

  const bgClass = colorClasses[color]?.split(' ')[2] || 'bg-gray-50'
  const iconClass = colorClasses[color]?.split(' ')[0] || 'bg-gray-500'
  const textClass = colorClasses[color]?.split(' ')[1] || 'text-gray-600'

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center">
          <div className="skeleton w-12 h-12 rounded-lg mr-4"></div>
          <div className="flex-1">
            <div className="skeleton h-4 w-20 mb-2"></div>
            <div className="skeleton h-6 w-16"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`card-hover ${bgClass}`}
    >
      <div className="flex items-center">
        <div className={`flex-shrink-0 ${iconClass} p-3 rounded-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="flex items-baseline">
            <p className={`text-2xl font-semibold ${textClass}`}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </p>
            {change && (
              <span className={`ml-2 text-sm ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {change > 0 ? '+' : ''}{change}%
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// Language Distribution Component
const LanguageDistribution = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Distribución por Idioma</h3>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center justify-between">
              <div className="skeleton h-4 w-16"></div>
              <div className="skeleton h-4 w-12"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const languages = {
    es: { name: 'Español', color: 'bg-red-500' },
    en: { name: 'English', color: 'bg-blue-500' },
    pt: { name: 'Português', color: 'bg-green-500' }
  }

  const total = Object.values(data || {}).reduce((sum, count) => sum + count, 0)

  return (
    <div className="card">
      <div className="flex items-center mb-4">
        <Globe className="w-5 h-5 text-gray-500 mr-2" />
        <h3 className="text-lg font-semibold">Distribución por Idioma</h3>
      </div>
      
      <div className="space-y-3">
        {Object.entries(data || {}).map(([lang, count]) => {
          const percentage = total > 0 ? (count / total * 100).toFixed(1) : 0
          const langInfo = languages[lang] || { name: lang, color: 'bg-gray-500' }
          
          return (
            <div key={lang} className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full ${langInfo.color} mr-2`}></div>
                <span className="text-sm text-gray-700">{langInfo.name}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium">{count}</span>
                <span className="text-xs text-gray-500 ml-1">({percentage}%)</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Top Products Component
const TopProducts = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Productos Principales</h3>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex items-center justify-between">
              <div className="skeleton h-4 w-24"></div>
              <div className="skeleton h-4 w-8"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex items-center mb-4">
        <BarChart3 className="w-5 h-5 text-gray-500 mr-2" />
        <h3 className="text-lg font-semibold">Productos Principales</h3>
      </div>
      
      <div className="space-y-3">
        {(data || []).slice(0, 5).map((product, index) => (
          <div key={product.name} className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-xs text-gray-500 w-4">{index + 1}</span>
              <span className="text-sm text-gray-700 ml-2 truncate">
                {product.name || 'Sin nombre'}
              </span>
            </div>
            <span className="text-sm font-medium">{product.count}</span>
          </div>
        ))}
      </div>
      
      {(!data || data.length === 0) && (
        <div className="text-center text-gray-500 py-4">
          <div>No hay datos de productos</div>
        </div>
      )}
    </div>
  )
}

// System Health Component
const SystemHealth = () => {
  const { data: health } = useQuery('health', api.health, {
    refetchInterval: 30000
  })

  const isHealthy = health?.data?.status === 'healthy'
  
  return (
    <div className="card">
      <div className="flex items-center mb-4">
        <Activity className={`w-5 h-5 mr-2 ${isHealthy ? 'text-green-500' : 'text-yellow-500'}`} />
        <h3 className="text-lg font-semibold">Estado del Sistema</h3>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-700">Estado</span>
          <span className={`badge ${isHealthy ? 'badge-positive' : 'bg-yellow-100 text-yellow-800'}`}>
            {health?.data?.status || 'Desconocido'}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-700">Base de datos</span>
          <span className={`w-2 h-2 rounded-full ${health?.data?.database_connected ? 'bg-green-500' : 'bg-red-500'}`}></span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-700">Vector Store</span>
          <span className={`w-2 h-2 rounded-full ${health?.data?.vectorstore_connected ? 'bg-green-500' : 'bg-red-500'}`}></span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-700">Modelos LLM</span>
          <span className="text-xs text-gray-500">
            {health?.data?.services?.llm_models?.length || 0} disponibles
          </span>
        </div>
      </div>
    </div>
  )
}

export default Dashboard