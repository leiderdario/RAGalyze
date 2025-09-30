# RAGalyze - Sistema de Análisis de Sentimientos Multi-idioma con RAG

Un sistema completo de análisis de sentimientos que utiliza Retrieval Augmented Generation (RAG) para procesar reviews/comentarios de productos en múltiples idiomas, generar insights empresariales y visualizar tendencias.

## 🚀 Características Principales

### Backend (Python + FastAPI)
- **API RESTful completa** con FastAPI y documentación automática
- **Análisis de sentimientos multi-idioma** (Español, Inglés, Portugués)
- **Implementación RAG** con ChromaDB para recuperación semántica
- **Integración de múltiples LLMs** (OpenAI GPT-4, GPT-3.5, Anthropic Claude)
- **Detección automática de idioma** y procesamiento de texto
- **Base de datos vectorial** para búsqueda semántica avanzada
- **Sistema de caché** con TTL para optimización de rendimiento
- **Extracción de aspectos** y análisis de sentimientos por aspecto
- **Generación automática de reportes** ejecutivos

### Frontend (React + Vite)
- **Dashboard interactivo** con visualizaciones en tiempo real
- **Carga de archivos** con soporte para CSV, XLSX, JSON
- **Gráficos dinámicos** con Recharts (líneas, barras, área, pie)
- **Panel de insights** generados por IA con RAG
- **Comparación de LLMs** con métricas detalladas
- **Generador de reportes** con múltiples plantillas
- **Interfaz responsive** con TailwindCSS
- **Animaciones fluidas** con Framer Motion

## 🛠️ Stack Tecnológico

### Backend
- **Python 3.11+**
- **FastAPI** - Framework web moderno y rápido
- **LangChain** - Framework para aplicaciones LLM
- **ChromaDB** - Base de datos vectorial
- **SQLAlchemy** - ORM para Python
- **OpenAI API** - GPT-4, GPT-3.5 Turbo
- **Anthropic API** - Claude 3.5 Sonnet
- **spaCy** - Procesamiento de lenguaje natural
- **Pydantic** - Validación de datos

### Frontend
- **React 18** - Biblioteca de interfaces de usuario
- **Vite** - Herramienta de build moderna
- **TailwindCSS** - Framework CSS utility-first
- **Recharts** - Biblioteca de gráficos para React
- **Framer Motion** - Biblioteca de animaciones
- **React Query** - Gestión de estado del servidor
- **Lucide React** - Iconos SVG

### Base de Datos
- **SQLite** - Base de datos para caché
- **ChromaDB** - Almacén vectorial para embeddings

## 📁 Estructura del Proyecto

```
sentiment-rag-analyzer/
├── backend/
│   ├── app/
│   │   ├── main.py              # Punto de entrada FastAPI
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── schemas.py       # Modelos Pydantic
│   │   │   └── database.py      # Modelos SQLAlchemy
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── llm_service.py   # Servicios LLM
│   │   │   ├── embedding_service.py
│   │   │   ├── rag_service.py   # Implementación RAG
│   │   │   ├── sentiment_service.py
│   │   │   └── report_service.py
│   │   ├── utils/
│   │   │   ├── __init__.py
│   │   │   ├── text_processor.py
│   │   │   └── language_detector.py
│   │   └── vectorstore/
│   │       ├── __init__.py
│   │       └── chroma_store.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── SentimentChart.jsx
│   │   │   ├── UploadSection.jsx
│   │   │   ├── InsightsPanel.jsx
│   │   │   ├── ComparisonTable.jsx
│   │   │   └── ReportGenerator.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── sample_data/
│   └── reviews_sample.csv       # 100 reviews de ejemplo
├── docker-compose.yml
└── README.md
```

## 🚀 Instalación y Configuración

### Prerrequisitos
- Python 3.11+
- Node.js 18+
- npm o yarn

### 1. Clonar el Repositorio
```bash
git clone [repository-url]
cd sentiment-rag-analyzer
```

### 2. Configurar Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Variables de Entorno
Crear archivo `.env` en el directorio `backend/`:

