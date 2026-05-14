import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma

class WasteRAG:
    def __init__(self, pdf_path="data/waste_rules.pdf"):
        self.pdf_path = pdf_path
        self.vector_db = None
        
        if os.path.exists(pdf_path):
            self._prepare_knowledge_base()
        else:
            print(f"⚠️ Warning: {pdf_path} not found. RAG will be disabled.")

    def _prepare_knowledge_base(self):
        # 1. Load the PDF
        loader = PyPDFLoader(self.pdf_path)
        docs = loader.load()
        
        # 2. Split text into chunks (so the AI can find specific paragraphs)
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        splits = text_splitter.split_documents(docs)
        
        # 3. Create Embeddings (Local & Free)
        embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        
        # 4. Store in a local database
        self.vector_db = Chroma.from_documents(documents=splits, embedding=embeddings)
        print("✅ Knowledge base ready.")

    def query_rules(self, waste_type):
        if not self.vector_db:
            return "No local rules found. Follow general bin colors."
            
        # Search the PDF for the specific waste type
        results = self.vector_db.similarity_search(waste_type, k=1)
        return results[0].page_content if results else "No specific rule found."