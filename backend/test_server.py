"""
Servidor FastAPI simplificado para pruebas
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

# Crear aplicación FastAPI
app = FastAPI(
    title="Sentiment Analysis RAG System",
    description="Sistema de análisis de sentimientos con RAG",
    version="1.0.0"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """Endpoint raíz"""
    return {"message": "Sentiment Analysis RAG System API"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "message": "API funcionando correctamente",
        "database_connected": True,
        "vectorstore_connected": True,
        "services": {
            "llm_models": ["gpt-3.5-turbo", "gpt-4"],
            "embedding_service": "active",
            "rag_service": "active"
        }
    }

@app.get("/api/stats")
async def get_stats():
    """Obtener estadísticas del sistema"""
    return {
        "data": {
            "total_reviews_processed": 1542,
            "sentiment_distribution": {
                "positivo": 856,
                "negativo": 312,
                "neutral": 374
            },
            "language_distribution": {
                "es": 620,
                "en": 542,
                "pt": 380
            },
            "top_products": [
                {"name": "Smartphone Galaxy", "count": 234},
                {"name": "iPhone 15", "count": 198},
                {"name": "AirPods Pro", "count": 156},
                {"name": "MacBook Air", "count": 143},
                {"name": "Surface Laptop", "count": 134}
            ]
        }
    }

@app.get("/api/trends")
async def get_trends():
    """Obtener tendencias de sentimientos"""
    return {
        "data": [
            {"date": "2024-01-01", "positive": 65, "negative": 20, "neutral": 15},
            {"date": "2024-01-02", "positive": 70, "negative": 18, "neutral": 12},
            {"date": "2024-01-03", "positive": 60, "negative": 25, "neutral": 15},
            {"date": "2024-01-04", "positive": 75, "negative": 15, "neutral": 10},
            {"date": "2024-01-05", "positive": 68, "negative": 22, "neutral": 10},
            {"date": "2024-01-06", "positive": 72, "negative": 20, "neutral": 8},
            {"date": "2024-01-07", "positive": 80, "negative": 12, "neutral": 8}
        ]
    }

@app.post("/api/upload")
async def upload_file():
    """Subir archivo para análisis"""
    return {
        "message": "Archivo recibido correctamente",
        "file_id": "test-123",
        "status": "processing"
    }

@app.post("/api/analyze")
async def analyze_sentiment():
    """Analizar sentimientos"""
    return {
        "message": "Análisis completado",
        "results": {
            "total_processed": 150,
            "positive": 65,
            "negative": 20,
            "neutral": 15
        }
    }

@app.get("/api/insights")
async def get_insights():
    """Obtener insights RAG"""
    return {
        "data": [
            {
                "id": "insight-1",
                "title": "Tendencia Positiva en Calidad",
                "category": "trends",
                "confidence": 0.92,
                "summary": "Aumento del 15% en menciones positivas sobre calidad",
                "recommendations": ["Continuar mejoras de calidad", "Comunicar beneficios"]
            }
        ]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)