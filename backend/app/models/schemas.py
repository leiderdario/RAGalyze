"""
Pydantic models for API request/response schemas
"""

from datetime import datetime
from typing import List, Optional, Dict, Any, Literal
from pydantic import BaseModel, Field, validator


class ReviewInput(BaseModel):
    """Schema for individual review input"""
    id: Optional[str] = None
    product: str = Field(..., description="Product name")
    review_text: str = Field(..., min_length=1, description="Review content")
    language: Optional[str] = Field(None, description="Language code (es, en, pt)")
    date: Optional[datetime] = None
    rating: Optional[int] = Field(None, ge=1, le=5, description="Rating 1-5")
    
    @validator('language')
    def validate_language(cls, v):
        if v and v not in ['es', 'en', 'pt']:
            raise ValueError('Language must be one of: es, en, pt')
        return v


class BulkReviewInput(BaseModel):
    """Schema for bulk review upload"""
    reviews: List[ReviewInput]
    
    @validator('reviews')
    def validate_reviews_not_empty(cls, v):
        if not v:
            raise ValueError('Reviews list cannot be empty')
        return v


class AspectSentiment(BaseModel):
    """Schema for aspect-level sentiment"""
    aspect: str = Field(..., description="Product aspect mentioned")
    sentiment: Literal["positivo", "neutral", "negativo"]
    score: float = Field(..., ge=0.0, le=1.0, description="Confidence score")


class SentimentAnalysisResult(BaseModel):
    """Schema for sentiment analysis result"""
    review_id: str
    overall_sentiment: Literal["positivo", "neutral", "negativo"]
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    aspects: List[AspectSentiment] = []
    emotions: List[str] = []
    themes: List[str] = []
    urgency: Literal["bajo", "medio", "alto"]
    summary: str
    language_detected: str
    processing_time: float
    llm_used: str


class AnalysisRequest(BaseModel):
    """Schema for analysis request"""
    reviews: List[ReviewInput]
    llm_model: Optional[Literal["gpt-4", "gpt-3.5-turbo", "claude-3-sonnet"]] = "gpt-4"
    include_aspects: bool = True
    batch_size: int = Field(default=10, ge=1, le=50)


class QueryRequest(BaseModel):
    """Schema for RAG query request"""
    query: str = Field(..., min_length=1, description="Query text")
    language: Optional[str] = Field(None, description="Response language preference")
    max_results: int = Field(default=5, ge=1, le=20)
    filter_by_product: Optional[str] = None
    filter_by_sentiment: Optional[str] = None
    include_sources: bool = True


class RAGResponse(BaseModel):
    """Schema for RAG query response"""
    answer: str
    sources: List[Dict[str, Any]] = []
    confidence: float = Field(..., ge=0.0, le=1.0)
    processing_time: float
    total_sources_found: int


class ComparisonRequest(BaseModel):
    """Schema for LLM comparison request"""
    reviews: List[ReviewInput]
    models: List[Literal["gpt-4", "gpt-3.5-turbo", "claude-3-sonnet"]] = ["gpt-4", "claude-3-sonnet"]


class LLMComparisonResult(BaseModel):
    """Schema for LLM comparison result"""
    model_name: str
    results: List[SentimentAnalysisResult]
    average_processing_time: float
    total_cost_estimate: float
    accuracy_score: Optional[float] = None


class ComparisonResponse(BaseModel):
    """Schema for comparison response"""
    comparison_id: str
    models_compared: List[str]
    results: List[LLMComparisonResult]
    summary: Dict[str, Any]
    created_at: datetime


class StatsResponse(BaseModel):
    """Schema for statistics response"""
    total_reviews_processed: int
    sentiment_distribution: Dict[str, int]
    language_distribution: Dict[str, int]
    top_products: List[Dict[str, Any]]
    top_positive_aspects: List[Dict[str, Any]]
    top_negative_aspects: List[Dict[str, Any]]
    average_rating: float
    processing_stats: Dict[str, Any]


class ReportRequest(BaseModel):
    """Schema for report generation request"""
    title: str = "Sentiment Analysis Report"
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    products: Optional[List[str]] = None
    languages: Optional[List[str]] = None
    include_charts: bool = True
    format: Literal["json", "markdown", "html"] = "json"


class ReportResponse(BaseModel):
    """Schema for generated report response"""
    report_id: str
    title: str
    content: str
    format: str
    generated_at: datetime
    metadata: Dict[str, Any]


class HealthCheckResponse(BaseModel):
    """Schema for health check response"""
    status: str
    timestamp: datetime
    version: str
    services: Dict[str, str]
    database_connected: bool
    vectorstore_connected: bool


class ErrorResponse(BaseModel):
    """Schema for error responses"""
    error: str
    detail: Optional[str] = None
    timestamp: datetime
    request_id: Optional[str] = None