```env
# APIs de LLM
OPENAI_API_KEY=tu_clave_openai
ANTHROPIC_API_KEY=tu_clave_anthropic

# Configuración de base de datos
DATABASE_URL=sqlite:///./sentiment_analysis.db
CHROMA_PERSIST_DIRECTORY=./vectorstore

# Configuración de la aplicación
DEBUG=True
API_HOST=0.0.0.0
API_PORT=8000
```

### 4. Configurar Frontend

```bash
cd frontend
npm install
```

### 5. Ejecutar el Sistema

#### Backend
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend
```bash
cd frontend
npm run dev
```

## 🧪 Uso del Sistema

### 1. Cargar Datos
- Navega a la sección "Subir Archivos"
- Sube archivos CSV, XLSX o JSON con reviews
- Formato esperado: `text`, `rating`, `date`, `product` (opcional)

### 2. Análisis de Sentimientos
- El sistema procesará automáticamente los datos
- Detectará el idioma de cada review
- Extraerá sentimientos y aspectos

### 3. Explorar Insights
- Panel de insights generados por IA
- Consultas RAG para análisis profundo
- Tendencias y patrones automáticos

### 4. Comparar LLMs
- Métricas de rendimiento de diferentes modelos
- Comparación de precisión, velocidad y costo
- Análisis detallado de fortalezas/debilidades

### 5. Generar Reportes
- Reportes ejecutivos automáticos
- Múltiples formatos (PDF, HTML, DOCX)
- Plantillas personalizables

## 📊 Ejemplos de Datos

El proyecto incluye un archivo `sample_data/reviews_sample.csv` con 100 reviews de ejemplo en 3 idiomas:

- **Español**: Reviews de productos tecnológicos
- **Inglés**: Comentarios de diferentes fuentes
- **Portugués**: Reviews de e-commerce

## 🔧 Arquitectura Técnica

### Flujo RAG
1. **Ingesta**: Los documentos se procesan y almacenan en ChromaDB
2. **Embeddings**: Se generan embeddings semánticos
3. **Búsqueda**: Búsqueda de contexto relevante
4. **Generación**: LLMs generan respuestas contextualizadas

### Análisis de Sentimientos
1. **Preprocesamiento**: Limpieza y normalización de texto
2. **Detección de idioma**: Identificación automática
3. **Análisis**: Clasificación de sentimientos (positivo/negativo/neutral)
4. **Extracción de aspectos**: Identificación de temas específicos

## 🚀 Despliegue con Docker

```bash
# Construir y ejecutar con docker-compose
docker-compose up --build

# Acceder a la aplicación
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# Documentación API: http://localhost:8000/docs
```

## 📈 Características Avanzadas

### Integración de LLMs
- **Multi-proveedor**: OpenAI y Anthropic
- **Comparación automática**: Métricas de rendimiento
- **Fallback**: Sistema de respaldo entre modelos

### RAG Inteligente
- **Chunking semántico**: Dividir documentos inteligentemente
- **Reranking**: Ordenar resultados por relevancia
- **Context building**: Construir contexto óptimo

### Análisis Multiidioma
- **Detección automática**: spaCy + langdetect
- **Soporte nativo**: Español, Inglés, Portugués
- **Procesamiento unificado**: Pipeline único para todos los idiomas

## 🛡️ Seguridad y Privacidad

- **Validación de entrada**: Pydantic para todas las APIs
- **Rate limiting**: Protección contra abuso
- **Logs de auditoría**: Seguimiento de todas las operaciones
- **Datos locales**: Opción de procesamiento completamente local

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🆘 Soporte

- **Documentación API**: http://localhost:8000/docs
- **Issues**: [GitHub Issues](github-issues-url)
- **Discusiones**: [GitHub Discussions](github-discussions-url)

## 🔮 Roadmap

- [ ] **Integración con más LLMs** (Gemini, Llama)
- [ ] **Análisis de sentimientos en tiempo real**
- [ ] **API webhooks** para notificaciones
- [ ] **Dashboard de administración**
- [ ] **Integración con bases de datos externas**
- [ ] **Análisis de imágenes** en reviews
- [ ] **Predicción de tendencias** con ML
- [ ] **Exportación a BI tools** (Power BI, Tableau)

---

**Desarrollado con ❤️ para análisis de sentimientos inteligente**