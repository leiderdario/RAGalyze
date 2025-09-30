import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Dashboard from './components/Dashboard'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import { useQuery } from 'react-query'
import { apiClient } from './services/api'
import toast from 'react-hot-toast'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentView, setCurrentView] = useState('dashboard')

  // Health check query
  const { data: healthData, isError: healthError } = useQuery(
    'health',
    () => apiClient.get('/health'),
    {
      refetchInterval: 30000, // Check every 30 seconds
      retry: 3,
      onError: (error) => {
        console.error('Health check failed:', error)
        toast.error('Conexión con el servidor perdida')
      }
    }
  )

  // Page transition variants
  const pageVariants = {
    initial: {
      opacity: 0,
      x: -20
    },
    in: {
      opacity: 1,
      x: 0
    },
    out: {
      opacity: 0,
      x: 20
    }
  }

  const pageTransition = {
    type: 'tween',
    ease: 'anticipate',
    duration: 0.3
  }

  return (
    <Router>
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
          currentView={currentView}
          setCurrentView={setCurrentView}
        />

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <Header 
            onMenuClick={() => setSidebarOpen(!sidebarOpen)}
            healthStatus={healthData?.data?.status || 'unknown'}
            healthError={healthError}
          />

          {/* Page content */}
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
            <div className="container mx-auto px-6 py-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentView}
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <Routes>
                    <Route 
                      path="/" 
                      element={<Dashboard currentView={currentView} />} 
                    />
                    <Route 
                      path="/dashboard" 
                      element={<Dashboard currentView={currentView} />} 
                    />
                    <Route 
                      path="/analysis" 
                      element={<Dashboard currentView="analysis" />} 
                    />
                    <Route 
                      path="/upload" 
                      element={<Dashboard currentView="upload" />} 
                    />
                    <Route 
                      path="/insights" 
                      element={<Dashboard currentView="insights" />} 
                    />
                    <Route 
                      path="/comparison" 
                      element={<Dashboard currentView="comparison" />} 
                    />
                    <Route 
                      path="/reports" 
                      element={<Dashboard currentView="reports" />} 
                    />
                  </Routes>
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </div>
    </Router>
  )
}

export default App