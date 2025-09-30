import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart3,
  Clock,
  Zap,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  Download,
  Filter,
  Info,
  Star,
  Target,
  Brain,
  Globe,
  Award
} from 'lucide-react'

const ComparisonTable = ({ comparisonData = [], loading = false, onRefresh, onExport }) => {
  const [selectedMetric, setSelectedMetric] = useState('overall')
  const [showDetails, setShowDetails] = useState({})
  const [sortBy, setSortBy] = useState('overall_score')
  const [sortOrder, setSortOrder] = useState('desc')

  // Sample comparison data
  const sampleData = [
    {
      id: 'gpt4',
      name: 'GPT-4',
      provider: 'OpenAI',
      version: 'gpt-4-0125-preview',
      metrics: {
        overall_score: 8.7,
        accuracy: 9.2,
        speed: 7.3,
        cost_efficiency: 6.8,
        multilingual: 9.0,
        context_understanding: 9.1,
        sentiment_precision: 8.9,
        aspect_extraction: 8.8
      },
      performance: {
        avg_response_time: 2.8,
        tokens_per_second: 45,
        cost_per_1k_tokens: 0.03,
        success_rate: 98.5,
        languages_supported: 25
      },
      strengths: [
        'Excelente comprensión contextual',
        'Alta precisión en análisis de sentimientos',
        'Soporte robusto para múltiples idiomas',
        'Capacidad de razonamiento avanzada'
      ],
      weaknesses: [
        'Mayor costo por token',
        'Velocidad de respuesta moderada',
        'Límites de rate limiting estrictos'
      ],
      use_cases: [
        'Análisis detallado de sentimientos',
        'Extracción de aspectos complejos',
        'Reportes ejecutivos'
      ],
      last_updated: '2024-01-15T10:30:00Z'
    },
    {
      id: 'claude',
      name: 'Claude 3.5 Sonnet',
      provider: 'Anthropic',
      version: 'claude-3-5-sonnet-20241022',
      metrics: {
        overall_score: 8.5,
        accuracy: 8.8,
        speed: 8.1,
        cost_efficiency: 7.9,
        multilingual: 8.2,
        context_understanding: 8.9,
        sentiment_precision: 8.7,
        aspect_extraction: 8.4
      },
      performance: {
        avg_response_time: 2.1,
        tokens_per_second: 62,
        cost_per_1k_tokens: 0.025,
        success_rate: 97.8,
        languages_supported: 20
      },
      strengths: [
        'Excelente velocidad de respuesta',
        'Buen balance costo-beneficio',
        'Procesamiento eficiente de contextos largos',
        'Menos sesgos en análisis'
      ],
      weaknesses: [
        'Menor soporte de idiomas que GPT-4',
        'Ocasionalmente menos creativo',
        'API menos madura'
      ],
      use_cases: [
        'Procesamiento en tiempo real',
        'Análisis masivo de datos',
        'Aplicaciones cost-sensitive'
      ],
      last_updated: '2024-01-15T09:45:00Z'
    },
    {
      id: 'gpt35',
      name: 'GPT-3.5 Turbo',
      provider: 'OpenAI',
      version: 'gpt-3.5-turbo-0125',
      metrics: {
        overall_score: 7.8,
        accuracy: 8.1,
        speed: 9.2,
        cost_efficiency: 9.1,
        multilingual: 7.5,
        context_understanding: 7.8,
        sentiment_precision: 8.0,
        aspect_extraction: 7.6
      },
      performance: {
        avg_response_time: 1.2,
        tokens_per_second: 95,
        cost_per_1k_tokens: 0.002,
        success_rate: 96.2,
        languages_supported: 15
      },
      strengths: [
        'Muy alta velocidad',
        'Excelente costo-beneficio',
        'API muy estable y madura',
        'Ideal para casos de uso simples'
      ],
      weaknesses: [
        'Menor precisión que modelos premium',
        'Contexto limitado comparado',
        'Menos capacidad de razonamiento complejo'
      ],
      use_cases: [
        'Clasificación básica de sentimientos',
        'Procesamiento masivo y rápido',
        'Prototipos y desarrollo'
      ],
      last_updated: '2024-01-15T08:20:00Z'
    }
  ]

  const displayData = comparisonData.length > 0 ? comparisonData : sampleData

  const metrics = [
    { key: 'overall', label: 'General', icon: Star },
    { key: 'accuracy', label: 'Precisión', icon: Target },
    { key: 'speed', label: 'Velocidad', icon: Zap },
    { key: 'cost_efficiency', label: 'Costo-Eficiencia', icon: DollarSign },
    { key: 'multilingual', label: 'Multiidioma', icon: Globe },
    { key: 'context_understanding', label: 'Comprensión', icon: Brain },
    { key: 'sentiment_precision', label: 'Sentimientos', icon: Award },
    { key: 'aspect_extraction', label: 'Aspectos', icon: BarChart3 }
  ]

  const sortedData = useMemo(() => {
    return [...displayData].sort((a, b) => {
      let aValue, bValue
      
      if (sortBy === 'overall_score') {
        aValue = a.metrics.overall_score
        bValue = b.metrics.overall_score
      } else if (sortBy === 'name') {
        aValue = a.name
        bValue = b.name
      } else if (sortBy === 'cost') {
        aValue = a.performance.cost_per_1k_tokens
        bValue = b.performance.cost_per_1k_tokens
      } else if (sortBy === 'speed') {
        aValue = a.performance.tokens_per_second
        bValue = b.performance.tokens_per_second
      } else {
        aValue = a.metrics[sortBy] || 0
        bValue = b.metrics[sortBy] || 0
      }

      if (typeof aValue === 'string') {
        return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
      }
      
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue
    })
  }, [displayData, sortBy, sortOrder])

  const getScoreColor = (score) => {
    if (score >= 8.5) return 'text-green-600 bg-green-100'
    if (score >= 7.5) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  const getScoreIcon = (score) => {
    if (score >= 8.5) return <TrendingUp className="w-4 h-4" />
    if (score >= 7.5) return <Minus className="w-4 h-4" />
    return <TrendingDown className="w-4 h-4" />
  }

  const toggleDetails = (modelId) => {
    setShowDetails(prev => ({
      ...prev,
      [modelId]: !prev[modelId]
    }))
  }

  const handleSort = (metric) => {
    if (sortBy === metric) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(metric)
      setSortOrder('desc')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-blue-500" />
              Comparación de LLMs
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Análisis comparativo de rendimiento y características
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="overall">Vista General</option>
              <option value="detailed">Vista Detallada</option>
              <option value="performance">Rendimiento</option>
            </select>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onRefresh}
              disabled={loading}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Actualizar
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onExport}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </motion.button>
          </div>
        </div>

        {/* Metric filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          {metrics.map(metric => {
            const Icon = metric.icon
            return (
              <motion.button
                key={metric.key}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSort(metric.key)}
                className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === metric.key
                    ? 'bg-primary-100 text-primary-700 border border-primary-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {metric.label}
                {sortBy === metric.key && (
                  <span className="ml-1">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Actualizando comparaciones...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Modelo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('overall_score')}>
                    Puntuación General
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('accuracy')}>
                    Precisión
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('speed')}>
                    Velocidad
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('cost')}>
                    Costo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rendimiento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedData.map((model, index) => (
                  <React.Fragment key={model.id}>
                    <motion.tr
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {model.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {model.provider} • {model.version}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreColor(model.metrics.overall_score)}`}>
                            {getScoreIcon(model.metrics.overall_score)}
                            <span className="ml-1">{model.metrics.overall_score}/10</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${model.metrics.accuracy * 10}%` }}
                          ></div>
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {model.metrics.accuracy}/10
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {model.performance.tokens_per_second} tok/s
                        </div>
                        <div className="text-sm text-gray-500">
                          {model.performance.avg_response_time}s promedio
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          ${model.performance.cost_per_1k_tokens}
                        </div>
                        <div className="text-sm text-gray-500">
                          por 1K tokens
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center">
                            <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                            <span className="text-sm text-gray-600">
                              {model.performance.success_rate}%
                            </span>
                          </div>
                          <div className="flex items-center">
                            <Globe className="w-4 h-4 text-blue-500 mr-1" />
                            <span className="text-sm text-gray-600">
                              {model.performance.languages_supported}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => toggleDetails(model.id)}
                          className="text-primary-600 hover:text-primary-900 mr-3"
                        >
                          {showDetails[model.id] ? 'Ocultar' : 'Detalles'}
                        </motion.button>
                      </td>
                    </motion.tr>

                    {/* Expanded Details */}
                    <AnimatePresence>
                      {showDetails[model.id] && (
                        <motion.tr
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                        >
                          <td colSpan="7" className="px-6 py-4 bg-gray-50">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                              {/* Strengths */}
                              <div>
                                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                                  Fortalezas
                                </h4>
                                <ul className="space-y-2">
                                  {model.strengths.map((strength, idx) => (
                                    <li key={idx} className="text-sm text-gray-600 flex items-start">
                                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                      {strength}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Weaknesses */}
                              <div>
                                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                                  <AlertCircle className="w-4 h-4 text-yellow-500 mr-2" />
                                  Debilidades
                                </h4>
                                <ul className="space-y-2">
                                  {model.weaknesses.map((weakness, idx) => (
                                    <li key={idx} className="text-sm text-gray-600 flex items-start">
                                      <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                      {weakness}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Use Cases */}
                              <div>
                                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                                  <Target className="w-4 h-4 text-blue-500 mr-2" />
                                  Casos de Uso Ideales
                                </h4>
                                <ul className="space-y-2">
                                  {model.use_cases.map((useCase, idx) => (
                                    <li key={idx} className="text-sm text-gray-600 flex items-start">
                                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                      {useCase}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Detailed Metrics */}
                            <div className="mt-6 border-t border-gray-200 pt-4">
                              <h4 className="font-medium text-gray-900 mb-3">Métricas Detalladas</h4>
                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                {Object.entries(model.metrics).map(([key, value]) => {
                                  const metric = metrics.find(m => m.key === key) || { label: key, icon: Info }
                                  const Icon = metric.icon
                                  return (
                                    <div key={key} className="bg-white p-3 rounded-lg border border-gray-200">
                                      <div className="flex items-center justify-between mb-2">
                                        <Icon className="w-4 h-4 text-gray-500" />
                                        <span className={`text-lg font-semibold ${getScoreColor(value).split(' ')[0]}`}>
                                          {value}
                                        </span>
                                      </div>
                                      <p className="text-xs text-gray-600 capitalize">
                                        {metric.label}
                                      </p>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </td>
                        </motion.tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Award className="w-8 h-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-500">Mejor Modelo General</p>
              <p className="text-lg font-semibold text-gray-900">
                {sortedData[0]?.name || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Zap className="w-8 h-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-500">Más Rápido</p>
              <p className="text-lg font-semibold text-gray-900">
                {sortedData.sort((a, b) => b.performance.tokens_per_second - a.performance.tokens_per_second)[0]?.name || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <DollarSign className="w-8 h-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-500">Más Económico</p>
              <p className="text-lg font-semibold text-gray-900">
                {sortedData.sort((a, b) => a.performance.cost_per_1k_tokens - b.performance.cost_per_1k_tokens)[0]?.name || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ComparisonTable