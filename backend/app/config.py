"""
Configuration module for Sentiment Analysis RAG System
Handles environment variables and application settings
"""

import os
from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # API Keys
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    
    # Database settings
    database_url: str = "sqlite:///./cache.db"
    chroma_persist_dir: str = "./chroma_db"
    
    # LLM settings
    max_tokens: int = 4096
    temperature: float = 0.3
    
    # Supported languages
    supported_languages: List[str] = ["es", "en", "pt"]
    
    # Application settings
    app_name: str = "Sentiment Analysis RAG System"
    debug: bool = False
    
    # CORS settings
    cors_origins: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
    ]
    
    # Rate limiting
    rate_limit_per_minute: int = 60
    
    # Cache TTL (seconds)
    cache_ttl: int = 86400  # 24 hours
    
    # ChromaDB settings
    embedding_model: str = "text-embedding-3-small"
    chunk_size: int = 500
    chunk_overlap: int = 50
    top_k_results: int = 5
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance"""
    return Settings()


# Global settings instance
settings = get_settings()