# rag/chatbot.py
from langchain.chains import RetrievalQA
from langchain_openai import ChatOpenAI

# ... (rest of your imports from before)


class RecyclingAssistant:
    # ... (ingestion code from previous message) ...

    def ask(self, waste_type, user_query=""):
        self.load_db()

        # System instructions to handle multiple languages and the German context
        system_instructions = (
            "You are a German Smart Recycling Assistant. "
            "Respond in the same language the user uses. "
            "Use the provided German recycling regulations to answer. "
            "If the item is a bottle, always remind the user to check for the Pfand symbol."
        )

        llm = ChatOpenAI(
            model_name="gpt-4o", temperature=0
        )  # Use GPT-4o for better language support

        qa_chain = RetrievalQA.from_chain_type(
            llm=llm,
            chain_type="stuff",
            retriever=self.vector_db.as_retriever(),
            chain_type_kwargs={"prompt": system_instructions},  # Simplified for example
        )

        response = qa_chain.invoke(
            f"{system_instructions}\n\nUser Question: {user_query}"
        )
        return response["result"]
