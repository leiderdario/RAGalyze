"""
FastAPI Main Application
Multi-Language Sentiment Analysis System with RAG
"""

import os
import sys
import logging
import asyncio
from datetime import datetime
from typing import List, Dict, Any, Optional
import uvicorn

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager

# Import local modules
from app.config import settings
from app.models.schemas import (
    ReviewInput, BulkReviewInput, AnalysisRequest, SentimentAnalysisResult,
    QueryRequest, RAGResponse, ComparisonRequest, ComparisonResponse,
    StatsResponse, ReportRequest, ReportResponse, HealthCheckResponse,
    ErrorResponse
)
from app.services.sentiment_service import sentiment_service
from app.services.rag_service import rag_service
from app.services.llm_service import llm_service
from app.services.report_service import report_service
from app.vectorstore.chroma_store import vector_store
from app.models.database import db_manager
from app.utils.text_processor import text_processor
from app.utils.language_detector import language_detector

# Configure logging
logging.basicConfig(
    level=logging.INFO if not settings.debug else logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    logger.info("Starting Sentiment Analysis RAG System...")
    
    # Initialize services
    try:
        # Check LLM service availability
        available_models = llm_service.get_available_models()
        logger.info(f"Available LLM models: {available_models}")
        
        # Check vector store
        stats = vector_store.get_collection_stats()
        logger.info(f"Vector store initialized with {stats.get('total_documents', 0)} documents")
        
        # Clean up expired cache
        expired_count = db_manager.cleanup_expired_cache()
        if expired_count > 0:
            logger.info(f"Cleaned up {expired_count} expired cache entries")
        
        logger.info("All services initialized successfully")
        
    except Exception as e:
        logger.error(f"Error during startup: {str(e)}")
        raise
    
    yield
    
    # Shutdown
    logger.info("Shutting down Sentiment Analysis RAG System...")


# Create FastAPI application
app = FastAPI(
    title="Sentiment Analysis RAG System",
    description="Multi-language sentiment analysis with Retrieval Augmented Generation",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check endpoint
@app.get("/health", response_model=HealthCheckResponse)
async def health_check():
    """Health check endpoint"""
    try:
        # Check database connection
        db_stats = db_manager.get_stats()
        db_connected = True
    except Exception:
        db_connected = False
    
    # Check vector store
    try:
        vector_stats = vector_store.get_collection_stats()
        vectorstore_connected = vector_stats.get('total_documents', 0) >= 0
    except Exception:
        vectorstore_connected = False
    
    # Check LLM services
    available_models = llm_service.get_available_models()
    services_status = {
        "llm_models": available_models,
        "database": "connected" if db_connected else "disconnected",
        "vector_store": "connected" if vectorstore_connected else "disconnected"
    }
    
    status = "healthy" if db_connected and vectorstore_connected else "degraded"
    
    return HealthCheckResponse(
        status=status,
        timestamp=datetime.utcnow(),
        version="1.0.0",
        services=services_status,
        database_connected=db_connected,
        vectorstore_connected=vectorstore_connected
    )


# File upload endpoint
@app.post("/api/upload")
async def upload_reviews(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    auto_analyze: bool = True
):
    """Upload CSV/JSON file with reviews"""
    try:
        # Validate file type
        if not file.filename.endswith(('.csv', '.json')):
            raise HTTPException(
                status_code=400,
                detail="File must be CSV or JSON format"
            )
        
        # Read file content
        content = await file.read()
        
        # Parse content based on file type
        if file.filename.endswith('.csv'):
            reviews = await _parse_csv_content(content)
        else:
            reviews = await _parse_json_content(content)
        
        if not reviews:
            raise HTTPException(
                status_code=400,
                detail="No valid reviews found in file"
            )
        
        # Add reviews to vector store in background
        if auto_analyze:
            background_tasks.add_task(_process_uploaded_reviews, reviews)
        
        return {
            "message": f"Successfully uploaded {len(reviews)} reviews",
            "filename": file.filename,
            "reviews_count": len(reviews),
            "auto_analyze": auto_analyze,
            "sample_review": reviews[0] if reviews else None
        }
        
    except Exception as e:
        logger.error(f"Error uploading file: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Sentiment analysis endpoint
@app.post("/api/analyze", response_model=List[SentimentAnalysisResult])
async def analyze_sentiments(request: AnalysisRequest):
    """Analyze sentiments for multiple reviews"""
    try:
        logger.info(f"Analyzing {len(request.reviews)} reviews with model {request.llm_model}")
        
        # Convert reviews to list of dicts
        review_dicts = [review.dict() for review in request.reviews]
        
        # Perform batch analysis
        results = await sentiment_service.analyze_batch(
            reviews=review_dicts,
            model=request.llm_model,
            batch_size=request.batch_size,
            include_aspects=request.include_aspects
        )
        
        return results
        
    except Exception as e:
        logger.error(f"Error analyzing sentiments: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# RAG query endpoint
@app.post("/api/query", response_model=RAGResponse)
async def query_insights(request: QueryRequest):
    """Query insights using RAG"""
    try:
        # Prepare filters
        filters = {}
        if request.filter_by_product:
            filters["product"] = request.filter_by_product
        if request.filter_by_sentiment:
            filters["sentiment"] = request.filter_by_sentiment
        
        # Perform RAG query
        result = await rag_service.query(
            query_text=request.query,
            language=request.language,
            max_results=request.max_results,
            filters=filters,
            include_sources=request.include_sources
        )
        
        return RAGResponse(**result)
        
    except Exception as e:
        logger.error(f"Error processing RAG query: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Model comparison endpoint
@app.post("/api/compare-llms", response_model=ComparisonResponse)
async def compare_llm_models(request: ComparisonRequest):
    """Compare sentiment analysis across different LLM models"""
    try:
        logger.info(f"Comparing models {request.models} for {len(request.reviews)} reviews")
        
        comparison_results = []
        
        # Analyze with each model
        for model in request.models:
            review_dicts = [review.dict() for review in request.reviews]
            
            model_results = await sentiment_service.analyze_batch(
                reviews=review_dicts,
                model=model,
                batch_size=5  # Smaller batch for comparison
            )
            
            # Calculate model statistics
            processing_times = [r.get("processing_time", 0) for r in model_results]
            costs = [r.get("llm_metadata", {}).get("cost_estimate", 0) for r in model_results]
            
            comparison_results.append({
                "model_name": model,
                "results": model_results,
                "average_processing_time": sum(processing_times) / len(processing_times) if processing_times else 0,
                "total_cost_estimate": sum(costs)
            })
        
        # Generate comparison summary
        summary = _generate_comparison_summary(comparison_results)
        
        return ComparisonResponse(
            comparison_id=f"comp_{int(datetime.utcnow().timestamp())}",
            models_compared=request.models,
            results=comparison_results,
            summary=summary,
            created_at=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error comparing models: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Statistics endpoint
@app.get("/api/stats", response_model=StatsResponse)
async def get_statistics():
    """Get system statistics"""
    try:
        # Get database statistics
        db_stats = db_manager.get_stats()
        
        # Get vector store statistics
        vector_stats = vector_store.get_collection_stats()
        
        # Calculate additional metrics
        sentiment_dist = db_stats.get("sentiment_distribution", {})
        total_reviews = sum(sentiment_dist.values())
        
        # Top products from vector store
        top_products = [
            {"name": product, "count": count}
            for product, count in vector_stats.get("top_products", {}).items()
        ][:10]
        
        # Calculate average rating (would need to be implemented in database)
        average_rating = 0.0  # Placeholder
        
        return StatsResponse(
            total_reviews_processed=total_reviews,
            sentiment_distribution=sentiment_dist,
            language_distribution=db_stats.get("language_distribution", {}),
            top_products=top_products,
            top_positive_aspects=[],  # Would be extracted from analysis
            top_negative_aspects=[],  # Would be extracted from analysis
            average_rating=average_rating,
            processing_stats={
                "cache_stats": db_stats.get("cache_stats", {}),
                "vector_store_docs": vector_stats.get("total_documents", 0)
            }
        )
        
    except Exception as e:
        logger.error(f"Error getting statistics: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Report generation endpoint
@app.post("/api/reports", response_model=ReportResponse)
async def generate_report(request: ReportRequest):
    """Generate executive report"""
    try:
        logger.info(f"Generating report: {request.title}")
        
        report = await report_service.generate_executive_report(
            title=request.title,
            date_from=request.date_from,
            date_to=request.date_to,
            products=request.products,
            languages=request.languages,
            format_type=request.format
        )
        
        return ReportResponse(**report)
        
    except Exception as e:
        logger.error(f"Error generating report: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Get specific report
@app.get("/api/reports/{report_id}")
async def get_report(report_id: str):
    """Get a specific report by ID"""
    # This would typically fetch from database
    # For now, return not implemented
    raise HTTPException(status_code=501, detail="Report retrieval not implemented")


# Trends endpoint
@app.get("/api/trends")
async def get_trends(
    days: int = 30,
    products: Optional[List[str]] = None
):
    """Get sentiment trends over time"""
    try:
        trend_report = await report_service.generate_trend_analysis(
            period_days=days,
            products=products
        )
        
        return trend_report
        
    except Exception as e:
        logger.error(f"Error getting trends: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Product insights endpoint
@app.get("/api/insights/{product}")
async def get_product_insights(product: str):
    """Get insights for a specific product"""
    try:
        insights = await rag_service.get_insights(
            topic=f"product analysis for {product}",
            filters={"product": product}
        )
        
        return insights
        
    except Exception as e:
        logger.error(f"Error getting product insights: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Utility functions
async def _parse_csv_content(content: bytes) -> List[Dict[str, Any]]:
    """Parse CSV content to reviews list"""
    import csv
    import io
    
    # Decode content
    text_content = content.decode('utf-8')
    csv_reader = csv.DictReader(io.StringIO(text_content))
    
    reviews = []
    for row in csv_reader:
        review = {
            "id": row.get("id", ""),
            "product": row.get("product", ""),
            "review_text": row.get("review_text", ""),
            "language": row.get("language", ""),
            "rating": int(row.get("rating", 0)) if row.get("rating") else None,
            "date": row.get("date", "")
        }
        
        if review["review_text"]:  # Only include reviews with text
            reviews.append(review)
    
    return reviews


async def _parse_json_content(content: bytes) -> List[Dict[str, Any]]:
    """Parse JSON content to reviews list"""
    import json
    
    data = json.loads(content.decode('utf-8'))
    
    if isinstance(data, list):
        return data
    elif isinstance(data, dict) and "reviews" in data:
        return data["reviews"]
    else:
        raise ValueError("Invalid JSON format. Expected list of reviews or object with 'reviews' key")


async def _process_uploaded_reviews(reviews: List[Dict[str, Any]]):
    """Background task to process uploaded reviews"""
    try:
        logger.info(f"Processing {len(reviews)} uploaded reviews in background")
        
        # Prepare documents for vector store
        documents = []
        for review in reviews:
            doc = {
                "id": review.get("id", f"review_{len(documents)}"),
                "text": review.get("review_text", ""),
                "product": review.get("product", ""),
                "language": review.get("language") or language_detector.detect_language(review.get("review_text", "")),
                "rating": review.get("rating", 0),
                "date": review.get("date", datetime.utcnow().isoformat())
            }
            documents.append(doc)
        
        # Add to vector store
        doc_ids = await vector_store.add_documents(documents)
        logger.info(f"Added {len(doc_ids)} documents to vector store")
        
        # Optionally perform sentiment analysis
        analysis_results = await sentiment_service.analyze_batch(
            reviews=reviews,
            model="gpt-3.5-turbo",  # Use faster model for batch processing
            batch_size=10
        )
        
        logger.info(f"Completed sentiment analysis for {len(analysis_results)} reviews")
        
    except Exception as e:
        logger.error(f"Error processing uploaded reviews: {str(e)}")


def _generate_comparison_summary(comparison_results: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Generate summary for model comparison"""
    summary = {
        "fastest_model": "",
        "most_cost_effective": "",
        "highest_confidence": "",
        "performance_metrics": {}
    }
    
    if comparison_results:
        # Find fastest model
        fastest = min(comparison_results, key=lambda x: x["average_processing_time"])
        summary["fastest_model"] = fastest["model_name"]
        
        # Find most cost effective
        cheapest = min(comparison_results, key=lambda x: x["total_cost_estimate"])
        summary["most_cost_effective"] = cheapest["model_name"]
        
        # Performance metrics
        for result in comparison_results:
            summary["performance_metrics"][result["model_name"]] = {
                "avg_processing_time": result["average_processing_time"],
                "total_cost": result["total_cost_estimate"],
                "results_count": len(result["results"])
            }
    
    return summary


# Error handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Handle HTTP exceptions"""
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error=exc.detail,
            timestamp=datetime.utcnow()
        ).dict()
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle general exceptions"""
    logger.error(f"Unhandled exception: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content=ErrorResponse(
            error="Internal server error",
            detail=str(exc) if settings.debug else None,
            timestamp=datetime.utcnow()
        ).dict()
    )


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.debug,
        log_level="info"
    )