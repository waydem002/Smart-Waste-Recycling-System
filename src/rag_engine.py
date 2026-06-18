import os

from langchain_community.document_loaders import (DirectoryLoader, PyPDFLoader,
                                                  TextLoader)
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter


class WasteRAG:
    def __init__(self, folder_path="rag/documents"):
        # Explicitly set token before initializing embeddings
        if not os.environ.get("HF_TOKEN"):
            from dotenv import load_dotenv

            load_dotenv()

        self.folder_path = folder_path
        self.vector_db = self.load_or_create_db()

    def load_or_create_db(self):
        # Using simple loaders to ensure all 9 files are captured correctly
        pdf_loader = DirectoryLoader(
            self.folder_path, glob="**/*.pdf", loader_cls=PyPDFLoader
        )
        txt_loader = DirectoryLoader(
            self.folder_path, glob="**/*.txt", loader_cls=TextLoader
        )

        docs = pdf_loader.load() + txt_loader.load()

        if not docs:
            print("⚠️ No documents found!")
            return None

        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=600, chunk_overlap=100
        )
        split_docs = text_splitter.split_documents(docs)

        # Force use of token here
        embeddings = HuggingFaceEmbeddings(
            model_name="all-MiniLM-L6-v2", model_kwargs={"device": "cpu"}
        )

        vector_db = FAISS.from_documents(split_docs, embeddings)
        print(f"✅ Knowledge base indexed with {len(docs)} files.")
        return vector_db
