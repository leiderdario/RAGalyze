"""
Language Detection Utilities
Simple language detection for Spanish, English, and Portuguese
"""

import re
import logging
from typing import Dict, Optional
from collections import Counter

logger = logging.getLogger(__name__)


class LanguageDetector:
    """Simple language detector for Spanish, English, and Portuguese"""
    
    def __init__(self):
        # Common words for each supported language
        self.language_indicators = {
            'es': {
                'words': {
                    'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le',
                    'da', 'su', 'por', 'son', 'con', 'para', 'al', 'del', 'los', 'las', 'me', 'una',
                    'muy', 'pero', 'más', 'este', 'esta', 'como', 'todo', 'bien', 'fue', 'ser', 'han',
                    'excelente', 'bueno', 'malo', 'producto', 'compra', 'recomiendo', 'calidad'
                },
                'patterns': [
                    r'\b(está|están|estaba|estaban)\b',
                    r'\b(había|habían|hay)\b',
                    r'\b(también|además|después)\b',
                    r'\b(porque|aunque|mientras)\b'
                ],
                'chars': {'ñ', 'á', 'é', 'í', 'ó', 'ú', '¿', '¡'}
            },
            'en': {
                'words': {
                    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
                    'by', 'this', 'that', 'it', 'is', 'was', 'are', 'were', 'be', 'been', 'have',
                    'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
                    'excellent', 'good', 'bad', 'product', 'purchase', 'recommend', 'quality'
                },
                'patterns': [
                    r'\b(it\'s|isn\'t|doesn\'t|won\'t|can\'t|wouldn\'t)\b',
                    r'\b(there|their|they\'re)\b',
                    r'\b(through|thought|although)\b'
                ],
                'chars': set()
            },
            'pt': {
                'words': {
                    'o', 'a', 'os', 'as', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das', 'para', 'por',
                    'com', 'em', 'no', 'na', 'nos', 'nas', 'que', 'se', 'não', 'é', 'são', 'foi',
                    'foram', 'ser', 'estar', 'ter', 'tem', 'teve', 'muito', 'mais', 'mas', 'como',
                    'excelente', 'bom', 'ruim', 'produto', 'compra', 'recomendo', 'qualidade'
                },
                'patterns': [
                    r'\b(está|estão|estava|estavam)\b',
                    r'\b(também|além|depois)\b',
                    r'\b(porque|embora|enquanto)\b',
                    r'\b(não|nao)\b'
                ],
                'chars': {'ã', 'õ', 'ç', 'á', 'à', 'â', 'é', 'ê', 'í', 'ó', 'ô', 'ú', 'ü'}
            }
        }
        
        # Weights for different detection methods
        self.weights = {
            'words': 0.5,
            'patterns': 0.3,
            'chars': 0.2
        }
    
    def detect_language(self, text: str) -> str:
        """
        Detect language of given text
        
        Args:
            text: Input text to analyze
            
        Returns:
            Language code ('es', 'en', 'pt') or 'unknown'
        """
        if not text or not isinstance(text, str):
            return 'unknown'
        
        text = text.lower().strip()
        if len(text) < 10:  # Too short to reliably detect
            return 'unknown'
        
        scores = self._calculate_language_scores(text)
        
        # Find the language with highest score
        if scores:
            best_language = max(scores, key=scores.get)
            best_score = scores[best_language]
            
            # Only return if confidence is above threshold
            if best_score > 0.3:
                logger.debug(f"Detected language: {best_language} (score: {best_score:.3f})")
                return best_language
        
        logger.debug(f"Could not reliably detect language. Scores: {scores}")
        return 'unknown'
    
    def detect_with_confidence(self, text: str) -> tuple[str, float]:
        """
        Detect language with confidence score
        
        Args:
            text: Input text to analyze
            
        Returns:
            Tuple of (language_code, confidence_score)
        """
        if not text or not isinstance(text, str):
            return 'unknown', 0.0
        
        text = text.lower().strip()
        if len(text) < 10:
            return 'unknown', 0.0
        
        scores = self._calculate_language_scores(text)
        
        if scores:
            best_language = max(scores, key=scores.get)
            confidence = scores[best_language]
            return best_language, confidence
        
        return 'unknown', 0.0
    
    def _calculate_language_scores(self, text: str) -> Dict[str, float]:
        """Calculate scores for each language based on various indicators"""
        scores = {}
        words = re.findall(r'\b[a-záàâãéêíóôõúüçñ]+\b', text)
        
        for lang, indicators in self.language_indicators.items():
            score = 0.0
            
            # Word-based scoring
            word_matches = sum(1 for word in words if word in indicators['words'])
            word_score = (word_matches / len(words)) if words else 0
            score += word_score * self.weights['words']
            
            # Pattern-based scoring
            pattern_matches = 0
            for pattern in indicators['patterns']:
                pattern_matches += len(re.findall(pattern, text))
            pattern_score = min(pattern_matches / 10, 1.0)  # Normalize to max 1.0
            score += pattern_score * self.weights['patterns']
            
            # Character-based scoring
            char_matches = sum(1 for char in text if char in indicators['chars'])
            char_score = min(char_matches / 20, 1.0)  # Normalize to max 1.0
            score += char_score * self.weights['chars']
            
            scores[lang] = score
        
        return scores
    
    def get_supported_languages(self) -> list[str]:
        """Get list of supported language codes"""
        return list(self.language_indicators.keys())
    
    def is_supported_language(self, lang_code: str) -> bool:
        """Check if language code is supported"""
        return lang_code in self.language_indicators
    
    def analyze_text_languages(self, texts: list[str]) -> Dict[str, int]:
        """
        Analyze language distribution in a list of texts
        
        Args:
            texts: List of text strings
            
        Returns:
            Dictionary with language counts
        """
        languages = []
        
        for text in texts:
            lang = self.detect_language(text)
            languages.append(lang)
        
        return dict(Counter(languages))
    
    def get_language_name(self, lang_code: str) -> str:
        """Get full language name from code"""
        names = {
            'es': 'Español',
            'en': 'English',
            'pt': 'Português',
            'unknown': 'Desconocido'
        }
        return names.get(lang_code, lang_code)


# Global language detector instance
language_detector = LanguageDetector()