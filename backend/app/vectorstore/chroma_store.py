"""
ChromaDB Vector Store for Sentiment Analysis RAG System
Manages document storage, retrieval, and semantic search
"""

import os
import uuid
import logging
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime

import chromadb
from chromadb.config import Settings
from chromadb.utils import embedding_functions

from app.config import settings
from app.services.embedding_service import embedding_service

logger = logging.getLogger(__name__)


class ChromaVectorStore:
    """ChromaDB vector store for document storage and retrieval"""
    
    def __init__(self):
        self.persist_directory = settings.chroma_persist_dir
        self.collection_name = "sentiment_reviews"
        
        # Ensure persist directory exists
        os.makedirs(self.persist_directory, exist_ok=True)
        
        # Initialize ChromaDB client
        self.client = chromadb.PersistentClient(
            path=self.persist_directory,
            settings=Settings(
                anonymized_telemetry=False,
                allow_reset=True
            )
        )
        
        # Get or create collection
        try:
            self.collection = self.client.get_collection(name=self.collection_name)
            logger.info(f"Loaded existing collection: {self.collection_name}")
        except Exception:
            # Create new collection with OpenAI embedding function
            self.collection = self.client.create_collection(
                name=self.collection_name,
                metadata={"description": "Sentiment analysis reviews collection"}
            )
            logger.info(f"Created new collection: {self.collection_name}")
    
    async def add_documents(
        self, 
        documents: List[Dict[str, Any]]
    ) -> List[str]:
        """
        Add documents to the vector store
        
        Args:
            documents: List of document dictionaries with 'text' and metadata
            
        Returns:
            List of document IDs that were added
        """
        if not documents:
            return []
        
        # Prepare data for ChromaDB
        doc_ids = []
        texts = []
        metadatas = []
        
        for doc in documents:
            doc_id = doc.get('id', str(uuid.uuid4()))
            doc_ids.append(doc_id)
            texts.append(doc['text'])
            
            # Prepare metadata
            metadata = {
                'product': doc.get('product', ''),
                'language': doc.get('language', ''),
                'sentiment': doc.get('sentiment', ''),
                'date': doc.get('date', datetime.utcnow().isoformat()),
                'rating': doc.get('rating', 0),
                'processed_at': datetime.utcnow().isoformat()
            }
            
            # Add any additional metadata
            for key, value in doc.items():
                if key not in ['id', 'text'] and key not in metadata:
                    metadata[key] = str(value) if value is not None else ''
            
            metadatas.append(metadata)
        
        try:
            # Generate embeddings
            logger.info(f"Generating embeddings for {len(texts)} documents...")
            embeddings = await embedding_service.generate_embeddings_batch(texts)
            
            # Add to ChromaDB
            self.collection.add(
                documents=texts,
                metadatas=metadatas,
                ids=doc_ids,
                embeddings=embeddings
            )
            
            logger.info(f"Successfully added {len(doc_ids)} documents to vector store")
            return doc_ids
            
        except Exception as e:
            logger.error(f"Error adding documents to vector store: {str(e)}")
            raise
    
    async def search(
        self, 
        query: str, 
        n_results: int = 5,
        filters: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """
        Search for similar documents
        
        Args:
            query: Search query text
            n_results: Number of results to return
            filters: Metadata filters to apply
            
        Returns:
            List of search results with documents and metadata
        """
        try:
            # Generate query embedding
            query_embedding = await embedding_service.generate_embedding(query)
            
            # Prepare where clause for filtering
            where_clause = {}
            if filters:
                for key, value in filters.items():
                    if value is not None and value != '':
                        where_clause[key] = value
            
            # Search in ChromaDB
            search_kwargs = {
                "query_embeddings": [query_embedding],
                "n_results": n_results
            }
            
            if where_clause:
                search_kwargs["where"] = where_clause
            
            results = self.collection.query(**search_kwargs)
            
            # Format results
            formatted_results = []
            if results['documents'] and results['documents'][0]:
                for i in range(len(results['documents'][0])):
                    result = {
                        'id': results['ids'][0][i],
                        'document': results['documents'][0][i],
                        'metadata': results['metadatas'][0][i],
                        'distance': results['distances'][0][i] if 'distances' in results else None,
                        'similarity': 1 - results['distances'][0][i] if 'distances' in results else None
                    }
                    formatted_results.append(result)
            
            logger.debug(f"Found {len(formatted_results)} results for query: {query[:50]}...")
            return formatted_results
            
        except Exception as e:
            logger.error(f"Error searching vector store: {str(e)}")
            raise
    
    async def search_by_filters(
        self, 
        filters: Dict[str, Any], 
        limit: int = 100
    ) -> List[Dict[str, Any]]:
        """
        Search documents by metadata filters only
        
        Args:
            filters: Metadata filters to apply
            limit: Maximum number of results to return
            
        Returns:
            List of filtered documents
        """
        try:
            # Prepare where clause
            where_clause = {}
            for key, value in filters.items():
                if value is not None and value != '':
                    where_clause[key] = value
            
            # Get documents
            results = self.collection.get(
                where=where_clause,
                limit=limit
            )
            
            # Format results
            formatted_results = []
            if results['documents']:
                for i in range(len(results['documents'])):
                    result = {
                        'id': results['ids'][i],
                        'document': results['documents'][i],
                        'metadata': results['metadatas'][i]
                    }
                    formatted_results.append(result)
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Error filtering vector store: {str(e)}")
            raise
    
    def get_collection_stats(self) -> Dict[str, Any]:
        """Get statistics about the collection"""
        try:
            count = self.collection.count()
            
            # Get sample of metadata to understand data distribution
            sample_results = self.collection.get(limit=min(100, count))
            
            # Analyze metadata
            languages = {}
            sentiments = {}
            products = {}
            
            if sample_results['metadatas']:
                for metadata in sample_results['metadatas']:
                    # Count languages
                    lang = metadata.get('language', 'unknown')
                    languages[lang] = languages.get(lang, 0) + 1
                    
                    # Count sentiments
                    sentiment = metadata.get('sentiment', 'unknown')
                    sentiments[sentiment] = sentiments.get(sentiment, 0) + 1
                    
                    # Count products
                    product = metadata.get('product', 'unknown')
                    products[product] = products.get(product, 0) + 1
            
            return {
                'total_documents': count,
                'collection_name': self.collection_name,
                'persist_directory': self.persist_directory,
                'language_distribution': languages,
                'sentiment_distribution': sentiments,
                'top_products': dict(sorted(products.items(), key=lambda x: x[1], reverse=True)[:10])
            }
            
        except Exception as e:
            logger.error(f"Error getting collection stats: {str(e)}")
            return {'total_documents': 0, 'error': str(e)}
    
    def update_document(
        self, 
        doc_id: str, 
        text: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> bool:
        """
        Update an existing document
        
        Args:
            doc_id: Document ID to update
            text: New text content (optional)
            metadata: New metadata (optional)
            
        Returns:
            True if update was successful
        """
        try:
            update_data = {}
            
            if text is not None:
                update_data['documents'] = [text]
            
            if metadata is not None:
                # Add timestamp
                metadata['updated_at'] = datetime.utcnow().isoformat()
                update_data['metadatas'] = [metadata]
            
            if update_data:
                self.collection.update(
                    ids=[doc_id],
                    **update_data
                )
                logger.info(f"Updated document {doc_id}")
                return True
            
            return False
            
        except Exception as e:
            logger.error(f"Error updating document {doc_id}: {str(e)}")
            return False
    
    def delete_documents(self, doc_ids: List[str]) -> int:
        """
        Delete documents by IDs
        
        Args:
            doc_ids: List of document IDs to delete
            
        Returns:
            Number of documents deleted
        """
        try:
            self.collection.delete(ids=doc_ids)
            logger.info(f"Deleted {len(doc_ids)} documents")
            return len(doc_ids)
            
        except Exception as e:
            logger.error(f"Error deleting documents: {str(e)}")
            return 0
    
    def reset_collection(self) -> bool:
        """
        Reset (clear) the entire collection
        
        Returns:
            True if reset was successful
        """
        try:
            self.client.delete_collection(name=self.collection_name)
            self.collection = self.client.create_collection(
                name=self.collection_name,
                metadata={"description": "Sentiment analysis reviews collection"}
            )
            logger.info(f"Reset collection: {self.collection_name}")
            return True
            
        except Exception as e:
            logger.error(f"Error resetting collection: {str(e)}")
            return False


# Global vector store instance
vector_store = ChromaVectorStore()