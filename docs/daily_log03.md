# Technical Documentation: Smart Waste RAG System Architecture & DevOps

This document provides a comprehensive technical overview of the Smart Waste Recycling Assistant. It details the models, libraries, logic flows, and CI/CD implementations integrated into the project.

---

## 1. System Overview
The Smart Waste System is designed to solve the complexity of waste separation in Germany. It bridges the gap between technical German waste regulations and non-German speaking users by combining a localized knowledge base with high-performance Large Language Models (LLMs).

### The RAG Workflow
The system utilizes a **Retrieval-Augmented Generation** pipeline:
1.  **Ingestion:** Monitors the `rag/documents/` directory for multiple file formats.
2.  **Indexing:** Documents are parsed, chunked, and converted into mathematical vectors.
3.  **Retrieval:** Searches the vector database for relevant "context chunks" based on user queries.
4.  **Augmented Generation:** The LLM receives the question + German context and generates a translated, accurate response.

---

## 2. Model Specifications

### A. Embedding Model: `all-MiniLM-L6-v2`
* **Role:** Vector Representation (Text-to-Math conversion).
* **Provider:** Hugging Face (Sentence-Transformers).
* **Technical Details:**
    * Maps text to a 384-dimensional dense vector space.
    * Optimized for high-speed semantic search on CPU environments.
* **Why used:** Enables semantic understanding (e.g., linking "Bio" to "Organic") before the LLM processes the query.

### B. LLM: `Llama 3.3-70b-versatile`
* **Role:** Reasoning, Translation, and Response Generation.
* **Provider:** Meta (Inference hosted by **Groq**).
* **Performance:** Powered by Groq's LPU (Language Processing Unit), providing near-instantaneous inference.
* **Capabilities:** Superior zero-shot translation and strict adherence to system prompts.

---

## 3. Data Processing & Vector Storage

### Chunking Strategy
Uses `RecursiveCharacterTextSplitter`:
* **Chunk Size:** 600 characters.
* **Chunk Overlap:** 100 characters.

### Vector Database: `FAISS` (Facebook AI Similarity Search)
* **Type:** In-memory vector store.
* **Efficiency:** High-speed similarity search for retrieving the most relevant recycling rules in milliseconds.

---

## 4. CI/CD Pipeline (DevOps)
To ensure code reliability and professional deployment standards, a automated pipeline was implemented.

### Continuous Integration (CI)
* **GitHub Actions:** Triggers on every `push` or `pull_request`.
* **Environment Setup:** Automated Python environment builds and dependency validation.
* **Verification:** Checks code integrity and ensures the RAG engine initializes correctly without regressions.

### Continuous Deployment (CD)
* **Secrets Management:** Secure injection of `GROQ_API_KEY` and `HF_TOKEN` from GitHub Secrets.
* **Automation:** Prepares the code for deployment, ensuring the latest knowledge base is always indexed and ready.

---

## 5. Core Logic: The "Multilingual Anchor"
* **Language Detection:** The LLM mimics the user's input language strictly.
* **Translation Mapping:** Maps technical terms (e.g., *Restmüll*) to functional concepts (e.g., *General Waste*).
* **Direct Responses:** Removed conversational "filler" to provide immediate, tool-like answers.

---

## 6. Technical Stack Summary
| Component | Technology Used |
| :--- | :--- |
| **Orchestration** | LangChain |
| **Inference Engine** | Groq Cloud (Llama 3.3) |
| **Vector Search** | FAISS (CPU) |
| **Embeddings** | Hugging Face Transformers |
| **Automation** | GitHub Actions (CI/CD) |
| **Environment** | Python 3.11+, Dotenv |

---

## 7. Operational Note: The German Bin System
* **Blue (Papier):** Paper, cardboard, newspapers.
* **Yellow (Gelber Sack):** Plastic, metal, aluminum (packaging).
* **Green/Brown (Bio):** Organic/kitchen scraps.
* **Black/Grey (Restmüll):** General non-recyclable waste.
* **Pfand:** Deposit system for beverage containers.

---
