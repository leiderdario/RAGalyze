"""
Text Processing Utilities
Handles text cleaning, normalization, and preprocessing
"""

import re
import html
import unicodedata
from typing import List, Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)


class TextProcessor:
    """Text processing utilities for cleaning and normalizing text"""
    
    def __init__(self):
        # Common patterns for cleaning
        self.url_pattern = re.compile(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+')
        self.email_pattern = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b')
        self.phone_pattern = re.compile(r'[\+]?[1-9]?[0-9]{7,15}')
        self.extra_spaces_pattern = re.compile(r'\s+')
        self.special_chars_pattern = re.compile(r'[^\w\s\-.,!?¿¡@#áéíóúüñÁÉÍÓÚÜÑçÇâêîôûãõàèìòùäëïöü]')
        
        # Stopwords for different languages
        self.stopwords = {
            'es': {
                'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su',
                'por', 'son', 'con', 'para', 'al', 'del', 'los', 'las', 'me', 'una', 'muy', 'pero', 'más',
                'este', 'esta', 'como', 'todo', 'bien', 'fue', 'ser', 'han', 'o', 'si', 'ya', 'vez'
            },
            'en': {
                'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
                'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above', 'below',
                'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'is', 'was',
                'are', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
                'would', 'could', 'should', 'this', 'that', 'these', 'those', 'very', 'so', 'just'
            },
            'pt': {
                'o', 'a', 'os', 'as', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das', 'para', 'por', 'com',
                'em', 'no', 'na', 'nos', 'nas', 'que', 'se', 'não', 'é', 'são', 'foi', 'foram', 'ser',
                'estar', 'ter', 'tem', 'teve', 'muito', 'mais', 'mas', 'como', 'quando', 'onde', 'porque',
                'eu', 'tu', 'ele', 'ela', 'nós', 'vós', 'eles', 'elas', 'me', 'te', 'se', 'nos', 'lhe'
            }
        }
    
    def clean_text(self, text: str, aggressive: bool = False) -> str:
        """
        Clean and normalize text
        
        Args:
            text: Raw text to clean
            aggressive: Whether to apply aggressive cleaning (removes more content)
            
        Returns:
            Cleaned text
        """
        if not text or not isinstance(text, str):
            return ""
        
        # Decode HTML entities
        text = html.unescape(text)
        
        # Normalize unicode characters
        text = unicodedata.normalize('NFKD', text)
        
        # Remove URLs
        text = self.url_pattern.sub(' [URL] ', text)
        
        # Remove email addresses
        text = self.email_pattern.sub(' [EMAIL] ', text)
        
        # Remove phone numbers if aggressive cleaning
        if aggressive:
            text = self.phone_pattern.sub(' [PHONE] ', text)
        
        # Remove excessive special characters but keep important punctuation
        if aggressive:
            text = self.special_chars_pattern.sub(' ', text)
        
        # Normalize quotes and dashes
        text = re.sub(r'[""''`´]', '"', text)
        text = re.sub(r'[–—−]', '-', text)
        
        # Remove excessive punctuation
        text = re.sub(r'[.]{3,}', '...', text)
        text = re.sub(r'[!]{2,}', '!', text)
        text = re.sub(r'[?]{2,}', '?', text)
        
        # Normalize whitespace
        text = self.extra_spaces_pattern.sub(' ', text)
        
        # Strip and return
        return text.strip()
    
    def extract_keywords(
        self, 
        text: str, 
        language: str = 'es', 
        min_length: int = 3,
        max_keywords: int = 10
    ) -> List[str]:
        """
        Extract keywords from text
        
        Args:
            text: Input text
            language: Language code for stopword filtering
            min_length: Minimum keyword length
            max_keywords: Maximum number of keywords to return
            
        Returns:
            List of extracted keywords
        """
        # Clean text first
        clean_text = self.clean_text(text, aggressive=True)
        
        # Convert to lowercase and split into words
        words = clean_text.lower().split()
        
        # Get stopwords for language
        stopwords = self.stopwords.get(language, set())
        
        # Filter words
        keywords = []
        for word in words:
            # Remove punctuation
            word = re.sub(r'[^\w]', '', word)
            
            # Check criteria
            if (len(word) >= min_length and 
                word not in stopwords and 
                word.isalpha() and
                not word.isdigit()):
                keywords.append(word)
        
        # Count frequency and return most common
        from collections import Counter
        word_counts = Counter(keywords)
        return [word for word, count in word_counts.most_common(max_keywords)]
    
    def split_into_chunks(
        self, 
        text: str, 
        chunk_size: int = 500, 
        overlap: int = 50,
        preserve_sentences: bool = True
    ) -> List[Dict[str, Any]]:
        """
        Split text into chunks for processing
        
        Args:
            text: Text to split
            chunk_size: Maximum characters per chunk
            overlap: Overlap between chunks
            preserve_sentences: Try to preserve sentence boundaries
            
        Returns:
            List of chunk dictionaries with text and metadata
        """
        if not text:
            return []
        
        chunks = []
        
        if preserve_sentences:
            # Split by sentences first
            sentences = self._split_sentences(text)
            
            current_chunk = ""
            chunk_start = 0
            
            for sentence in sentences:
                # If adding this sentence would exceed chunk size
                if len(current_chunk) + len(sentence) > chunk_size and current_chunk:
                    # Save current chunk
                    chunks.append({
                        "text": current_chunk.strip(),
                        "start_char": chunk_start,
                        "end_char": chunk_start + len(current_chunk),
                        "chunk_id": len(chunks)
                    })
                    
                    # Start new chunk with overlap
                    if overlap > 0 and len(current_chunk) > overlap:
                        overlap_text = current_chunk[-overlap:]
                        current_chunk = overlap_text + " " + sentence
                        chunk_start = chunk_start + len(current_chunk) - overlap - len(sentence) - 1
                    else:
                        current_chunk = sentence
                        chunk_start = chunk_start + len(current_chunk)
                else:
                    # Add sentence to current chunk
                    if current_chunk:
                        current_chunk += " " + sentence
                    else:
                        current_chunk = sentence
            
            # Add final chunk
            if current_chunk:
                chunks.append({
                    "text": current_chunk.strip(),
                    "start_char": chunk_start,
                    "end_char": chunk_start + len(current_chunk),
                    "chunk_id": len(chunks)
                })
        
        else:
            # Simple character-based chunking
            for i in range(0, len(text), chunk_size - overlap):
                chunk_text = text[i:i + chunk_size]
                chunks.append({
                    "text": chunk_text,
                    "start_char": i,
                    "end_char": min(i + chunk_size, len(text)),
                    "chunk_id": len(chunks)
                })
        
        return chunks
    
    def extract_product_aspects(self, text: str, language: str = 'es') -> List[str]:
        """
        Extract potential product aspects from review text
        
        Args:
            text: Review text
            language: Language code
            
        Returns:
            List of identified product aspects
        """
        # Common product aspect keywords by language
        aspect_patterns = {
            'es': {
                'calidad': r'\b(calidad|calidades)\b',
                'precio': r'\b(precio|precios|costo|costos|barato|caro)\b',
                'envío': r'\b(envío|envios|entrega|delivery)\b',
                'diseño': r'\b(diseño|diseños|apariencia|look)\b',
                'durabilidad': r'\b(durabilidad|duradero|resistente|robusto)\b',
                'tamaño': r'\b(tamaño|tamaños|grande|pequeño|mediano)\b',
                'color': r'\b(color|colores)\b',
                'material': r'\b(material|materiales|tela|plástico|metal)\b',
                'funcionalidad': r'\b(función|funciona|funcionamiento|utilidad)\b',
                'batería': r'\b(batería|baterías|carga|autonomía)\b'
            },
            'en': {
                'quality': r'\b(quality|qualities)\b',
                'price': r'\b(price|prices|cost|costs|cheap|expensive)\b',
                'shipping': r'\b(shipping|delivery|shipment)\b',
                'design': r'\b(design|designs|appearance|look)\b',
                'durability': r'\b(durability|durable|sturdy|robust)\b',
                'size': r'\b(size|sizes|big|small|large|medium)\b',
                'color': r'\b(color|colors|colour|colours)\b',
                'material': r'\b(material|materials|fabric|plastic|metal)\b',
                'functionality': r'\b(function|functionality|works|working)\b',
                'battery': r'\b(battery|batteries|charge|charging)\b'
            },
            'pt': {
                'qualidade': r'\b(qualidade|qualidades)\b',
                'preço': r'\b(preço|preços|custo|custos|barato|caro)\b',
                'entrega': r'\b(entrega|entregas|envio|delivery)\b',
                'design': r'\b(design|designs|aparência|visual)\b',
                'durabilidade': r'\b(durabilidade|durável|resistente|robusto)\b',
                'tamanho': r'\b(tamanho|tamanhos|grande|pequeno|médio)\b',
                'cor': r'\b(cor|cores)\b',
                'material': r'\b(material|materiais|tecido|plástico|metal)\b',
                'funcionalidade': r'\b(função|funciona|funcionamento|utilidade)\b',
                'bateria': r'\b(bateria|baterias|carga|autonomia)\b'
            }
        }
        
        patterns = aspect_patterns.get(language, aspect_patterns['es'])
        found_aspects = []
        
        text_lower = text.lower()
        
        for aspect, pattern in patterns.items():
            if re.search(pattern, text_lower):
                found_aspects.append(aspect)
        
        return found_aspects
    
    def _split_sentences(self, text: str) -> List[str]:
        """Split text into sentences"""
        # Simple sentence splitting (could be improved with NLTK or spaCy)
        sentence_endings = re.compile(r'[.!?]+')
        sentences = sentence_endings.split(text)
        
        # Clean and filter sentences
        clean_sentences = []
        for sentence in sentences:
            sentence = sentence.strip()
            if sentence and len(sentence) > 10:  # Filter very short sentences
                clean_sentences.append(sentence)
        
        return clean_sentences
    
    def normalize_rating(self, rating_text: str) -> Optional[int]:
        """
        Normalize rating text to integer (1-5)
        
        Args:
            rating_text: Rating as text (e.g., "4 stars", "★★★★", "8/10")
            
        Returns:
            Normalized rating (1-5) or None if not parseable
        """
        if not rating_text:
            return None
        
        rating_text = str(rating_text).lower().strip()
        
        # Direct number patterns
        number_match = re.search(r'(\d+(?:\.\d+)?)', rating_text)
        if number_match:
            number = float(number_match.group(1))
            
            # Detect scale and normalize to 1-5
            if "10" in rating_text or "/10" in rating_text:
                return max(1, min(5, round(number / 2)))
            elif "100" in rating_text or "/100" in rating_text:
                return max(1, min(5, round(number / 20)))
            elif number <= 5:
                return max(1, min(5, round(number)))
            elif number <= 10:
                return max(1, min(5, round(number / 2)))
        
        # Star counting
        star_count = rating_text.count('★') + rating_text.count('*')
        if star_count > 0:
            return max(1, min(5, star_count))
        
        # Text-based ratings
        if any(word in rating_text for word in ['excelente', 'excellent', 'ótimo']):
            return 5
        elif any(word in rating_text for word in ['bueno', 'good', 'bom']):
            return 4
        elif any(word in rating_text for word in ['regular', 'okay', 'razoável']):
            return 3
        elif any(word in rating_text for word in ['malo', 'bad', 'ruim']):
            return 2
        elif any(word in rating_text for word in ['terrible', 'awful', 'péssimo']):
            return 1
        
        return None


# Global text processor instance
text_processor = TextProcessor()