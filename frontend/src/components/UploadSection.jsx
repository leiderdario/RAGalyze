import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Upload,
  File,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Download,
  Eye,
  Trash2,
  Calendar,
  Hash,
  Globe
} from 'lucide-react'

const UploadSection = ({ onFileUpload, onAnalyze, isAnalyzing = false }) => {
  const [dragActive, setDragActive] = useState(false)
  const [files, setFiles] = useState([])
  const [uploadProgress, setUploadProgress] = useState({})
  const [uploadedFiles, setUploadedFiles] = useState([])
  const fileInputRef = useRef(null)

  // Sample uploaded files for demo
  const sampleFiles = [
    {
      id: '1',
      name: 'amazon_reviews_2024.csv',
      size: '2.5 MB',
      uploadDate: '2024-01-15',
      status: 'processed',
      recordCount: 1250,
      languages: ['es', 'en'],
      sentiment: { positive: 65, negative: 20, neutral: 15 }
    },
    {
      id: '2',
      name: 'google_reviews_jan.csv',
      size: '1.8 MB',
      uploadDate: '2024-01-14',
      status: 'processing',
      recordCount: 890,
      languages: ['es'],
      sentiment: null
    },
    {
      id: '3',
      name: 'facebook_comments.csv',
      size: '945 KB',
      uploadDate: '2024-01-13',
      status: 'error',
      recordCount: 456,
      languages: ['en', 'pt'],
      sentiment: null,
      error: 'Error en formato de fecha'
    }
  ]

  const displayFiles = uploadedFiles.length > 0 ? uploadedFiles : sampleFiles

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const droppedFiles = Array.from(e.dataTransfer.files)
    handleFiles(droppedFiles)
  }

  const handleFileInput = (e) => {
    const selectedFiles = Array.from(e.target.files)
    handleFiles(selectedFiles)
  }

  const handleFiles = (newFiles) => {
    // Validate file types
    const validFiles = newFiles.filter(file => {
      const validTypes = ['.csv', '.xlsx', '.json', '.txt']
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase()
      return validTypes.includes(fileExtension)
    })

    if (validFiles.length !== newFiles.length) {
      alert('Solo se permiten archivos CSV, XLSX, JSON y TXT')
    }

    // Add files to state
    const filesWithId = validFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: formatFileSize(file.size),
      status: 'pending'
    }))

    setFiles(prev => [...prev, ...filesWithId])

    // Simulate upload process
    filesWithId.forEach(fileObj => {
      simulateUpload(fileObj)
    })
  }

  const simulateUpload = (fileObj) => {
    // Simulate progress
    let progress = 0
    const interval = setInterval(() => {
      progress += Math.random() * 30
      if (progress >= 100) {
        progress = 100
        clearInterval(interval)
        
        // Move to uploaded files
        setTimeout(() => {
          setUploadedFiles(prev => [...prev, {
            id: fileObj.id,
            name: fileObj.name,
            size: fileObj.size,
            uploadDate: new Date().toISOString().split('T')[0],
            status: 'uploaded',
            recordCount: Math.floor(Math.random() * 2000) + 100,
            languages: ['es', 'en', 'pt'].slice(0, Math.floor(Math.random() * 3) + 1)
          }])
          
          setFiles(prev => prev.filter(f => f.id !== fileObj.id))
          setUploadProgress(prev => {
            const newProgress = { ...prev }
            delete newProgress[fileObj.id]
            return newProgress
          })
          
          // Notify parent
          if (onFileUpload) {
            onFileUpload(fileObj)
          }
        }, 500)
      }
      
      setUploadProgress(prev => ({
        ...prev,
        [fileObj.id]: Math.round(progress)
      }))
    }, 200)
  }

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId))
    setUploadProgress(prev => {
      const newProgress = { ...prev }
      delete newProgress[fileId]
      return newProgress
    })
  }

  const deleteUploadedFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId))
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'processed':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'processing':
        return <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'uploaded':
        return <CheckCircle className="w-5 h-5 text-blue-500" />
      default:
        return <File className="w-5 h-5 text-gray-400" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'processed':
        return 'bg-green-100 text-green-800'
      case 'processing':
        return 'bg-blue-100 text-blue-800'
      case 'error':
        return 'bg-red-100 text-red-800'
      case 'uploaded':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Subir Archivos de Reviews
        </h3>
        
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-primary-500 bg-primary-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".csv,.xlsx,.json,.txt"
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          
          <h4 className="text-lg font-medium text-gray-900 mb-2">
            Arrastra archivos aquí o haz clic para seleccionar
          </h4>
          <p className="text-sm text-gray-500 mb-4">
            Soportamos CSV, XLSX, JSON y TXT (máximo 10MB por archivo)
          </p>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            Seleccionar Archivos
          </motion.button>
          
          <div className="mt-4 text-xs text-gray-400">
            <p>Formatos esperados:</p>
            <p>• CSV: columnas 'text', 'rating', 'date', 'product' (opcional)</p>
            <p>• JSON: array de objetos con propiedades similares</p>
          </div>
        </div>

        {/* Upload Progress */}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-6"
            >
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Subiendo archivos ({files.length})
              </h4>
              <div className="space-y-3">
                {files.map(file => (
                  <div key={file.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                    <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {file.name}
                      </p>
                      <div className="flex items-center mt-1">
                        <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
                          <div
                            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress[file.id] || 0}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500">
                          {uploadProgress[file.id] || 0}%
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Uploaded Files */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Archivos Subidos ({displayFiles.length})
            </h3>
            {displayFiles.some(f => f.status === 'uploaded' || f.status === 'processed') && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onAnalyze && onAnalyze(displayFiles.filter(f => f.status === 'uploaded' || f.status === 'processed'))}
                disabled={isAnalyzing}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 inline-block" />
                    Analizando...
                  </>
                ) : (
                  'Analizar Todo'
                )}
              </motion.button>
            )}
          </div>
        </div>

        <div className="p-6">
          {displayFiles.length === 0 ? (
            <div className="text-center py-8">
              <File className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-500 mb-2">
                No hay archivos subidos
              </h4>
              <p className="text-gray-400">
                Sube archivos para comenzar el análisis de sentimientos
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayFiles.map(file => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(file.status)}
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">
                        {file.name}
                      </h4>
                      <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {file.uploadDate}
                        </span>
                        <span>{file.size}</span>
                        {file.recordCount && (
                          <span className="flex items-center">
                            <Hash className="w-3 h-3 mr-1" />
                            {file.recordCount.toLocaleString()} records
                          </span>
                        )}
                        {file.languages && (
                          <span className="flex items-center">
                            <Globe className="w-3 h-3 mr-1" />
                            {file.languages.join(', ').toUpperCase()}
                          </span>
                        )}
                      </div>
                      {file.error && (
                        <p className="text-xs text-red-600 mt-1">{file.error}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Status badge */}
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(file.status)}`}>
                      {file.status === 'processed' && 'Procesado'}
                      {file.status === 'processing' && 'Procesando'}
                      {file.status === 'error' && 'Error'}
                      {file.status === 'uploaded' && 'Subido'}
                    </span>

                    {/* Sentiment indicators */}
                    {file.sentiment && (
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full" title={`${file.sentiment.positive}% positivo`}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full" title={`${file.sentiment.neutral}% neutral`}></div>
                        <div className="w-2 h-2 bg-red-500 rounded-full" title={`${file.sentiment.negative}% negativo`}></div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex items-center space-x-1">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-1 text-gray-400 hover:text-blue-600"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4" />
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-1 text-gray-400 hover:text-green-600"
                        title="Descargar"
                      >
                        <Download className="w-4 h-4" />
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => deleteUploadedFile(file.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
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

export default UploadSection