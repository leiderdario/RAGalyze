"""
Sentiment Analysis Service
Advanced sentiment analysis with aspect extraction, emotion detection, and LLM comparison
"""

import json
import time
import logging
import asyncio
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime

from app.services.llm_service import llm_service
from app.utils.language_detector import language_detector
from app.utils.text_processor import text_processor
from app.models.database import db_manager

logger = logging.getLogger(__name__)


class SentimentAnalysisService:
    """Service for comprehensive sentiment analysis"""
    
    def __init__(self):
        self.sentiment_prompt_template = """
        Analiza el siguiente review de producto y proporciona un análisis completo de sentimientos.
        
        Review: "{review_text}"
        Idioma detectado: {language}
        
        Por favor analiza y responde ÚNICAMENTE en formato JSON válido con esta estructura exacta:
        {{
            "overall_sentiment": "positivo|neutral|negativo",
            "confidence_score": 0.0-1.0,
            "aspects": [
                {{"aspect": "nombre del aspecto", "sentiment": "positivo|neutral|negativo", "score": 0.0-1.0}}
            ],
            "emotions": ["emoción1", "emoción2"],
            "themes": ["tema1", "tema2"],
            "urgency": "bajo|medio|alto",
            "summary": "resumen breve del análisis"
        }}
        
        Instrucciones específicas:
        - overall_sentiment: positivo, neutral, o negativo
        - confidence_score: número entre 0.0 y 1.0
        - aspects: aspectos específicos del producto mencionados
        - emotions: emociones detectadas (alegría, frustración, decepción, etc.)
        - themes: temas principales del review
        - urgency: nivel de urgencia si hay problemas (bajo/medio/alto)
        - summary: resumen de 1-2 oraciones
        
        Responde SOLO con el JSON, sin texto adicional:
        """
    
    async def analyze_sentiment(
        self,
        review_text: str,
        review_id: Optional[str] = None,
        product: Optional[str] = None,
        language: Optional[str] = None,
        model: str = "gpt-4",
        include_aspects: bool = True
    ) -> Dict[str, Any]:
        """
        Analyze sentiment of a single review
        
        Args:
            review_text: The review text to analyze
            review_id: Optional review identifier
            product: Product name
            language: Language code (auto-detected if not provided)
            model: LLM model to use
            include_aspects: Whether to include aspect analysis
            
        Returns:
            Comprehensive sentiment analysis result
        """
        start_time = time.time()
        
        # Clean and preprocess text
        cleaned_text = text_processor.clean_text(review_text)
        
        # Detect language if not provided
        if not language:
            language = language_detector.detect_language(cleaned_text)
        
        # Build prompt
        prompt = self.sentiment_prompt_template.format(
            review_text=cleaned_text,
            language=language
        )
        
        try:
            # Generate analysis with LLM
            response_text, llm_metadata = await llm_service.generate_response(
                prompt=prompt,
                model=model
            )
            
            # Parse JSON response
            try:
                analysis_result = json.loads(response_text.strip())
            except json.JSONDecodeError as e:
                logger.warning(f"Failed to parse JSON response: {e}")
                # Fallback analysis
                analysis_result = self._create_fallback_analysis(cleaned_text, language)
            
            # Validate and format result
            formatted_result = self._format_analysis_result(
                analysis_result, 
                review_id, 
                cleaned_text,
                product,
                language,
                model,
                time.time() - start_time,
                llm_metadata
            )
            
            # Store result in database
            if review_id:
                db_result = {
                    "id": f"{review_id}_{model}_{int(time.time())}",
                    "review_id": review_id,
                    "product": product or "unknown",
                    "review_text": cleaned_text,
                    "language": language,
                    "sentiment": formatted_result["overall_sentiment"],
                    "confidence_score": formatted_result["confidence_score"],
                    "aspects": formatted_result["aspects"],
                    "emotions": formatted_result["emotions"],
                    "themes": formatted_result["themes"],
                    "urgency": formatted_result["urgency"],
                    "summary": formatted_result["summary"],
                    "llm_used": model,
                    "processing_time": formatted_result["processing_time"]
                }
                db_manager.store_analysis_result(db_result)
            
            return formatted_result
            
        except Exception as e:
            logger.error(f"Error analyzing sentiment: {str(e)}")
            # Return fallback result
            return self._create_error_result(review_id, cleaned_text, language, str(e))
    
    async def analyze_batch(
        self,
        reviews: List[Dict[str, Any]],
        model: str = "gpt-4",
        batch_size: int = 10,
        include_aspects: bool = True
    ) -> List[Dict[str, Any]]:
        """
        Analyze sentiment for multiple reviews in batches
        
        Args:
            reviews: List of review dictionaries
            model: LLM model to use
            batch_size: Number of reviews to process concurrently
            include_aspects: Whether to include aspect analysis
            
        Returns:
            List of sentiment analysis results
        """
        logger.info(f"Starting batch sentiment analysis for {len(reviews)} reviews")
        
        results = []
        
        # Process reviews in batches to avoid rate limits
        for i in range(0, len(reviews), batch_size):
            batch = reviews[i:i + batch_size]
            batch_tasks = []
            
            for review in batch:
                task = self.analyze_sentiment(
                    review_text=review.get('review_text', ''),
                    review_id=review.get('id'),
                    product=review.get('product'),
                    language=review.get('language'),
                    model=model,
                    include_aspects=include_aspects
                )
                batch_tasks.append(task)
            
            # Execute batch concurrently
            batch_results = await asyncio.gather(*batch_tasks, return_exceptions=True)
            
            # Process results and handle exceptions
            for j, result in enumerate(batch_results):
                if isinstance(result, Exception):
                    logger.error(f"Error processing review {i + j}: {str(result)}")
                    # Create error result
                    error_result = self._create_error_result(
                        batch[j].get('id'),
                        batch[j].get('review_text', ''),
                        batch[j].get('language', 'unknown'),
                        str(result)
                    )
                    results.append(error_result)
                else:
                    results.append(result)
            
            logger.info(f"Completed batch {i//batch_size + 1}/{(len(reviews)-1)//batch_size + 1}")
            
            # Small delay between batches to respect rate limits
            if i + batch_size < len(reviews):
                await asyncio.sleep(1)
        
        logger.info(f"Batch analysis completed. Processed {len(results)} reviews")
        return results
    
    async def compare_models(
        self,
        review_text: str,
        models: List[str] = None,
        review_id: Optional[str] = None,
        product: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Compare sentiment analysis across different LLM models
        
        Args:
            review_text: Review text to analyze
            models: List of models to compare
            review_id: Optional review identifier
            product: Product name
            
        Returns:
            Comparison results across models
        """
        if models is None:
            models = ["gpt-4", "gpt-3.5-turbo", "claude-3-sonnet"]
        
        # Filter to available models
        available_models = llm_service.get_available_models()
        models = [m for m in models if m in available_models]
        
        if not models:
            raise ValueError("No available models for comparison")
        
        logger.info(f"Comparing sentiment analysis across models: {models}")
        
        # Analyze with each model
        comparison_tasks = []
        for model in models:
            task = self.analyze_sentiment(
                review_text=review_text,
                review_id=review_id,
                product=product,
                model=model
            )
            comparison_tasks.append((model, task))
        
        # Execute all analyses
        model_results = {}
        total_costs = {}
        
        for model, task in comparison_tasks:
            try:
                result = await task
                model_results[model] = result
                total_costs[model] = result.get('llm_metadata', {}).get('cost_estimate', 0.0)
            except Exception as e:
                logger.error(f"Error with model {model}: {str(e)}")
                model_results[model] = {"error": str(e)}
                total_costs[model] = 0.0
        
        # Generate comparison summary
        comparison_summary = self._generate_comparison_summary(model_results)
        
        return {
            "review_id": review_id,
            "review_text": review_text,
            "models_compared": models,
            "results": model_results,
            "cost_comparison": total_costs,
            "summary": comparison_summary,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    def _format_analysis_result(
        self,
        analysis: Dict[str, Any],
        review_id: Optional[str],
        review_text: str,
        product: Optional[str],
        language: str,
        model: str,
        processing_time: float,
        llm_metadata: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Format and validate analysis result"""
        
        # Ensure all required fields exist with defaults
        formatted = {
            "review_id": review_id or f"review_{int(time.time())}",
            "overall_sentiment": analysis.get("overall_sentiment", "neutral"),
            "confidence_score": min(max(analysis.get("confidence_score", 0.5), 0.0), 1.0),
            "aspects": analysis.get("aspects", []),
            "emotions": analysis.get("emotions", []),
            "themes": analysis.get("themes", []),
            "urgency": analysis.get("urgency", "bajo"),
            "summary": analysis.get("summary", "Análisis de sentimiento completado"),
            "language_detected": language,
            "processing_time": processing_time,
            "llm_used": model,
            "llm_metadata": llm_metadata,
            "product": product,
            "review_text_length": len(review_text),
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Validate sentiment values
        valid_sentiments = ["positivo", "neutral", "negativo"]
        if formatted["overall_sentiment"] not in valid_sentiments:
            formatted["overall_sentiment"] = "neutral"
        
        # Validate urgency values
        valid_urgency = ["bajo", "medio", "alto"]
        if formatted["urgency"] not in valid_urgency:
            formatted["urgency"] = "bajo"
        
        return formatted
    
    def _create_fallback_analysis(self, text: str, language: str) -> Dict[str, Any]:
        """Create fallback analysis when JSON parsing fails"""
        # Simple rule-based fallback
        positive_words = ["bueno", "excelente", "perfecto", "recomiendo", "good", "excellent", "perfect", "bom", "ótimo"]
        negative_words = ["malo", "terrible", "horrible", "no recomiendo", "bad", "terrible", "awful", "ruim", "terrível"]
        
        text_lower = text.lower()
        positive_count = sum(1 for word in positive_words if word in text_lower)
        negative_count = sum(1 for word in negative_words if word in text_lower)
        
        if positive_count > negative_count:
            sentiment = "positivo"
            confidence = min(0.6 + (positive_count * 0.1), 0.9)
        elif negative_count > positive_count:
            sentiment = "negativo"
            confidence = min(0.6 + (negative_count * 0.1), 0.9)
        else:
            sentiment = "neutral"
            confidence = 0.5
        
        return {
            "overall_sentiment": sentiment,
            "confidence_score": confidence,
            "aspects": [],
            "emotions": [],
            "themes": ["review"],
            "urgency": "bajo",
            "summary": f"Análisis automático básico: sentimiento {sentiment}"
        }
    
    def _create_error_result(
        self, 
        review_id: Optional[str], 
        text: str, 
        language: str, 
        error: str
    ) -> Dict[str, Any]:
        """Create error result when analysis fails"""
        return {
            "review_id": review_id or "error",
            "overall_sentiment": "neutral",
            "confidence_score": 0.0,
            "aspects": [],
            "emotions": [],
            "themes": [],
            "urgency": "bajo",
            "summary": f"Error en análisis: {error}",
            "language_detected": language,
            "processing_time": 0.0,
            "llm_used": "error",
            "error": error,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    def _generate_comparison_summary(self, model_results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate summary comparison between models"""
        summary = {
            "agreement": "high",
            "sentiment_consensus": None,
            "confidence_variance": 0.0,
            "processing_time_comparison": {},
            "cost_efficiency": {},
            "unique_insights": {}
        }
        
        # Extract sentiments and confidences
        sentiments = []
        confidences = []
        processing_times = {}
        
        for model, result in model_results.items():
            if "error" not in result:
                sentiments.append(result.get("overall_sentiment"))
                confidences.append(result.get("confidence_score", 0.0))
                processing_times[model] = result.get("processing_time", 0.0)
        
        if sentiments:
            # Check sentiment agreement
            unique_sentiments = set(sentiments)
            if len(unique_sentiments) == 1:
                summary["agreement"] = "high"
                summary["sentiment_consensus"] = list(unique_sentiments)[0]
            elif len(unique_sentiments) == 2:
                summary["agreement"] = "medium"
            else:
                summary["agreement"] = "low"
            
            # Calculate confidence variance
            if len(confidences) > 1:
                import statistics
                summary["confidence_variance"] = statistics.variance(confidences)
            
            # Processing time comparison
            summary["processing_time_comparison"] = processing_times
        
        return summary


# Global sentiment analysis service instance
sentiment_service = SentimentAnalysisService()