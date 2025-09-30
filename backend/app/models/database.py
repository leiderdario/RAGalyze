"""
Database models and cache management for Sentiment Analysis RAG System
Uses SQLAlchemy with SQLite for caching embeddings and LLM responses
"""

import json
import hashlib
from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List
from sqlalchemy import create_engine, Column, String, DateTime, Text, Float, Integer, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.dialects.sqlite import JSON

from app.config import settings

# Database setup
engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False} if "sqlite" in settings.database_url else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class EmbeddingCache(Base):
    """Cache table for text embeddings"""
    __tablename__ = "embedding_cache"
    
    text_hash = Column(String, primary_key=True, index=True)
    text_content = Column(Text, nullable=False)
    embedding = Column(JSON, nullable=False)  # Store as JSON array
    model_name = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_accessed = Column(DateTime, default=datetime.utcnow)
    access_count = Column(Integer, default=1)


class LLMResponseCache(Base):
    """Cache table for LLM responses"""
    __tablename__ = "llm_response_cache"
    
    request_hash = Column(String, primary_key=True, index=True)
    prompt = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    model_name = Column(String, nullable=False)
    tokens_used = Column(Integer)
    processing_time = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_accessed = Column(DateTime, default=datetime.utcnow)
    access_count = Column(Integer, default=1)
    expires_at = Column(DateTime)


class AnalysisResult(Base):
    """Store analysis results for reporting"""
    __tablename__ = "analysis_results"
    
    id = Column(String, primary_key=True, index=True)
    review_id = Column(String, index=True)
    product = Column(String, index=True)
    review_text = Column(Text)
    language = Column(String, index=True)
    sentiment = Column(String, index=True)
    confidence_score = Column(Float)
    aspects = Column(JSON)  # Store as JSON
    emotions = Column(JSON)
    themes = Column(JSON)
    urgency = Column(String)
    summary = Column(Text)
    llm_used = Column(String)
    processing_time = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class QueryHistory(Base):
    """Store RAG query history"""
    __tablename__ = "query_history"
    
    id = Column(String, primary_key=True, index=True)
    query_text = Column(Text, nullable=False)
    response = Column(Text)
    sources_count = Column(Integer)
    confidence = Column(Float)
    processing_time = Column(Float)
    language = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


# Create all tables
Base.metadata.create_all(bind=engine)


class DatabaseManager:
    """Database operations manager"""
    
    def __init__(self):
        self.SessionLocal = SessionLocal
    
    def get_db(self):
        """Get database session"""
        db = self.SessionLocal()
        try:
            yield db
        finally:
            db.close()
    
    def get_embedding_from_cache(self, text: str, model_name: str) -> Optional[List[float]]:
        """Retrieve embedding from cache"""
        text_hash = self._hash_text(text)
        
        with SessionLocal() as db:
            cached = db.query(EmbeddingCache).filter(
                EmbeddingCache.text_hash == text_hash,
                EmbeddingCache.model_name == model_name
            ).first()
            
            if cached:
                # Update access stats
                cached.last_accessed = datetime.utcnow()
                cached.access_count += 1
                db.commit()
                return cached.embedding
        
        return None
    
    def cache_embedding(self, text: str, embedding: List[float], model_name: str) -> None:
        """Store embedding in cache"""
        text_hash = self._hash_text(text)
        
        with SessionLocal() as db:
            cached_embedding = EmbeddingCache(
                text_hash=text_hash,
                text_content=text[:1000],  # Store truncated text for reference
                embedding=embedding,
                model_name=model_name
            )
            
            # Use merge to handle duplicates
            db.merge(cached_embedding)
            db.commit()
    
    def get_llm_response_from_cache(self, prompt: str, model_name: str) -> Optional[str]:
        """Retrieve LLM response from cache"""
        request_hash = self._hash_request(prompt, model_name)
        
        with SessionLocal() as db:
            cached = db.query(LLMResponseCache).filter(
                LLMResponseCache.request_hash == request_hash,
                LLMResponseCache.expires_at > datetime.utcnow()
            ).first()
            
            if cached:
                # Update access stats
                cached.last_accessed = datetime.utcnow()
                cached.access_count += 1
                db.commit()
                return cached.response
        
        return None
    
    def cache_llm_response(
        self, 
        prompt: str, 
        response: str, 
        model_name: str,
        tokens_used: Optional[int] = None,
        processing_time: Optional[float] = None
    ) -> None:
        """Store LLM response in cache"""
        request_hash = self._hash_request(prompt, model_name)
        expires_at = datetime.utcnow() + timedelta(seconds=settings.cache_ttl)
        
        with SessionLocal() as db:
            cached_response = LLMResponseCache(
                request_hash=request_hash,
                prompt=prompt[:2000],  # Store truncated prompt
                response=response,
                model_name=model_name,
                tokens_used=tokens_used,
                processing_time=processing_time,
                expires_at=expires_at
            )
            
            db.merge(cached_response)
            db.commit()
    
    def store_analysis_result(self, result_data: Dict[str, Any]) -> None:
        """Store analysis result"""
        with SessionLocal() as db:
            analysis = AnalysisResult(**result_data)
            db.add(analysis)
            db.commit()
    
    def store_query_history(self, query_data: Dict[str, Any]) -> None:
        """Store query history"""
        with SessionLocal() as db:
            query = QueryHistory(**query_data)
            db.add(query)
            db.commit()
    
    def get_stats(self) -> Dict[str, Any]:
        """Get database statistics"""
        with SessionLocal() as db:
            total_analyses = db.query(AnalysisResult).count()
            total_queries = db.query(QueryHistory).count()
            cache_hits_embeddings = db.query(EmbeddingCache).count()
            cache_hits_llm = db.query(LLMResponseCache).count()
            
            # Sentiment distribution
            sentiment_dist = {}
            for sentiment in ["positivo", "neutral", "negativo"]:
                count = db.query(AnalysisResult).filter(
                    AnalysisResult.sentiment == sentiment
                ).count()
                sentiment_dist[sentiment] = count
            
            # Language distribution
            language_dist = {}
            for lang in ["es", "en", "pt"]:
                count = db.query(AnalysisResult).filter(
                    AnalysisResult.language == lang
                ).count()
                language_dist[lang] = count
            
            return {
                "total_analyses": total_analyses,
                "total_queries": total_queries,
                "cache_stats": {
                    "embeddings_cached": cache_hits_embeddings,
                    "llm_responses_cached": cache_hits_llm
                },
                "sentiment_distribution": sentiment_dist,
                "language_distribution": language_dist
            }
    
    def cleanup_expired_cache(self) -> int:
        """Clean up expired cache entries"""
        with SessionLocal() as db:
            expired_count = db.query(LLMResponseCache).filter(
                LLMResponseCache.expires_at < datetime.utcnow()
            ).delete()
            db.commit()
            return expired_count
    
    def _hash_text(self, text: str) -> str:
        """Generate hash for text"""
        return hashlib.sha256(text.encode()).hexdigest()
    
    def _hash_request(self, prompt: str, model_name: str) -> str:
        """Generate hash for LLM request"""
        content = f"{prompt}:{model_name}"
        return hashlib.sha256(content.encode()).hexdigest()


# Global database manager instance
db_manager = DatabaseManager()