import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Lightbulb,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  Target,
  Users,
  ShoppingCart,
  Search,
  Filter,
  RefreshCw,
  BookOpen,
  Sparkles,
  MessageSquare,
  Star,
  Clock,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from 'lucide-react'

const InsightsPanel = ({ insights = [], loading = false, onRefresh, onQueryInsight }) => {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [expandedInsight, setExpandedInsight] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('relevance')

  // Sample insights data
  const sampleInsights = [
    {
      id: '1',
      title: 'Tendencia Positiva en Calidad del Producto',
      category: 'trends',
      priority: 'high',
      sentiment: 'positive',
      confidence: 0.92,
      summary: 'Se ha detectado un aumento del 15% en menciones positivas sobre la calidad del producto en las últimas 2 semanas.',
      details: 'Los usuarios destacan especialmente mejoras en la durabilidad (+18%), facilidad de uso (+12%) y valor por dinero (+8%). Esta tendencia coincide con el lanzamiento de la nueva versión del producto.',
      keyPoints: [
        'Aumento de 18% en menciones de "durable" y "resistente"',
        'Reducción de 23% en quejas sobre defectos de fabricación',
        'Incremento en ratings promedio de 3.8 a 4.2 estrellas'
      ],
      relatedTopics: ['calidad', 'durabilidad', 'satisfacción'],
      timeframe: 'Últimas 2 semanas',
      impact: 'Alto impacto positivo en NPS',
      recommendations: [
        'Continuar comunicando las mejoras de calidad en marketing',
        'Recopilar más testimonios sobre durabilidad',
        'Considerar extender garantía como diferenciador'
      ],
      dataPoints: 450,
      generatedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      title: 'Oportunidad de Mejora en Tiempo de Entrega',
      category: 'opportunities',
      priority: 'medium',
      sentiment: 'negative',
      confidence: 0.88,
      summary: 'Los comentarios sobre tiempos de entrega muestran insatisfacción creciente, especialmente en pedidos internacionales.',
      details: 'El 34% de las reviews negativas mencionan demoras en la entrega. Los tiempos promedio han aumentado de 3-5 días a 7-10 días.',
      keyPoints: [
        'Aumento del 40% en quejas sobre tiempo de entrega',
        'Pedidos internacionales más afectados (12-15 días vs 5-7 días esperados)',
        'Correlación negativa con ratings generales (-0.7)'
      ],
      relatedTopics: ['envío', 'logística', 'satisfacción'],
      timeframe: 'Último mes',
      impact: 'Impacto negativo en retención de clientes',
      recommendations: [
        'Revisar acuerdos con proveedores logísticos',
        'Implementar tracking en tiempo real',
        'Comunicar tiempos realistas en el checkout'
      ],
      dataPoints: 320,
      generatedAt: '2024-01-15T09:15:00Z'
    },
    {
      id: '3',
      title: 'Satisfacción Excepcional en Servicio al Cliente',
      category: 'highlights',
      priority: 'high',
      sentiment: 'positive',
      confidence: 0.95,
      summary: 'El equipo de soporte está recibiendo elogios consistentes por su profesionalismo y rapidez de respuesta.',
      details: 'Las menciones positivas sobre servicio al cliente han aumentado 45% este trimestre. Los clientes destacan la resolución rápida de problemas y la amabilidad del personal.',
      keyPoints: [
        'Tiempo promedio de respuesta reducido a 2.3 horas',
        '96% de satisfacción en encuestas post-soporte',
        'Aumento en menciones de "excelente servicio", "muy útil", "profesional"'
      ],
      relatedTopics: ['soporte', 'servicio', 'satisfacción'],
      timeframe: 'Último trimestre',
      impact: 'Fortalece lealtad de marca',
      recommendations: [
        'Documentar mejores prácticas del equipo',
        'Expandir el equipo manteniendo calidad',
        'Crear casos de estudio para training'
      ],
      dataPoints: 680,
      generatedAt: '2024-01-15T08:45:00Z'
    },
    {
      id: '4',
      title: 'Preocupación Emergente sobre Precio',
      category: 'alerts',
      priority: 'medium',
      sentiment: 'negative',
      confidence: 0.78,
      summary: 'Incremento notable en comentarios que cuestionan la relación precio-valor, especialmente comparado con competidores.',
      details: 'Las menciones de "caro", "precio alto" y comparaciones negativas con competidores han aumentado 28% en el último mes.',
      keyPoints: [
        'Aumento en menciones de "muy caro" (+35%)',
        'Comparaciones desfavorables con Competitor X (+22%)',
        'Correlación con abandono de carrito (+15%)'
      ],
      relatedTopics: ['precio', 'competencia', 'valor'],
      timeframe: 'Último mes',
      impact: 'Riesgo de pérdida de market share',
      recommendations: [
        'Análisis competitivo de precios',
        'Comunicar mejor el valor agregado',
        'Considerar promociones estratégicas'
      ],
      dataPoints: 210,
      generatedAt: '2024-01-15T07:20:00Z'
    }
  ]

  const displayInsights = insights.length > 0 ? insights : sampleInsights

  const categories = [
    { value: 'all', label: 'Todos', icon: Sparkles },
    { value: 'trends', label: 'Tendencias', icon: TrendingUp },
    { value: 'opportunities', label: 'Oportunidades', icon: Target },
    { value: 'highlights', label: 'Destacados', icon: Star },
    { value: 'alerts', label: 'Alertas', icon: AlertTriangle }
  ]

  const priorityColors = {
    high: 'bg-red-100 text-red-800 border-red-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-green-100 text-green-800 border-green-200'
  }

  const sentimentIcons = {
    positive: { icon: ThumbsUp, color: 'text-green-500' },
    negative: { icon: ThumbsDown, color: 'text-red-500' },
    neutral: { icon: MessageSquare, color: 'text-gray-500' }
  }

  const filteredInsights = displayInsights
    .filter(insight => 
      selectedCategory === 'all' || insight.category === selectedCategory
    )
    .filter(insight =>
      searchQuery === '' || 
      insight.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insight.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insight.relatedTopics.some(topic => topic.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 }
          return priorityOrder[b.priority] - priorityOrder[a.priority]
        case 'confidence':
          return b.confidence - a.confidence
        case 'recent':
          return new Date(b.generatedAt) - new Date(a.generatedAt)
        default:
          return b.confidence - a.confidence
      }
    })

  const handleQueryInsight = (insight) => {
    if (onQueryInsight) {
      const query = `Proporciona más detalles sobre: ${insight.title}. Especialmente sobre ${insight.relatedTopics.join(', ')}.`
      onQueryInsight(query, insight)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
              Insights Inteligentes
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Análisis automático generado por IA usando RAG
            </p>
          </div>

          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar insights..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="relevance">Relevancia</option>
              <option value="priority">Prioridad</option>
              <option value="confidence">Confianza</option>
              <option value="recent">Más reciente</option>
            </select>

            {/* Refresh */}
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
          </div>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          {categories.map(category => {
            const Icon = category.icon
            return (
              <motion.button
                key={category.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(category.value)}
                className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category.value
                    ? 'bg-primary-100 text-primary-700 border border-primary-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {category.label}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Insights List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Generando insights inteligentes...</p>
            </div>
          </div>
        ) : filteredInsights.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
            <div className="text-center">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-500 mb-2">
                No se encontraron insights
              </h4>
              <p className="text-gray-400">
                {searchQuery ? 'Intenta con otros términos de búsqueda' : 'Sube datos para generar insights automáticos'}
              </p>
            </div>
          </div>
        ) : (
          <AnimatePresence>
            {filteredInsights.map((insight, index) => (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
              >
                {/* Insight Header */}
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="flex items-center">
                          {React.createElement(sentimentIcons[insight.sentiment].icon, {
                            className: `w-5 h-5 ${sentimentIcons[insight.sentiment].color}`
                          })}
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${priorityColors[insight.priority]}`}>
                          {insight.priority === 'high' && 'Alta Prioridad'}
                          {insight.priority === 'medium' && 'Media Prioridad'}
                          {insight.priority === 'low' && 'Baja Prioridad'}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {insight.timeframe}
                        </span>
                        <span className="text-xs text-gray-500">
                          Confianza: {Math.round(insight.confidence * 100)}%
                        </span>
                      </div>

                      <h4 className="text-lg font-semibold text-gray-900 mb-2">
                        {insight.title}
                      </h4>
                      
                      <p className="text-gray-600 mb-4">
                        {insight.summary}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {insight.relatedTopics.map(topic => (
                          <span
                            key={topic}
                            className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-md"
                          >
                            #{topic}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {insight.dataPoints} datos analizados
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {new Date(insight.generatedAt).toLocaleDateString('es-ES')}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleQueryInsight(insight)}
                            className="px-3 py-1 text-xs font-medium text-primary-600 bg-primary-50 rounded-md hover:bg-primary-100 transition-colors flex items-center"
                          >
                            <Search className="w-3 h-3 mr-1" />
                            Explorar más
                          </motion.button>
                          
                          <button
                            onClick={() => setExpandedInsight(expandedInsight === insight.id ? null : insight.id)}
                            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {expandedInsight === insight.id ? (
                              <ChevronUp className="w-5 h-5" />
                            ) : (
                              <ChevronDown className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {expandedInsight === insight.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-gray-200 bg-gray-50"
                    >
                      <div className="p-6 space-y-6">
                        {/* Detailed Analysis */}
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Análisis Detallado</h5>
                          <p className="text-gray-600 text-sm">{insight.details}</p>
                        </div>

                        {/* Key Points */}
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Puntos Clave</h5>
                          <ul className="space-y-1">
                            {insight.keyPoints.map((point, idx) => (
                              <li key={idx} className="text-sm text-gray-600 flex items-start">
                                <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Impact */}
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Impacto</h5>
                          <p className="text-sm text-gray-600">{insight.impact}</p>
                        </div>

                        {/* Recommendations */}
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Recomendaciones</h5>
                          <ul className="space-y-1">
                            {insight.recommendations.map((rec, idx) => (
                              <li key={idx} className="text-sm text-gray-600 flex items-start">
                                <Target className="w-3 h-3 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                                {rec}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export default InsightsPanel