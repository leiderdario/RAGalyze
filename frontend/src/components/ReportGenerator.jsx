import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  Download,
  Calendar,
  Clock,
  TrendingUp,
  Target,
  Users,
  Globe,
  BarChart3,
  PieChart,
  Settings,
  Send,
  Eye,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Filter,
  Layout,
  Image,
  Type,
  Palette
} from 'lucide-react'

const ReportGenerator = ({ onGenerateReport, isGenerating = false }) => {
  const [reportConfig, setReportConfig] = useState({
    title: 'Reporte de Análisis de Sentimientos',
    type: 'executive',
    dateRange: '30d',
    includeCharts: true,
    includeInsights: true,
    includeComparison: true,
    includeRecommendations: true,
    format: 'pdf',
    language: 'es',
    template: 'professional',
    recipients: ''
  })

  const [activeTab, setActiveTab] = useState('content')
  const [generatedReports, setGeneratedReports] = useState([
    {
      id: '1',
      title: 'Reporte Mensual - Enero 2024',
      type: 'executive',
      generatedAt: '2024-01-15T10:30:00Z',
      status: 'completed',
      format: 'pdf',
      size: '2.3 MB',
      insights: 12,
      pages: 8
    },
    {
      id: '2',
      title: 'Análisis de Tendencias - Q4 2023',
      type: 'detailed',
      generatedAt: '2024-01-10T14:20:00Z',
      status: 'completed',
      format: 'pdf',
      size: '5.7 MB',
      insights: 25,
      pages: 15
    },
    {
      id: '3',
      title: 'Resumen Semanal',
      type: 'summary',
      generatedAt: '2024-01-14T09:15:00Z',
      status: 'processing',
      format: 'html',
      size: null,
      insights: null,
      pages: null
    }
  ])

  const reportTypes = [
    {
      value: 'executive',
      label: 'Ejecutivo',
      description: 'Resumen de alto nivel para directivos',
      icon: Target,
      duration: '2-3 páginas'
    },
    {
      value: 'detailed',
      label: 'Detallado',
      description: 'Análisis completo con métricas profundas',
      icon: BarChart3,
      duration: '10-15 páginas'
    },
    {
      value: 'summary',
      label: 'Resumen',
      description: 'Vista rápida de tendencias principales',
      icon: PieChart,
      duration: '1-2 páginas'
    },
    {
      value: 'comparison',
      label: 'Comparativo',
      description: 'Análisis comparativo de períodos o modelos',
      icon: TrendingUp,
      duration: '5-8 páginas'
    }
  ]

  const templates = [
    {
      value: 'professional',
      label: 'Profesional',
      description: 'Diseño corporativo clásico',
      preview: '🏢'
    },
    {
      value: 'modern',
      label: 'Moderno',
      description: 'Diseño contemporáneo con colores vibrantes',
      preview: '🎨'
    },
    {
      value: 'minimal',
      label: 'Minimalista',
      description: 'Diseño limpio y simple',
      preview: '⚡'
    },
    {
      value: 'dark',
      label: 'Oscuro',
      description: 'Tema oscuro para presentaciones',
      preview: '🌙'
    }
  ]

  const handleConfigChange = (key, value) => {
    setReportConfig(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleGenerate = () => {
    if (onGenerateReport) {
      onGenerateReport(reportConfig)
    }
    
    // Simulate report generation
    const newReport = {
      id: Date.now().toString(),
      title: reportConfig.title,
      type: reportConfig.type,
      generatedAt: new Date().toISOString(),
      status: 'processing',
      format: reportConfig.format,
      size: null,
      insights: null,
      pages: null
    }
    
    setGeneratedReports(prev => [newReport, ...prev])
    
    // Simulate completion after 3 seconds
    setTimeout(() => {
      setGeneratedReports(prev => 
        prev.map(report => 
          report.id === newReport.id
            ? {
                ...report,
                status: 'completed',
                size: '3.2 MB',
                insights: Math.floor(Math.random() * 20) + 5,
                pages: Math.floor(Math.random() * 10) + 3
              }
            : report
        )
      )
    }, 3000)
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'processing':
        return <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      default:
        return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const tabs = [
    { id: 'content', label: 'Contenido', icon: Type },
    { id: 'design', label: 'Diseño', icon: Palette },
    { id: 'settings', label: 'Configuración', icon: Settings }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-blue-500" />
              Generador de Reportes
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Crea reportes automáticos con insights de IA
            </p>
          </div>
        </div>
      </div>

      {/* Report Configuration */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título del Reporte
                  </label>
                  <input
                    type="text"
                    value={reportConfig.title}
                    onChange={(e) => handleConfigChange('title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ingresa el título del reporte"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Período de Análisis
                  </label>
                  <select
                    value={reportConfig.dateRange}
                    onChange={(e) => handleConfigChange('dateRange', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="7d">Últimos 7 días</option>
                    <option value="30d">Últimos 30 días</option>
                    <option value="90d">Últimos 90 días</option>
                    <option value="6m">Últimos 6 meses</option>
                    <option value="1y">Último año</option>
                    <option value="custom">Personalizado</option>
                  </select>
                </div>
              </div>

              {/* Report Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Tipo de Reporte
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {reportTypes.map(type => {
                    const Icon = type.icon
                    return (
                      <motion.div
                        key={type.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleConfigChange('type', type.value)}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                          reportConfig.type === type.value
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Icon className={`w-8 h-8 mb-3 ${
                          reportConfig.type === type.value ? 'text-primary-600' : 'text-gray-400'
                        }`} />
                        <h4 className="font-medium text-gray-900 mb-1">
                          {type.label}
                        </h4>
                        <p className="text-sm text-gray-500 mb-2">
                          {type.description}
                        </p>
                        <p className="text-xs text-gray-400">
                          {type.duration}
                        </p>
                      </motion.div>
                    )
                  })}
                </div>
              </div>

              {/* Content Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Contenido a Incluir
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'includeCharts', label: 'Gráficos y Visualizaciones', icon: BarChart3 },
                    { key: 'includeInsights', label: 'Insights de IA', icon: Target },
                    { key: 'includeComparison', label: 'Comparación de LLMs', icon: TrendingUp },
                    { key: 'includeRecommendations', label: 'Recomendaciones', icon: Users }
                  ].map(option => {
                    const Icon = option.icon
                    return (
                      <label key={option.key} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={reportConfig[option.key]}
                          onChange={(e) => handleConfigChange(option.key, e.target.checked)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mr-3"
                        />
                        <Icon className="w-5 h-5 text-gray-400 mr-3" />
                        <span className="text-sm font-medium text-gray-700">
                          {option.label}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Design Tab */}
          {activeTab === 'design' && (
            <div className="space-y-6">
              {/* Template Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Plantilla de Diseño
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {templates.map(template => (
                    <motion.div
                      key={template.value}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleConfigChange('template', template.value)}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        reportConfig.template === template.value
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-4xl mb-3 text-center">
                        {template.preview}
                      </div>
                      <h4 className="font-medium text-gray-900 mb-1 text-center">
                        {template.label}
                      </h4>
                      <p className="text-sm text-gray-500 text-center">
                        {template.description}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Format Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Formato de Salida
                  </label>
                  <select
                    value={reportConfig.format}
                    onChange={(e) => handleConfigChange('format', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="pdf">PDF</option>
                    <option value="html">HTML</option>
                    <option value="docx">Word (DOCX)</option>
                    <option value="pptx">PowerPoint (PPTX)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Idioma
                  </label>
                  <select
                    value={reportConfig.language}
                    onChange={(e) => handleConfigChange('language', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="es">Español</option>
                    <option value="en">English</option>
                    <option value="pt">Português</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Recipients */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Destinatarios (opcional)
                </label>
                <textarea
                  value={reportConfig.recipients}
                  onChange={(e) => handleConfigChange('recipients', e.target.value)}
                  placeholder="Ingresa emails separados por comas para envío automático"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <p className="text-sm text-gray-500 mt-1">
                  El reporte se enviará automáticamente a estos emails una vez generado
                </p>
              </div>

              {/* Advanced Options */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Opciones Avanzadas
                </h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mr-3"
                    />
                    <span className="text-sm text-gray-700">
                      Incluir datos raw como anexo
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mr-3"
                    />
                    <span className="text-sm text-gray-700">
                      Generar versión ejecutiva adicional
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mr-3"
                    />
                    <span className="text-sm text-gray-700">
                      Programar generación automática
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Generate Button */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleGenerate}
            disabled={isGenerating}
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Generando...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4 mr-2" />
                Generar Reporte
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Generated Reports */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Reportes Generados ({generatedReports.length})
          </h3>
        </div>

        <div className="p-6">
          {generatedReports.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-500 mb-2">
                No hay reportes generados
              </h4>
              <p className="text-gray-400">
                Genera tu primer reporte para comenzar
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {generatedReports.map(report => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(report.status)}
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">
                        {report.title}
                      </h4>
                      <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(report.generatedAt).toLocaleDateString('es-ES')}
                        </span>
                        <span className="capitalize">{report.type}</span>
                        <span className="uppercase">{report.format}</span>
                        {report.size && <span>{report.size}</span>}
                        {report.pages && <span>{report.pages} páginas</span>}
                        {report.insights && <span>{report.insights} insights</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {report.status === 'completed' && (
                      <>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-gray-400 hover:text-blue-600"
                          title="Vista previa"
                        >
                          <Eye className="w-4 h-4" />
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-gray-400 hover:text-green-600"
                          title="Descargar"
                        >
                          <Download className="w-4 h-4" />
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-gray-400 hover:text-blue-600"
                          title="Enviar por email"
                        >
                          <Send className="w-4 h-4" />
                        </motion.button>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ReportGenerator