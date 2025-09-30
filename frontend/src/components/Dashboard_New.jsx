import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  MessageSquare,
  Globe,
  Brain,
  Activity,
  AlertCircle,
  BarChart3,
  PieChart,
  FileText,
  Upload,
  RefreshCw,
  Settings
} from 'lucide-react'
import SentimentChart from './SentimentChart'
import UploadSection from './UploadSection'
import InsightsPanel from './InsightsPanel'
import ComparisonTable from './ComparisonTable'
import ReportGenerator from './ReportGenerator'

const Dashboard = ({ activeView = 'overview' }) => {
  const [stats, setStats] = useState({
    totalReviews: 15420,
    positivePercentage: 68.5,
    negativePercentage: 18.2,
    neutralPercentage: 13.3,
    avgSentiment: 4.2,
    languagesDetected: 12,
    processingTime: 2.3,
    accuracy: 94.7
  })

  const [healthStatus, setHealthStatus] = useState('healthy')
  const [healthError, setHealthError] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)

  useEffect(() => {
    // Simulate data loading
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        totalReviews: prev.totalReviews + Math.floor(Math.random() * 10),
        positivePercentage: Math.max(0, Math.min(100, prev.positivePercentage + (Math.random() - 0.5) * 2)),
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const handleFileUpload = (file) => {
    console.log('File uploaded:', file)
    // Integrate with backend API
  }

  const handleAnalyze = (files) => {
    setIsAnalyzing(true)
    console.log('Analyzing files:', files)
    
    // Simulate analysis
    setTimeout(() => {
      setIsAnalyzing(false)
    }, 3000)
  }

  const handleRefreshInsights = () => {
    console.log('Refreshing insights...')
    // Integrate with RAG service
  }

  const handleQueryInsight = (query, insight) => {
    console.log('Querying insight:', query, insight)
    // Send to RAG service for more details
  }

  const handleRefreshComparison = () => {
    console.log('Refreshing LLM comparison...')
    // Update comparison data
  }

  const handleExportComparison = () => {
    console.log('Exporting comparison data...')
    // Export to CSV/PDF
  }

  const handleGenerateReport = (config) => {
    setIsGeneratingReport(true)
    console.log('Generating report with config:', config)
    
    // Simulate report generation
    setTimeout(() => {
      setIsGeneratingReport(false)
    }, 5000)
  }

  const StatCard = ({ title, value, change, icon: Icon, trend, color = 'blue' }) => {
    const colorClasses = {
      blue: 'bg-blue-500 text-blue-100',
      green: 'bg-green-500 text-green-100',
      red: 'bg-red-500 text-red-100',
      yellow: 'bg-yellow-500 text-yellow-100',
      purple: 'bg-purple-500 text-purple-100'
    }

    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {change && (
              <div className="flex items-center mt-2">
                {trend === 'up' ? (
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                )}
                <span className={`text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {change}
                </span>
                <span className="text-sm text-gray-500 ml-1">vs mes anterior</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </motion.div>
    )
  }

  const renderContent = () => {
    switch (activeView) {
      case 'upload':
        return (
          <UploadSection
            onFileUpload={handleFileUpload}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
          />
        )
      
      case 'analysis':
        return (
          <SentimentChart
            loading={false}
            onRefresh={() => console.log('Refreshing chart data...')}
            onExport={() => console.log('Exporting chart data...')}
          />
        )
      
      case 'insights':
        return (
          <InsightsPanel
            loading={false}
            onRefresh={handleRefreshInsights}
            onQueryInsight={handleQueryInsight}
          />
        )
      
      case 'comparison':
        return (
          <ComparisonTable
            loading={false}
            onRefresh={handleRefreshComparison}
            onExport={handleExportComparison}
          />
        )
      
      case 'reports':
        return (
          <ReportGenerator
            onGenerateReport={handleGenerateReport}
            isGenerating={isGeneratingReport}
          />
        )
      
      default:
        return (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total de Reviews"
                value={stats.totalReviews.toLocaleString()}
                change="+12.5%"
                trend="up"
                icon={MessageSquare}
                color="blue"
              />
              <StatCard
                title="Sentimiento Positivo"
                value={`${stats.positivePercentage.toFixed(1)}%`}
                change="+3.2%"
                trend="up"
                icon={TrendingUp}
                color="green"
              />
              <StatCard
                title="Idiomas Detectados"
                value={stats.languagesDetected}
                change="+2"
                trend="up"
                icon={Globe}
                color="purple"
              />
              <StatCard
                title="Precisión del Modelo"
                value={`${stats.accuracy}%`}
                change="+1.1%"
                trend="up"
                icon={Brain}
                color="yellow"
              />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <SentimentChart
                  loading={false}
                  onRefresh={() => console.log('Refreshing chart data...')}
                  onExport={() => console.log('Exporting chart data...')}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Distribución por Idioma
                </h3>
                <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                  <div className="text-center">
                    <Globe className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Gráfico de distribución</p>
                    <p className="text-sm text-gray-400">Implementar con Recharts</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white cursor-pointer"
                onClick={() => console.log('Navigate to upload')}
              >
                <Upload className="w-8 h-8 mb-4" />
                <h4 className="text-lg font-semibold mb-2">Subir Datos</h4>
                <p className="text-blue-100">Sube nuevos archivos de reviews para análisis</p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white cursor-pointer"
                onClick={() => console.log('Navigate to insights')}
              >
                <Brain className="w-8 h-8 mb-4" />
                <h4 className="text-lg font-semibold mb-2">Ver Insights</h4>
                <p className="text-green-100">Explora insights generados por IA con RAG</p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white cursor-pointer"
                onClick={() => console.log('Navigate to reports')}
              >
                <FileText className="w-8 h-8 mb-4" />
                <h4 className="text-lg font-semibold mb-2">Generar Reporte</h4>
                <p className="text-purple-100">Crea reportes ejecutivos automáticos</p>
              </motion.div>
            </div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200"
            >
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Actividad Reciente</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {[
                    { action: 'Análisis completado', details: '150 nuevas reviews procesadas', time: 'Hace 5 min', status: 'success' },
                    { action: 'Modelo actualizado', details: 'GPT-4 configurado como predeterminado', time: 'Hace 15 min', status: 'info' },
                    { action: 'Alerta de calidad', details: 'Detectado pico de reviews negativas', time: 'Hace 1 hora', status: 'warning' },
                    { action: 'Reporte generado', details: 'Reporte semanal enviado por email', time: 'Hace 2 horas', status: 'success' }
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-lg">
                      <div className={`w-3 h-3 rounded-full ${
                        activity.status === 'success' ? 'bg-green-500' :
                        activity.status === 'warning' ? 'bg-yellow-500' :
                        'bg-blue-500'
                      }`}></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                        <p className="text-sm text-gray-500">{activity.details}</p>
                      </div>
                      <span className="text-xs text-gray-400">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      {activeView === 'overview' && (
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard de Análisis</h1>
            <p className="text-gray-600">Resumen general del sistema de análisis de sentimientos</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className={`flex items-center px-3 py-2 rounded-lg ${
              healthStatus === 'healthy' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              <div className={`w-2 h-2 rounded-full mr-2 ${
                healthStatus === 'healthy' ? 'bg-green-500' : 'bg-red-500'
              }`}></div>
              <span className="text-sm font-medium">
                {healthStatus === 'healthy' ? 'Sistema Saludable' : 'Sistema con Problemas'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {renderContent()}
    </div>
  )
}

export default Dashboard