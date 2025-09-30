"""
Report Generation Service
Creates executive reports and business insights from sentiment analysis data
"""

import json
import time
import logging
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
import statistics

from app.services.llm_service import llm_service
from app.models.database import db_manager
from app.vectorstore.chroma_store import vector_store

logger = logging.getLogger(__name__)


class ReportService:
    """Service for generating business reports and insights"""
    
    def __init__(self):
        self.report_template = """
        Basándote en los siguientes datos de análisis de sentimientos, genera un reporte ejecutivo profesional:

        DATOS DE ANÁLISIS:
        - Total de reviews analizados: {total_reviews}
        - Distribución de sentimientos: {sentiment_distribution}
        - Aspectos positivos principales: {top_positive_aspects}
        - Problemas identificados: {top_negative_aspects}
        - Tendencia temporal: {temporal_trend}
        - Productos analizados: {products_analyzed}
        - Idiomas detectados: {languages}

        DATOS ADICIONALES:
        {additional_context}

        Genera un reporte ejecutivo que incluya:

        1. **RESUMEN EJECUTIVO** (3-4 oraciones)
        2. **HALLAZGOS CLAVE** (4-5 puntos principales con métricas)
        3. **ANÁLISIS DE TENDENCIAS** (patrones identificados)
        4. **RECOMENDACIONES ACCIONABLES** (3-5 acciones específicas con prioridad)
        5. **ÁREAS DE OPORTUNIDAD** (identificar mejoras potenciales)
        6. **ALERTAS Y RIESGOS** (problemas que requieren atención inmediata)

        El reporte debe ser:
        - Profesional y orientado a decisiones de negocio
        - Basado únicamente en los datos proporcionados
        - Específico con métricas cuando sea posible
        - Accionable con recomendaciones claras

        Formato: Markdown bien estructurado
        """
    
    async def generate_executive_report(
        self,
        title: str = "Reporte de Análisis de Sentimientos",
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        products: Optional[List[str]] = None,
        languages: Optional[List[str]] = None,
        format_type: str = "markdown"
    ) -> Dict[str, Any]:
        """
        Generate comprehensive executive report
        
        Args:
            title: Report title
            date_from: Start date for analysis
            date_to: End date for analysis
            products: List of products to include
            languages: List of languages to include
            format_type: Output format (markdown, json, html)
            
        Returns:
            Generated report with metadata
        """
        report_id = f"report_{int(time.time())}"
        start_time = time.time()
        
        logger.info(f"Generating executive report: {title}")
        
        try:
            # Gather data from multiple sources
            analysis_data = await self._collect_analysis_data(
                date_from, date_to, products, languages
            )
            
            # Generate report content using LLM
            report_content = await self._generate_report_content(
                analysis_data, title
            )
            
            # Format according to requested type
            formatted_content = self._format_report(report_content, format_type)
            
            processing_time = time.time() - start_time
            
            # Create report metadata
            report_metadata = {
                "report_id": report_id,
                "title": title,
                "generated_at": datetime.utcnow().isoformat(),
                "processing_time": processing_time,
                "data_period": {
                    "from": date_from.isoformat() if date_from else None,
                    "to": date_to.isoformat() if date_to else None
                },
                "filters": {
                    "products": products,
                    "languages": languages
                },
                "data_summary": {
                    "total_reviews": analysis_data.get("total_reviews", 0),
                    "sentiment_distribution": analysis_data.get("sentiment_distribution", {}),
                    "products_count": len(analysis_data.get("products_analyzed", [])),
                    "languages_count": len(analysis_data.get("languages", []))
                },
                "format": format_type
            }
            
            result = {
                "report_id": report_id,
                "title": title,
                "content": formatted_content,
                "format": format_type,
                "generated_at": datetime.utcnow(),
                "metadata": report_metadata
            }
            
            logger.info(f"Report generated successfully in {processing_time:.2f}s")
            return result
            
        except Exception as e:
            logger.error(f"Error generating report: {str(e)}")
            raise
    
    async def generate_product_comparison_report(
        self,
        products: List[str],
        aspects: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """
        Generate product comparison report
        
        Args:
            products: List of products to compare
            aspects: Specific aspects to focus on
            
        Returns:
            Comparison report
        """
        if len(products) < 2:
            raise ValueError("At least 2 products required for comparison")
        
        logger.info(f"Generating comparison report for products: {products}")
        
        # Collect data for each product
        product_data = {}
        for product in products:
            filters = {"product": product}
            docs = await vector_store.search_by_filters(filters, limit=100)
            
            if docs:
                product_data[product] = await self._analyze_product_data(docs)
            else:
                product_data[product] = {"error": "No data found"}
        
        # Generate comparison analysis
        comparison_prompt = self._build_comparison_prompt(product_data, aspects)
        
        comparison_content, llm_metadata = await llm_service.generate_response(
            prompt=comparison_prompt,
            model="gpt-4"
        )
        
        return {
            "report_type": "product_comparison",
            "products": products,
            "aspects_analyzed": aspects,
            "content": comparison_content,
            "product_data": product_data,
            "generated_at": datetime.utcnow().isoformat(),
            "llm_metadata": llm_metadata
        }
    
    async def generate_trend_analysis(
        self,
        period_days: int = 30,
        products: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """
        Generate trend analysis report
        
        Args:
            period_days: Number of days to analyze
            products: Specific products to analyze
            
        Returns:
            Trend analysis report
        """
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=period_days)
        
        logger.info(f"Generating trend analysis for {period_days} days")
        
        # Get temporal data
        temporal_data = await self._get_temporal_sentiment_data(
            start_date, end_date, products
        )
        
        # Analyze trends
        trend_analysis = self._analyze_trends(temporal_data)
        
        # Generate insights
        trend_prompt = f"""
        Analiza las siguientes tendencias de sentimientos durante los últimos {period_days} días:
        
        Datos temporales:
        {json.dumps(temporal_data, indent=2, default=str)}
        
        Análisis estadístico:
        {json.dumps(trend_analysis, indent=2)}
        
        Proporciona:
        1. Tendencias principales identificadas
        2. Cambios significativos en el sentimiento
        3. Patrones temporales (días/semanas)
        4. Alertas sobre deterioro del sentimiento
        5. Oportunidades de mejora identificadas
        
        Respuesta en formato markdown estructurado.
        """
        
        trend_insights, llm_metadata = await llm_service.generate_response(
            prompt=trend_prompt,
            model="gpt-4"
        )
        
        return {
            "report_type": "trend_analysis",
            "period_days": period_days,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
            "products": products,
            "temporal_data": temporal_data,
            "statistical_analysis": trend_analysis,
            "insights": trend_insights,
            "generated_at": datetime.utcnow().isoformat(),
            "llm_metadata": llm_metadata
        }
    
    async def _collect_analysis_data(
        self,
        date_from: Optional[datetime],
        date_to: Optional[datetime],
        products: Optional[List[str]],
        languages: Optional[List[str]]
    ) -> Dict[str, Any]:
        """Collect and aggregate analysis data"""
        
        # Get database statistics
        db_stats = db_manager.get_stats()
        
        # Get vector store statistics
        vector_stats = vector_store.get_collection_stats()
        
        # Build comprehensive data summary
        analysis_data = {
            "total_reviews": db_stats.get("total_analyses", 0),
            "sentiment_distribution": db_stats.get("sentiment_distribution", {}),
            "language_distribution": db_stats.get("language_distribution", {}),
            "products_analyzed": list(vector_stats.get("top_products", {}).keys()),
            "languages": list(db_stats.get("language_distribution", {}).keys()),
            "vector_store_stats": vector_stats,
            "database_stats": db_stats
        }
        
        # Get top aspects if available
        filters = {}
        if products:
            # This would need to be implemented based on vector store capabilities
            pass
        
        docs = await vector_store.search_by_filters(filters, limit=200)
        if docs:
            aspects_analysis = self._extract_top_aspects(docs)
            analysis_data.update(aspects_analysis)
        
        return analysis_data
    
    async def _generate_report_content(
        self,
        analysis_data: Dict[str, Any],
        title: str
    ) -> str:
        """Generate report content using LLM"""
        
        # Prepare context data
        context_data = {
            "total_reviews": analysis_data.get("total_reviews", 0),
            "sentiment_distribution": analysis_data.get("sentiment_distribution", {}),
            "top_positive_aspects": analysis_data.get("top_positive_aspects", []),
            "top_negative_aspects": analysis_data.get("top_negative_aspects", []),
            "temporal_trend": "Estable",  # This would be calculated from temporal data
            "products_analyzed": analysis_data.get("products_analyzed", []),
            "languages": analysis_data.get("languages", []),
            "additional_context": json.dumps(analysis_data.get("database_stats", {}), indent=2)
        }
        
        # Build prompt
        prompt = self.report_template.format(**context_data)
        
        # Generate with LLM
        report_content, llm_metadata = await llm_service.generate_response(
            prompt=prompt,
            model="gpt-4"
        )
        
        return report_content
    
    def _format_report(self, content: str, format_type: str) -> str:
        """Format report according to requested type"""
        
        if format_type == "markdown":
            return content
        elif format_type == "html":
            return self._markdown_to_html(content)
        elif format_type == "json":
            return self._parse_report_to_json(content)
        else:
            return content
    
    def _extract_top_aspects(self, documents: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Extract top positive and negative aspects from documents"""
        
        positive_aspects = []
        negative_aspects = []
        
        for doc in documents:
            metadata = doc.get("metadata", {})
            sentiment = metadata.get("sentiment", "")
            text = doc.get("document", "")
            
            # Simple aspect extraction (could be enhanced)
            if sentiment == "positivo":
                positive_aspects.extend(self._extract_aspects_from_text(text))
            elif sentiment == "negativo":
                negative_aspects.extend(self._extract_aspects_from_text(text))
        
        # Count and rank aspects
        from collections import Counter
        
        positive_counter = Counter(positive_aspects)
        negative_counter = Counter(negative_aspects)
        
        return {
            "top_positive_aspects": [
                {"aspect": aspect, "count": count} 
                for aspect, count in positive_counter.most_common(5)
            ],
            "top_negative_aspects": [
                {"aspect": aspect, "count": count} 
                for aspect, count in negative_counter.most_common(5)
            ]
        }
    
    def _extract_aspects_from_text(self, text: str) -> List[str]:
        """Simple aspect extraction from text"""
        # This is a simplified version - could be enhanced with NLP
        common_aspects = [
            "calidad", "precio", "envío", "diseño", "durabilidad", 
            "tamaño", "color", "material", "funcionalidad", "batería",
            "quality", "price", "shipping", "design", "durability",
            "size", "color", "material", "functionality", "battery",
            "qualidade", "preço", "entrega", "design", "durabilidade",
            "tamanho", "cor", "material", "funcionalidade", "bateria"
        ]
        
        text_lower = text.lower()
        found_aspects = []
        
        for aspect in common_aspects:
            if aspect in text_lower:
                found_aspects.append(aspect)
        
        return found_aspects
    
    async def _analyze_product_data(self, documents: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze data for a specific product"""
        
        sentiments = []
        ratings = []
        
        for doc in documents:
            metadata = doc.get("metadata", {})
            sentiment = metadata.get("sentiment", "")
            rating = metadata.get("rating", 0)
            
            if sentiment:
                sentiments.append(sentiment)
            if rating:
                try:
                    ratings.append(int(rating))
                except (ValueError, TypeError):
                    pass
        
        # Calculate statistics
        sentiment_dist = {s: sentiments.count(s) for s in set(sentiments)}
        avg_rating = statistics.mean(ratings) if ratings else 0
        
        return {
            "total_reviews": len(documents),
            "sentiment_distribution": sentiment_dist,
            "average_rating": avg_rating,
            "ratings_count": len(ratings)
        }
    
    def _build_comparison_prompt(
        self,
        product_data: Dict[str, Any],
        aspects: Optional[List[str]]
    ) -> str:
        """Build prompt for product comparison"""
        
        aspects_text = f" enfocándote en: {', '.join(aspects)}" if aspects else ""
        
        prompt = f"""
        Compara los siguientes productos basándote en los datos de análisis de sentimientos{aspects_text}:
        
        DATOS DE PRODUCTOS:
        {json.dumps(product_data, indent=2)}
        
        Proporciona un análisis comparativo que incluya:
        1. Resumen de fortalezas y debilidades de cada producto
        2. Comparación de métricas clave (sentimientos, ratings)
        3. Recomendaciones sobre cuál elegir para diferentes casos de uso
        4. Identificación de oportunidades de mejora para cada producto
        
        Formato: Markdown estructurado
        """
        
        return prompt
    
    async def _get_temporal_sentiment_data(
        self,
        start_date: datetime,
        end_date: datetime,
        products: Optional[List[str]]
    ) -> Dict[str, Any]:
        """Get temporal sentiment data for trend analysis"""
        
        # This would require querying the database with date filters
        # For now, return sample structure
        return {
            "period": {
                "start": start_date.isoformat(),
                "end": end_date.isoformat()
            },
            "daily_sentiment": {},  # Would contain daily sentiment counts
            "weekly_trends": {},    # Would contain weekly aggregations
            "products": products or []
        }
    
    def _analyze_trends(self, temporal_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze trends in temporal data"""
        
        # Statistical analysis of trends
        # This would contain actual trend calculations
        return {
            "overall_trend": "stable",  # increasing, decreasing, stable
            "volatility": "low",        # low, medium, high
            "significant_changes": [],  # List of significant changes
            "correlation_analysis": {}  # Correlations between different factors
        }
    
    def _markdown_to_html(self, markdown_text: str) -> str:
        """Convert markdown to HTML (basic implementation)"""
        # This is a very basic implementation
        # In production, you'd use a proper markdown library
        html = markdown_text
        html = re.sub(r'^# (.*)', r'<h1>\1</h1>', html, flags=re.MULTILINE)
        html = re.sub(r'^## (.*)', r'<h2>\1</h2>', html, flags=re.MULTILINE)
        html = re.sub(r'^### (.*)', r'<h3>\1</h3>', html, flags=re.MULTILINE)
        html = re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', html)
        html = re.sub(r'\*(.*?)\*', r'<em>\1</em>', html)
        html = html.replace('\n', '<br>\n')
        
        return f"<html><body>{html}</body></html>"
    
    def _parse_report_to_json(self, report_content: str) -> str:
        """Parse report content to JSON structure"""
        # This would parse the markdown report into structured JSON
        # For now, return a basic structure
        return json.dumps({
            "executive_summary": "Summary would be extracted here",
            "key_findings": [],
            "trends": [],
            "recommendations": [],
            "opportunities": [],
            "raw_content": report_content
        }, indent=2)


# Global report service instance
report_service = ReportService()