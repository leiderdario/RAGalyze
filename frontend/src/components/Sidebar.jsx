import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BarChart3, 
  Upload, 
  Brain, 
  FileText, 
  GitCompare,
  Home,
  X,
  Activity,
  TrendingUp,
  Settings
} from 'lucide-react'

const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView }) => {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: Home,
      description: 'Vista general del sistema'
    },
    {
      id: 'upload',
      label: 'Subir Datos',
      icon: Upload,
      description: 'Cargar archivos de reviews'
    },
    {
      id: 'analysis',
      label: 'Análisis',
      icon: BarChart3,
      description: 'Análisis de sentimientos'
    },
    {
      id: 'insights',
      label: 'Insights',
      icon: Brain,
      description: 'Insights con RAG'
    },
    {
      id: 'comparison',
      label: 'Comparación',
      icon: GitCompare,
      description: 'Comparar modelos LLM'
    },
    {
      id: 'reports',
      label: 'Reportes',
      icon: FileText,
      description: 'Reportes ejecutivos'
    }
  ]

  const handleItemClick = (itemId) => {
    setCurrentView(itemId)
    // Close sidebar on mobile
    if (window.innerWidth < 1024) {
      setIsOpen(false)
    }
  }

  const sidebarVariants = {
    open: {
      x: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    },
    closed: {
      x: "-100%",
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    }
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="flex flex-col h-0 flex-1 bg-white border-r border-gray-200">
            {/* Logo */}
            <div className="flex items-center h-16 flex-shrink-0 px-6 bg-primary-600">
              <div className="flex items-center">
                <Activity className="w-8 h-8 text-white" />
                <div className="ml-3">
                  <h1 className="text-lg font-semibold text-white">SentimentRAG</h1>
                  <p className="text-xs text-primary-200">Análisis Inteligente</p>
                </div>
              </div>
            </div>
            
            {/* Navigation */}
            <div className="flex-1 flex flex-col overflow-y-auto">
              <nav className="flex-1 px-4 py-6 space-y-2">
                {menuItems.map((item) => (
                  <SidebarItem
                    key={item.id}
                    item={item}
                    isActive={currentView === item.id}
                    onClick={() => handleItemClick(item.id)}
                  />
                ))}
              </nav>
              
              {/* Bottom section */}
              <div className="flex-shrink-0 border-t border-gray-200 p-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="ml-2 text-xs text-gray-600">Sistema activo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={sidebarVariants}
            className="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 lg:hidden"
          >
            {/* Mobile Logo */}
            <div className="flex items-center justify-between h-16 px-6 bg-primary-600">
              <div className="flex items-center">
                <Activity className="w-8 h-8 text-white" />
                <div className="ml-3">
                  <h1 className="text-lg font-semibold text-white">SentimentRAG</h1>
                  <p className="text-xs text-primary-200">Análisis Inteligente</p>
                </div>
              </div>
              
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-md text-primary-200 hover:text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Mobile Navigation */}
            <div className="flex-1 flex flex-col overflow-y-auto">
              <nav className="flex-1 px-4 py-6 space-y-2">
                {menuItems.map((item) => (
                  <SidebarItem
                    key={item.id}
                    item={item}
                    isActive={currentView === item.id}
                    onClick={() => handleItemClick(item.id)}
                    mobile
                  />
                ))}
              </nav>
              
              {/* Mobile bottom section */}
              <div className="flex-shrink-0 border-t border-gray-200 p-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="ml-2 text-xs text-gray-600">Sistema activo</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// Individual sidebar item component
const SidebarItem = ({ item, isActive, onClick, mobile = false }) => {
  const { id, label, icon: Icon, description } = item
  
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        w-full flex items-center px-4 py-3 text-left rounded-lg transition-all duration-200 group
        ${isActive 
          ? 'bg-primary-50 text-primary-700 border-primary-200' 
          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
        }
      `}
    >
      <Icon 
        className={`
          flex-shrink-0 w-5 h-5 mr-3 transition-colors duration-200
          ${isActive 
            ? 'text-primary-600' 
            : 'text-gray-400 group-hover:text-gray-600'
          }
        `} 
      />
      
      <div className="flex-1 min-w-0">
        <div className={`
          text-sm font-medium transition-colors duration-200
          ${isActive ? 'text-primary-900' : 'text-gray-900'}
        `}>
          {label}
        </div>
        
        {!mobile && (
          <div className={`
            text-xs mt-0.5 transition-colors duration-200
            ${isActive ? 'text-primary-600' : 'text-gray-500'}
          `}>
            {description}
          </div>
        )}
      </div>
      
      {/* Active indicator */}
      {isActive && (
        <motion.div
          layoutId="activeIndicator"
          className="w-1 h-6 bg-primary-600 rounded-full"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
    </motion.button>
  )
}

export default Sidebar