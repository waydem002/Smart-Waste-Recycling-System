import os

from dotenv import load_dotenv

load_dotenv()
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

import sys

sys.path.append(os.getcwd())

from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq

from src.rag_engine import WasteRAG


class RecyclingAssistant:
    def __init__(self):
        self.assistant_engine = WasteRAG(folder_path="rag/documents")
        self.vector_db = self.assistant_engine.vector_db

    def ask(self, waste_type: str, user_query: str) -> str:
        if not self.vector_db:
            return "Error: Database not ready."

        llm = ChatGroq(
            temperature=0,
            model_name="llama-3.3-70b-versatile",
            groq_api_key=os.getenv("GROQ_API_KEY"),
        )

        retriever = self.vector_db.as_retriever(search_kwargs={"k": 3})
        docs = retriever.invoke(f"{waste_type} {user_query}")
        context_text = "\n\n".join([d.page_content for d in docs])

        # THE "LANGUAGE ANCHOR" PROMPT
        system_instructions = (
            "You are a professional Recycling Expert. Your primary rule is language consistency. "
            "1. Read the provided German context. "
            "2. Determine the language used in the USER INPUT. "
            "3. Provide the final answer ONLY in that same language. "
            "4. If the input is English, your response must be 100% English. "
            "5. Translate terms like 'Biotonne' to 'Organic Waste Bin' and 'Restmüll' to 'General Waste'."
        )

        prompt = ChatPromptTemplate.from_template("""{system_instructions}
            
            CONTEXT (May be in German):
            {context}

            USER INPUT:
            Item: {waste_type}
            Question: {question}

            FINAL MANDATE: Respond only in the detected language of the user question.
            ANSWER:
            """)

        chain = prompt | llm

        try:
            response = chain.invoke(
                {
                    "system_instructions": system_instructions,
                    "context": context_text,
                    "waste_type": waste_type,
                    "question": user_query,
                }
            )
            return response.content
        except Exception as e:
            return f"Error: {str(e)}"


if __name__ == "__main__":
    assistant = RecyclingAssistant()
    print("\n--- 🌍 MULTILINGUAL INTERFACE READY ---")

    while True:
        print("\n" + "=" * 40)
        item = input("Item detected: ").strip()
        if item.lower() in ["exit", "quit"]:
            break

        question = input("Question: ").strip()
        if question.lower() in ["exit", "quit"]:
            break

        print("\n🚀 Processing in your language...")
        print(f"\nAI RESPONSE:\n{assistant.ask(item, question)}")
