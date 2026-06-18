import os
from collections import defaultdict

from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq
from langdetect import detect

from src.rag_engine import WasteRAG

load_dotenv()


class RecyclingAssistant:
    def __init__(self):
        self.assistant_engine = WasteRAG(folder_path="rag/documents")
        self.vector_db = self.assistant_engine.vector_db

        # 🔥 MEMORY STORE (session_id -> chat history)
        self.memory = defaultdict(list)

    def _build_history(self, session_id: str) -> str:
        history = self.memory[session_id][-6:]  # last 6 messages only
        return "\n".join(history)

    def ask(self, session_id: str, waste_type: str, user_query: str) -> str:
        if not self.vector_db:
            return "Error: Database not ready."

        try:
            # 🚀 UPGRADED: Switched to Llama 3.3 70B for superior reasoning, accuracy, and translation
            llm = ChatGroq(
                model_name="llama-3.3-70b-versatile",
                temperature=0.1,
                groq_api_key=os.getenv("GROQ_API_KEY"),
            )

            retriever = self.vector_db.as_retriever(search_kwargs={"k": 3})
            docs = retriever.invoke(f"{waste_type} {user_query}")
            context_text = "\n\n".join([d.page_content for d in docs])

            # 🔥 Clear memory if language switches to avoid cross-contamination
            try:
                current_lang = detect(user_query)
                if self.memory[session_id]:
                    last_entry = self.memory[session_id][-1]
                    if detect(last_entry) != current_lang:
                        self.memory[session_id].clear()
            except:
                pass

            chat_history = self._build_history(session_id)

            system_instructions = (
                "You are an automated Recycling AI Assistant for Germany.\n"
                "Rules:\n"
                "- Detect the language of the user's input and reply EXCLUSIVELY in that language.\n"
                "- Rely strictly on the provided CONTEXT for factual guidelines. Do not invent or hallucinate custom bin assignments.\n"
                "- Be concise and practical. Do not output any conversational filler.\n"
                "- If the item is ceramic or porcelain, explicitly state it belongs in the Restmüll.\n"
            )

            prompt = ChatPromptTemplate.from_template("""{system_instructions}

CHAT HISTORY:
{history}

CONTEXT:
{context}

USER:
Item: {waste_type}
Question: {question}

Answer clearly and directly:
""")

            chain = prompt | llm

            response = chain.invoke(
                {
                    "system_instructions": system_instructions,
                    "history": chat_history,
                    "context": context_text,
                    "waste_type": waste_type,
                    "question": user_query,
                }
            )

            answer = response.content

            # 🔥 Save to history
            self.memory[session_id].append(f"User: {user_query}")
            self.memory[session_id].append(f"AI: {answer}")

            return str(answer)

        except Exception as e:
            print(f"⚠️ Error inside chatbot.py ask engine: {e}")
            return f"Error executing RAG engine processing: {str(e)}"
