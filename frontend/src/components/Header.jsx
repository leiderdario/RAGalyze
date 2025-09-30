import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Menu, 
  Bell, 
  Search, 
  Settings,
  HelpCircle,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react'

const Header = ({ onMenuClick, healthStatus, healthError }) => {
  const [showNotifications, setShowNotifications] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Health status indicator
  const getHealthIndicator = () => {
    if (healthError) {
      return {
        icon: AlertCircle,
        color: 'text-red-500 bg-red-100',
        text: 'Error de conexión',
        dot: 'bg-red-500'
      }
    }
    
    switch (healthStatus) {
      case 'healthy':
        return {
          icon: CheckCircle,
          color: 'text-green-500 bg-green-100',
          text: 'Sistema saludable',
          dot: 'bg-green-500'
        }
      case 'degraded':
        return {
          icon: AlertCircle,
          color: 'text-yellow-500 bg-yellow-100',
          text: 'Funcionamiento limitado',
          dot: 'bg-yellow-500'
        }
      default:
        return {
          icon: Clock,
          color: 'text-gray-500 bg-gray-100',
          text: 'Verificando estado...',
          dot: 'bg-gray-500'
        }
    }
  }

  const healthIndicator = getHealthIndicator()

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Left side */}
        <div className="flex items-center">
          {/* Mobile menu button */}
          <button
            onClick={onMenuClick}
            className="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 lg:hidden focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Search bar */}
          <div className="hidden md:block ml-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Buscar insights, productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-80 pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Health Status */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer transition-colors duration-200 hover:bg-gray-50"
            title={healthIndicator.text}
          >
            <div className={`w-2 h-2 rounded-full ${healthIndicator.dot} animate-pulse`}></div>
            <span className="hidden sm:block text-sm text-gray-600">
              {healthIndicator.text}
            </span>
          </motion.div>

          {/* Notifications */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 relative"
            >
              <Bell className="w-6 h-6" />
              {/* Notification badge */}
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-400 ring-2 ring-white"></span>
            </motion.button>

            {/* Notifications dropdown */}
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50"
              >
                <div className="py-1">
                  <div className="px-4 py-2 border-b border-gray-200">
                    <h3 className="text-sm font-medium text-gray-900">Notificaciones</h3>
                  </div>
                  
                  <div className="max-h-64 overflow-y-auto">
                    <NotificationItem
                      title="Análisis completado"
                      message="Se procesaron 150 reviews exitosamente"
                      time="Hace 5 min"
                      type="success"
                    />
                    <NotificationItem
                      title="Nuevo reporte disponible"
                      message="Reporte semanal de tendencias generado"
                      time="Hace 1 hora"
                      type="info"
                    />
                    <NotificationItem
                      title="Alerta de sentimiento"
                      message="Detectado aumento en reviews negativos"
                      time="Hace 2 horas"
                      type="warning"
                    />
                  </div>
                  
                  <div className="px-4 py-2 border-t border-gray-200">
                    <button className="text-sm text-primary-600 hover:text-primary-700">
                      Ver todas las notificaciones
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Help */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            title="Ayuda"
          >
            <HelpCircle className="w-6 h-6" />
          </motion.button>

          {/* Settings */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            title="Configuración"
          >
            <Settings className="w-6 h-6" />
          </motion.button>

          {/* User avatar */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-white">U</span>
              </div>
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium text-gray-900">Usuario</div>
                <div className="text-xs text-gray-500">Analista</div>
              </div>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile search */}
      <div className="md:hidden px-6 pb-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 text-sm"
          />
        </div>
      </div>

      {/* Click outside to close notifications */}
      {showNotifications && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowNotifications(false)}
        />
      )}
    </header>
  )
}

// Notification item component
const NotificationItem = ({ title, message, time, type = 'info' }) => {
  const typeStyles = {
    success: 'text-green-600 bg-green-100',
    warning: 'text-yellow-600 bg-yellow-100',
    error: 'text-red-600 bg-red-100',
    info: 'text-blue-600 bg-blue-100'
  }

  const iconMap = {
    success: CheckCircle,
    warning: AlertCircle,
    error: AlertCircle,
    info: Activity
  }

  const Icon = iconMap[type]

  return (
    <motion.div
      whileHover={{ backgroundColor: '#f9fafb' }}
      className="px-4 py-3 hover:bg-gray-50 cursor-pointer"
    >
      <div className="flex items-start">
        <div className={`flex-shrink-0 w-8 h-8 rounded-full ${typeStyles[type]} flex items-center justify-center mr-3`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {title}
          </p>
          <p className="text-sm text-gray-500 truncate">
            {message}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {time}
          </p>
        </div>
      </div>
    </motion.div>
  )
}

export default Header