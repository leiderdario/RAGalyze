import axios from 'axios'
import toast from 'react-hot-toast'

// API base URL
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001'

// Create axios instance
export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`, config.data)
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data)
    }
    
    return response
  },
  (error) => {
    // Log error in development
    if (import.meta.env.DEV) {
      console.error(`❌ ${error.config?.method?.toUpperCase()} ${error.config?.url}`, error.response?.data || error.message)
    }
    
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response
      
      switch (status) {
        case 400:
          toast.error(data.detail || 'Solicitud inválida')
          break
        case 401:
          toast.error('No autorizado')
          // Redirect to login if needed
          break
        case 403:
          toast.error('Acceso denegado')
          break
        case 404:
          toast.error('Recurso no encontrado')
          break
        case 429:
          toast.error('Demasiadas solicitudes. Intenta más tarde.')
          break
        case 500:
          toast.error(data.detail || 'Error interno del servidor')
          break
        default:
          toast.error(`Error ${status}: ${data.detail || 'Error desconocido'}`)
      }
    } else if (error.request) {
      // Network error
      toast.error('Error de conexión. Verifica tu internet.')
    } else {
      // Other error
      toast.error('Error inesperado')
    }
    
    return Promise.reject(error)
  }
)

// API service functions
export const api = {
  // Health check
  health: () => apiClient.get('/health'),
  
  // File upload
  uploadFile: (file, autoAnalyze = true) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('auto_analyze', autoAnalyze)
    
    return apiClient.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 120000, // 2 minutes for file upload
    })
  },
  
  // Sentiment analysis
  analyzeSentiments: (data) => apiClient.post('/api/analyze', data),
  
  // RAG queries
  queryInsights: (query) => apiClient.post('/api/query', query),
  
  // Model comparison
  compareModels: (data) => apiClient.post('/api/compare-llms', data),
  
  // Statistics
  getStats: () => apiClient.get('/api/stats'),
  
  // Reports
  generateReport: (data) => apiClient.post('/api/reports', data),
  getReport: (reportId) => apiClient.get(`/api/reports/${reportId}`),
  
  // Trends
  getTrends: (params = {}) => apiClient.get('/api/trends', { params }),
  
  // Product insights
  getProductInsights: (product) => apiClient.get(`/api/insights/${encodeURIComponent(product)}`),
}

// Utility functions
export const formatApiError = (error) => {
  if (error.response?.data?.detail) {
    return error.response.data.detail
  }
  if (error.message) {
    return error.message
  }
  return 'Error desconocido'
}

export const isApiError = (error) => {
  return error.response?.data?.error || error.response?.data?.detail
}

// File validation helpers
export const validateFile = (file) => {
  const maxSize = 10 * 1024 * 1024 // 10MB
  const allowedTypes = ['text/csv', 'application/json', 'text/plain']
  const allowedExtensions = ['.csv', '.json', '.txt']
  
  if (!file) {
    throw new Error('No se ha seleccionado ningún archivo')
  }
  
  if (file.size > maxSize) {
    throw new Error('El archivo es demasiado grande (máximo 10MB)')
  }
  
  // Check file extension
  const fileName = file.name.toLowerCase()
  const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext))
  
  if (!hasValidExtension) {
    throw new Error('Tipo de archivo no válido. Solo se permiten .csv, .json, .txt')
  }
  
  return true
}

// Parse CSV preview
export const parseCSVPreview = async (file, maxRows = 5) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const text = e.target.result
        const lines = text.split('\n').slice(0, maxRows + 1) // +1 for header
        const rows = lines.map(line => line.split(','))
        
        if (rows.length < 2) {
          reject(new Error('El archivo debe contener al menos una fila de datos'))
          return
        }
        
        const headers = rows[0]
        const data = rows.slice(1).filter(row => row.length > 1)
        
        resolve({
          headers,
          data,
          totalLines: text.split('\n').length - 1 // Exclude header
        })
      } catch (error) {
        reject(new Error('Error al parsear el archivo CSV'))
      }
    }
    
    reader.onerror = () => {
      reject(new Error('Error al leer el archivo'))
    }
    
    reader.readAsText(file)
  })
}

// Parse JSON preview
export const parseJSONPreview = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result)
        
        let reviews = []
        if (Array.isArray(json)) {
          reviews = json
        } else if (json.reviews && Array.isArray(json.reviews)) {
          reviews = json.reviews
        } else {
          reject(new Error('Formato JSON inválido. Debe ser un array o un objeto con propiedad "reviews"'))
          return
        }
        
        resolve({
          reviews: reviews.slice(0, 5), // Preview first 5
          total: reviews.length,
          structure: Object.keys(reviews[0] || {})
        })
      } catch (error) {
        reject(new Error('Archivo JSON inválido'))
      }
    }
    
    reader.onerror = () => {
      reject(new Error('Error al leer el archivo'))
    }
    
    reader.readAsText(file)
  })
}

// Data transformation helpers
export const transformReviewData = (rawData, format = 'csv') => {
  if (format === 'csv') {
    return rawData.map((row, index) => ({
      id: row.id || `review_${index}`,
      product: row.product || row.Product || '',
      review_text: row.review_text || row.text || row.comment || '',
      language: row.language || row.lang || '',
      rating: parseInt(row.rating || row.score || 0),
      date: row.date || new Date().toISOString()
    }))
  }
  
  if (format === 'json') {
    return rawData.map(review => ({
      id: review.id || `review_${Date.now()}_${Math.random()}`,
      product: review.product || '',
      review_text: review.review_text || review.text || review.comment || '',
      language: review.language || review.lang || '',
      rating: parseInt(review.rating || review.score || 0),
      date: review.date || new Date().toISOString()
    }))
  }
  
  return rawData
}

// Query parameter helpers
export const buildQueryParams = (params) => {
  const searchParams = new URLSearchParams()
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(item => searchParams.append(key, item))
      } else {
        searchParams.set(key, value)
      }
    }
  })
  
  return searchParams.toString()
}

export default api