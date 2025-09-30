"""
RAG (Retrieval Augmented Generation) Service
Combines document retrieval with LLM generation for contextual responses
"""

import time
import logging
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime

from app.services.llm_service import llm_service
from app.vectorstore.chroma_store import vector_store
from app.models.database import db_manager
from app.utils.text_processor import text_processor

logger = logging.getLogger(__name__)


class RAGService:
    """Service for Retrieval Augmented Generation"""
    
    def __init__(self):
        self.default_system_message = """
        Eres un asistente experto en análisis de sentimientos y insights empresariales.
        Tu trabajo es analizar reviews de productos y proporcionar respuestas precisas y útiles.
        
        Instrucciones:
        - Responde basándote únicamente en el contexto proporcionado
        - Sé específico y orientado a decisiones de negocio
        - Si no tienes suficiente información, dilo claramente
        - Proporciona insights accionables cuando sea posible
        - Mantén un tono profesional pero accesible
        """
    
    async def query(
        self,
        query_text: str,
        language: Optional[str] = None,
        max_results: int = 5,
        filters: Optional[Dict[str, Any]] = None,
        model: str = "gpt-4",
        include_sources: bool = True
    ) -> Dict[str, Any]:
        """
        Process a RAG query
        
        Args:
            query_text: The user's question/query
            language: Preferred response language
            max_results: Maximum number of documents to retrieve
            filters: Metadata filters for document search
            model: LLM model to use for response generation
            include_sources: Whether to include source documents in response
            
        Returns:
            Dictionary with answer, sources, and metadata
        """
        start_time = time.time()
        query_id = f"query_{int(time.time())}"
        
        try:
            # Step 1: Retrieve relevant documents
            logger.info(f"Processing RAG query: {query_text[:100]}...")
            
            relevant_docs = await vector_store.search(
                query=query_text,
                n_results=max_results,
                filters=filters
            )
            
            if not relevant_docs:
                return {
                    "query_id": query_id,
                    "answer": "No se encontraron documentos relevantes para responder a tu consulta.",
                    "sources": [],
                    "confidence": 0.0,
                    "processing_time": time.time() - start_time,
                    "total_sources_found": 0
                }
            
            # Step 2: Prepare context from retrieved documents
            context = self._prepare_context(relevant_docs)
            
            # Step 3: Generate response using LLM
            prompt = self._build_rag_prompt(query_text, context, language)
            
            response_text, llm_metadata = await llm_service.generate_response(
                prompt=prompt,
                model=model,
                system_message=self.default_system_message
            )
            
            # Step 4: Calculate confidence based on retrieval quality
            confidence = self._calculate_confidence(relevant_docs, response_text)
            
            # Step 5: Prepare response
            sources = []
            if include_sources:
                sources = self._format_sources(relevant_docs)
            
            processing_time = time.time() - start_time
            
            # Store query history
            query_data = {
                "id": query_id,
                "query_text": query_text,
                "response": response_text,
                "sources_count": len(relevant_docs),
                "confidence": confidence,
                "processing_time": processing_time,
                "language": language or "auto"
            }
            db_manager.store_query_history(query_data)
            
            result = {
                "query_id": query_id,
                "answer": response_text,
                "sources": sources,
                "confidence": confidence,
                "processing_time": processing_time,
                "total_sources_found": len(relevant_docs),
                "model_used": model,
                "llm_metadata": llm_metadata
            }
            
            logger.info(f"RAG query completed in {processing_time:.3f}s with confidence {confidence:.3f}")
            return result
            
        except Exception as e:
            logger.error(f"Error processing RAG query: {str(e)}")
            raise
    
    async def get_insights(
        self,
        topic: str,
        filters: Optional[Dict[str, Any]] = None,
        model: str = "gpt-4"
    ) -> Dict[str, Any]:
        """
        Generate business insights on a specific topic
        
        Args:
            topic: Topic to analyze (e.g., "product quality", "customer satisfaction")
            filters: Metadata filters for document search
            model: LLM model to use
            
        Returns:
            Dictionary with insights and supporting evidence
        """
        # Retrieve relevant documents for the topic
        relevant_docs = await vector_store.search(
            query=topic,
            n_results=20,  # Get more documents for comprehensive analysis
            filters=filters
        )
        
        if not relevant_docs:
            return {
                "topic": topic,
                "insights": "No se encontraron datos suficientes para generar insights sobre este tema.",
                "recommendations": [],
                "evidence": []
            }
        
        # Prepare comprehensive context
        context = self._prepare_context(relevant_docs)
        
        # Build insights prompt
        prompt = f"""
        Analiza los siguientes reviews de productos para generar insights empresariales sobre: {topic}
        
        Contexto de reviews:
        {context}
        
        Por favor proporciona:
        1. Insights clave (3-5 puntos principales)
        2. Recomendaciones accionables (3-5 acciones específicas)
        3. Tendencias identificadas
        4. Áreas de oportunidad
        
        Formato de respuesta en JSON:
        {{
            "insights": ["insight1", "insight2", "insight3"],
            "recommendations": ["rec1", "rec2", "rec3"],
            "trends": ["trend1", "trend2"],
            "opportunities": ["opp1", "opp2"]
        }}
        """
        
        response_text, llm_metadata = await llm_service.generate_response(
            prompt=prompt,
            model=model
        )
        
        try:
            import json
            insights_data = json.loads(response_text)
        except:
            # Fallback if JSON parsing fails
            insights_data = {
                "insights": [response_text],
                "recommendations": [],
                "trends": [],
                "opportunities": []
            }
        
        return {
            "topic": topic,
            "insights_data": insights_data,
            "evidence": self._format_sources(relevant_docs[:5]),
            "model_used": model,
            "llm_metadata": llm_metadata
        }
    
    async def compare_products(
        self,
        product1: str,
        product2: str,
        aspects: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """
        Compare two products based on reviews
        
        Args:
            product1: First product name
            product2: Second product name
            aspects: Specific aspects to compare (optional)
            
        Returns:
            Comparison analysis with strengths and weaknesses
        """
        # Get reviews for both products
        product1_docs = await vector_store.search_by_filters(
            filters={"product": product1},
            limit=50
        )
        
        product2_docs = await vector_store.search_by_filters(
            filters={"product": product2},
            limit=50
        )
        
        if not product1_docs or not product2_docs:
            return {
                "comparison": "No se encontraron suficientes reviews para ambos productos.",
                "product1_strengths": [],
                "product1_weaknesses": [],
                "product2_strengths": [],
                "product2_weaknesses": []
            }
        
        # Prepare contexts
        context1 = self._prepare_context(product1_docs)
        context2 = self._prepare_context(product2_docs)
        
        aspects_text = f" enfocándote en: {', '.join(aspects)}" if aspects else ""
        
        prompt = f"""
        Compara los siguientes dos productos basándote en los reviews de usuarios{aspects_text}:
        
        Producto 1 - {product1}:
        {context1[:2000]}
        
        Producto 2 - {product2}:
        {context2[:2000]}
        
        Proporciona un análisis comparativo en formato JSON:
        {{
            "summary": "resumen de la comparación",
            "product1_strengths": ["fortaleza1", "fortaleza2"],
            "product1_weaknesses": ["debilidad1", "debilidad2"],
            "product2_strengths": ["fortaleza1", "fortaleza2"],
            "product2_weaknesses": ["debilidad1", "debilidad2"],
            "recommendation": "recomendación final"
        }}
        """
        
        response_text, llm_metadata = await llm_service.generate_response(prompt=prompt)
        
        try:
            import json
            comparison_data = json.loads(response_text)
        except:
            comparison_data = {
                "summary": response_text,
                "product1_strengths": [],
                "product1_weaknesses": [],
                "product2_strengths": [],
                "product2_weaknesses": [],
                "recommendation": "Error procesando comparación"
            }
        
        return {
            "product1": product1,
            "product2": product2,
            "comparison_data": comparison_data,
            "product1_reviews_count": len(product1_docs),
            "product2_reviews_count": len(product2_docs),
            "llm_metadata": llm_metadata
        }
    
    def _prepare_context(self, documents: List[Dict[str, Any]]) -> str:
        """Prepare context from retrieved documents"""
        context_parts = []
        
        for i, doc in enumerate(documents):
            metadata = doc.get('metadata', {})
            text = doc.get('document', '')
            
            # Format document with metadata
            doc_context = f"""
            Documento {i+1}:
            Producto: {metadata.get('product', 'N/A')}
            Idioma: {metadata.get('language', 'N/A')}
            Sentimiento: {metadata.get('sentiment', 'N/A')}
            Rating: {metadata.get('rating', 'N/A')}
            Contenido: {text}
            ---
            """
            context_parts.append(doc_context)
        
        return "\n".join(context_parts)
    
    def _build_rag_prompt(
        self, 
        query: str, 
        context: str, 
        language: Optional[str] = None
    ) -> str:
        """Build the RAG prompt for LLM"""
        lang_instruction = ""
        if language:
            lang_map = {"es": "español", "en": "inglés", "pt": "portugués"}
            lang_name = lang_map.get(language, language)
            lang_instruction = f"Responde en {lang_name}."
        
        prompt = f"""
        Basándote en el siguiente contexto de reviews de productos, responde a la pregunta del usuario.
        {lang_instruction}
        
        Contexto:
        {context}
        
        Pregunta: {query}
        
        Instrucciones:
        - Responde basándote únicamente en la información del contexto
        - Sé específico y cita ejemplos cuando sea relevante
        - Si la información no es suficiente, indícalo claramente
        - Proporciona insights útiles para toma de decisiones empresariales
        
        Respuesta:
        """
        
        return prompt
    
    def _calculate_confidence(
        self, 
        documents: List[Dict[str, Any]], 
        response: str
    ) -> float:
        """Calculate confidence score for the response"""
        if not documents:
            return 0.0
        
        # Base confidence on average similarity of top documents
        similarities = []
        for doc in documents:
            similarity = doc.get('similarity', 0.0)
            if similarity is not None:
                similarities.append(similarity)
        
        if not similarities:
            return 0.5  # Default moderate confidence
        
        # Weight by number of documents and average similarity
        avg_similarity = sum(similarities) / len(similarities)
        doc_count_factor = min(len(documents) / 5.0, 1.0)  # Max factor at 5+ docs
        
        confidence = avg_similarity * doc_count_factor
        return min(max(confidence, 0.0), 1.0)  # Clamp between 0 and 1
    
    def _format_sources(self, documents: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Format source documents for response"""
        sources = []
        
        for doc in documents:
            metadata = doc.get('metadata', {})
            source = {
                "id": doc.get('id', ''),
                "product": metadata.get('product', ''),
                "snippet": doc.get('document', '')[:200] + "...",
                "sentiment": metadata.get('sentiment', ''),
                "language": metadata.get('language', ''),
                "similarity": doc.get('similarity', 0.0),
                "rating": metadata.get('rating', 0)
            }
            sources.append(source)
        
        return sources


# Global RAG service instance
rag_service = RAGService()