import React, { useState, useEffect } from 'react'
import { QueryClient, QueryClientProvider } from 'react-query'
import { ReactQueryDevtools } from 'react-query/devtools'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'

// Components
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard_New'

// API
import { api } from './services/api'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
})

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeView, setActiveView] = useState('overview')
  const [healthStatus, setHealthStatus] = useState('checking')
  const [healthError, setHealthError] = useState(null)

  // Check system health on app load
  useEffect(() => {
    checkHealth()
    const healthInterval = setInterval(checkHealth, 30000) // Check every 30 seconds
    
    return () => clearInterval(healthInterval)
  }, [])

  const checkHealth = async () => {
    try {
      const response = await api.health()
      if (response.data.status === 'healthy') {
        setHealthStatus('healthy')
        setHealthError(null)
      } else {
        setHealthStatus('degraded')
        setHealthError(null)
      }
    } catch (error) {
      setHealthStatus('unhealthy')
      setHealthError(error.message)
    }
  }

  const handleMenuClick = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const handleNavigate = (view) => {
    setActiveView(view)
    setSidebarOpen(false) // Close sidebar on mobile after navigation
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              theme: {
                primary: 'green',
                secondary: 'black',
              },
            },
            error: {
              duration: 5000,
            },
          }}
        />

        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onNavigate={handleNavigate}
          activeView={activeView}
        />

        {/* Main Content */}
        <div className={`transition-all duration-300 ${
          sidebarOpen ? 'lg:ml-64' : 'lg:ml-64'
        }`}>
          {/* Header */}
          <Header 
            onMenuClick={handleMenuClick}
            healthStatus={healthStatus}
            healthError={healthError}
          />

          {/* Main Content Area */}
          <main className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Dashboard activeView={activeView} />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </div>

      {/* React Query Dev Tools */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}

export default App