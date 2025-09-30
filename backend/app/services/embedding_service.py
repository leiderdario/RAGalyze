"""
Embedding Service for generating and managing text embeddings
Uses OpenAI's text-embedding-3-small model with caching
"""

import time
import numpy as np
from typing import List, Optional, Dict, Any
from openai import OpenAI
import logging

from app.config import settings
from app.models.database import db_manager

logger = logging.getLogger(__name__)


class EmbeddingService:
    """Service for generating and managing text embeddings"""
    
    def __init__(self):
        self.client = None
        self.model_name = settings.embedding_model
        
        if settings.openai_api_key:
            self.client = OpenAI(api_key=settings.openai_api_key)
        else:
            logger.warning("OpenAI API key not found. Embedding service disabled.")
    
    async def generate_embedding(
        self, 
        text: str, 
        use_cache: bool = True
    ) -> List[float]:
        """
        Generate embedding for given text
        
        Args:
            text: Input text to embed
            use_cache: Whether to use cached embeddings
            
        Returns:
            List of floats representing the embedding vector
        """
        if not self.client:
            raise ValueError("OpenAI client not initialized. Check API key.")
        
        # Clean and preprocess text
        text = self._preprocess_text(text)
        
        # Check cache first
        if use_cache:
            cached_embedding = db_manager.get_embedding_from_cache(text, self.model_name)
            if cached_embedding:
                logger.debug(f"Retrieved embedding from cache for text: {text[:50]}...")
                return cached_embedding
        
        try:
            # Generate embedding using OpenAI
            start_time = time.time()
            response = self.client.embeddings.create(
                model=self.model_name,
                input=text
            )
            
            embedding = response.data[0].embedding
            processing_time = time.time() - start_time
            
            logger.debug(f"Generated embedding in {processing_time:.3f}s for text: {text[:50]}...")
            
            # Cache the embedding
            if use_cache:
                db_manager.cache_embedding(text, embedding, self.model_name)
            
            return embedding
            
        except Exception as e:
            logger.error(f"Error generating embedding: {str(e)}")
            raise
    
    async def generate_embeddings_batch(
        self, 
        texts: List[str], 
        batch_size: int = 100,
        use_cache: bool = True
    ) -> List[List[float]]:
        """
        Generate embeddings for multiple texts in batches
        
        Args:
            texts: List of texts to embed
            batch_size: Number of texts to process per batch
            use_cache: Whether to use cached embeddings
            
        Returns:
            List of embedding vectors
        """
        if not self.client:
            raise ValueError("OpenAI client not initialized. Check API key.")
        
        embeddings = []
        
        for i in range(0, len(texts), batch_size):
            batch_texts = texts[i:i + batch_size]
            batch_embeddings = []
            
            # Check cache for each text in batch
            texts_to_embed = []
            cache_indices = []
            
            for j, text in enumerate(batch_texts):
                text = self._preprocess_text(text)
                
                if use_cache:
                    cached_embedding = db_manager.get_embedding_from_cache(text, self.model_name)
                    if cached_embedding:
                        batch_embeddings.append(cached_embedding)
                        cache_indices.append(j)
                        continue
                
                texts_to_embed.append((j, text))
            
            # Generate embeddings for uncached texts
            if texts_to_embed:
                try:
                    texts_only = [text for _, text in texts_to_embed]
                    response = self.client.embeddings.create(
                        model=self.model_name,
                        input=texts_only
                    )
                    
                    # Process results and cache
                    for k, (original_index, text) in enumerate(texts_to_embed):
                        embedding = response.data[k].embedding
                        
                        # Insert embedding at correct position
                        while len(batch_embeddings) <= original_index:
                            batch_embeddings.append(None)
                        batch_embeddings[original_index] = embedding
                        
                        # Cache the embedding
                        if use_cache:
                            db_manager.cache_embedding(text, embedding, self.model_name)
                
                except Exception as e:
                    logger.error(f"Error generating batch embeddings: {str(e)}")
                    raise
            
            embeddings.extend(batch_embeddings)
            logger.debug(f"Processed batch {i//batch_size + 1}/{(len(texts)-1)//batch_size + 1}")
        
        return embeddings
    
    def calculate_similarity(
        self, 
        embedding1: List[float], 
        embedding2: List[float]
    ) -> float:
        """
        Calculate cosine similarity between two embeddings
        
        Args:
            embedding1: First embedding vector
            embedding2: Second embedding vector
            
        Returns:
            Cosine similarity score (-1 to 1)
        """
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)
        
        # Calculate cosine similarity
        dot_product = np.dot(vec1, vec2)
        norm1 = np.linalg.norm(vec1)
        norm2 = np.linalg.norm(vec2)
        
        if norm1 == 0 or norm2 == 0:
            return 0.0
        
        similarity = dot_product / (norm1 * norm2)
        return float(similarity)
    
    def find_most_similar(
        self, 
        query_embedding: List[float], 
        candidate_embeddings: List[List[float]],
        top_k: int = 5
    ) -> List[Dict[str, Any]]:
        """
        Find most similar embeddings to query
        
        Args:
            query_embedding: Query embedding vector
            candidate_embeddings: List of candidate embedding vectors
            top_k: Number of top results to return
            
        Returns:
            List of dictionaries with index and similarity scores
        """
        similarities = []
        
        for i, candidate in enumerate(candidate_embeddings):
            similarity = self.calculate_similarity(query_embedding, candidate)
            similarities.append({
                "index": i,
                "similarity": similarity
            })
        
        # Sort by similarity (descending) and return top_k
        similarities.sort(key=lambda x: x["similarity"], reverse=True)
        return similarities[:top_k]
    
    def _preprocess_text(self, text: str) -> str:
        """
        Preprocess text before embedding generation
        
        Args:
            text: Raw input text
            
        Returns:
            Cleaned and normalized text
        """
        # Basic text cleaning
        text = text.strip()
        text = " ".join(text.split())  # Normalize whitespace
        
        # Truncate if too long (OpenAI has token limits)
        max_chars = 8000  # Approximate limit for embedding models
        if len(text) > max_chars:
            text = text[:max_chars] + "..."
            logger.warning(f"Text truncated to {max_chars} characters")
        
        return text
    
    def get_embedding_stats(self) -> Dict[str, Any]:
        """Get statistics about cached embeddings"""
        stats = db_manager.get_stats()
        return {
            "model_name": self.model_name,
            "cached_embeddings": stats.get("cache_stats", {}).get("embeddings_cached", 0),
            "embedding_dimension": 1536,  # text-embedding-3-small dimension
            "cache_hit_info": "Check database for access patterns"
        }


# Global embedding service instance
embedding_service = EmbeddingService()