"""
LLM Service for integrating with OpenAI and Anthropic APIs
Handles multiple LLM providers with fallback and comparison capabilities
"""

import time
import json
import asyncio
from typing import Dict, Any, List, Optional, Tuple
from openai import OpenAI
from anthropic import Anthropic
import logging

from app.config import settings
from app.models.database import db_manager

logger = logging.getLogger(__name__)


class LLMService:
    """Service for managing multiple LLM providers"""
    
    def __init__(self):
        self.openai_client = None
        self.anthropic_client = None
        
        # Initialize clients if API keys are available
        if settings.openai_api_key:
            self.openai_client = OpenAI(api_key=settings.openai_api_key)
        
        if settings.anthropic_api_key:
            self.anthropic_client = Anthropic(api_key=settings.anthropic_api_key)
        
        # Model configurations
        self.model_configs = {
            "gpt-4": {
                "provider": "openai",
                "model_name": "gpt-4",
                "max_tokens": settings.max_tokens,
                "temperature": settings.temperature,
                "cost_per_1k_tokens": 0.03
            },
            "gpt-3.5-turbo": {
                "provider": "openai",
                "model_name": "gpt-3.5-turbo",
                "max_tokens": settings.max_tokens,
                "temperature": settings.temperature,
                "cost_per_1k_tokens": 0.002
            },
            "claude-3-sonnet": {
                "provider": "anthropic",
                "model_name": "claude-3-sonnet-20240229",
                "max_tokens": settings.max_tokens,
                "temperature": settings.temperature,
                "cost_per_1k_tokens": 0.003
            }
        }
    
    async def generate_response(
        self, 
        prompt: str, 
        model: str = "gpt-4",
        use_cache: bool = True,
        system_message: Optional[str] = None
    ) -> Tuple[str, Dict[str, Any]]:
        """
        Generate response from specified LLM model
        
        Args:
            prompt: The input prompt
            model: Model identifier (gpt-4, gpt-3.5-turbo, claude-3-sonnet)
            use_cache: Whether to use cached responses
            system_message: System message for conversation context
            
        Returns:
            Tuple of (response_text, metadata)
        """
        start_time = time.time()
        
        # Check cache first
        if use_cache:
            cached_response = db_manager.get_llm_response_from_cache(prompt, model)
            if cached_response:
                processing_time = time.time() - start_time
                metadata = {
                    "model": model,
                    "processing_time": processing_time,
                    "from_cache": True,
                    "tokens_used": 0,
                    "cost_estimate": 0.0
                }
                return cached_response, metadata
        
        # Get model configuration
        if model not in self.model_configs:
            raise ValueError(f"Unsupported model: {model}")
        
        config = self.model_configs[model]
        
        try:
            if config["provider"] == "openai":
                response_text, tokens_used = await self._call_openai(
                    prompt, config, system_message
                )
            elif config["provider"] == "anthropic":
                response_text, tokens_used = await self._call_anthropic(
                    prompt, config, system_message
                )
            else:
                raise ValueError(f"Unknown provider: {config['provider']}")
            
            processing_time = time.time() - start_time
            cost_estimate = (tokens_used / 1000) * config["cost_per_1k_tokens"]
            
            # Cache the response
            if use_cache:
                db_manager.cache_llm_response(
                    prompt, response_text, model, tokens_used, processing_time
                )
            
            metadata = {
                "model": model,
                "processing_time": processing_time,
                "from_cache": False,
                "tokens_used": tokens_used,
                "cost_estimate": cost_estimate
            }
            
            return response_text, metadata
            
        except Exception as e:
            logger.error(f"Error generating response with {model}: {str(e)}")
            raise
    
    async def _call_openai(
        self, 
        prompt: str, 
        config: Dict[str, Any],
        system_message: Optional[str] = None
    ) -> Tuple[str, int]:
        """Call OpenAI API"""
        if not self.openai_client:
            raise ValueError("OpenAI client not initialized. Check API key.")
        
        messages = []
        if system_message:
            messages.append({"role": "system", "content": system_message})
        messages.append({"role": "user", "content": prompt})
        
        response = self.openai_client.chat.completions.create(
            model=config["model_name"],
            messages=messages,
            max_tokens=config["max_tokens"],
            temperature=config["temperature"]
        )
        
        response_text = response.choices[0].message.content
        tokens_used = response.usage.total_tokens
        
        return response_text, tokens_used
    
    async def _call_anthropic(
        self, 
        prompt: str, 
        config: Dict[str, Any],
        system_message: Optional[str] = None
    ) -> Tuple[str, int]:
        """Call Anthropic API"""
        if not self.anthropic_client:
            raise ValueError("Anthropic client not initialized. Check API key.")
        
        # Construct message for Claude
        full_prompt = prompt
        if system_message:
            full_prompt = f"System: {system_message}\n\nHuman: {prompt}"
        else:
            full_prompt = f"Human: {prompt}"
        
        response = self.anthropic_client.messages.create(
            model=config["model_name"],
            max_tokens=config["max_tokens"],
            temperature=config["temperature"],
            messages=[{"role": "user", "content": full_prompt}]
        )
        
        response_text = response.content[0].text
        tokens_used = response.usage.input_tokens + response.usage.output_tokens
        
        return response_text, tokens_used
    
    async def compare_models(
        self, 
        prompt: str, 
        models: List[str],
        system_message: Optional[str] = None
    ) -> Dict[str, Dict[str, Any]]:
        """
        Compare responses from multiple models
        
        Args:
            prompt: The input prompt
            models: List of model identifiers
            system_message: System message for context
            
        Returns:
            Dictionary with model names as keys and results as values
        """
        tasks = []
        for model in models:
            task = self.generate_response(prompt, model, system_message=system_message)
            tasks.append((model, task))
        
        results = {}
        for model, task in tasks:
            try:
                response, metadata = await task
                results[model] = {
                    "response": response,
                    "metadata": metadata,
                    "success": True
                }
            except Exception as e:
                results[model] = {
                    "response": None,
                    "error": str(e),
                    "success": False
                }
        
        return results
    
    def get_available_models(self) -> List[str]:
        """Get list of available models based on API keys"""
        available_models = []
        
        for model, config in self.model_configs.items():
            if config["provider"] == "openai" and self.openai_client:
                available_models.append(model)
            elif config["provider"] == "anthropic" and self.anthropic_client:
                available_models.append(model)
        
        return available_models
    
    def get_model_info(self, model: str) -> Dict[str, Any]:
        """Get information about a specific model"""
        if model not in self.model_configs:
            raise ValueError(f"Unknown model: {model}")
        
        return self.model_configs[model].copy()
    
    def estimate_cost(self, text: str, model: str) -> float:
        """Estimate cost for processing text with given model"""
        if model not in self.model_configs:
            return 0.0
        
        # Rough estimation: 4 characters ≈ 1 token
        estimated_tokens = len(text) / 4
        cost_per_1k = self.model_configs[model]["cost_per_1k_tokens"]
        
        return (estimated_tokens / 1000) * cost_per_1k


# Global LLM service instance
llm_service = LLMService()