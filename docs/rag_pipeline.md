# RAG Pipeline and Knowledge Base

## 1. Role

The RAG subsystem retrieves relevant waste-management guidance before the language model responds. The model explains retrieved evidence; it should not invent disposal rules.

## 2. Ingestion

`src/rag_engine.py` loads PDF and text files from `rag/documents/` using LangChain loaders. Documents are split with a recursive character splitter using a 600-character chunk size and 100-character overlap.

Each document receives scope metadata before indexing:

- `national`: Germany-wide guidance or federal regulations.
- `municipality`: local guidance. The current recognized municipality is Speyer, with state code `RP`.

Embeddings are generated with `all-MiniLM-L6-v2` and stored in an in-memory FAISS index.

## 3. Retrieval

The assistant searches using the detected item or user question plus the request text.

```text
No location -> normal similarity search
State       -> national sources and matching regional sources
Speyer      -> national sources and Speyer sources
```

The knowledge base is rebuilt at application startup. It is not currently persisted as a versioned FAISS artifact.

## 4. Generation

`rag/chatbot.py` sends the retrieved text to a Groq chat model with instructions to:

- answer in the requested language when one is provided;
- otherwise follow the user language;
- remain concise and practical;
- rely only on the retrieved context;
- avoid inventing custom bin assignments.

Camera requests pass an explicit response language because the internal camera query is written in English even when the user selects another language.

## 5. Current Sources

The knowledge base contains German recycling guidance, legal material, and local PDFs. Two current files are classified as Speyer municipal sources:

- `Flyer-Abfall-ABC.pdf`
- `7.1.5-abfallsatzung-2023-12.pdf`

Source authority, URL, publication date, and verification date are not yet stored systematically. This is the most important documentation and production-readiness improvement.

## 6. Limitations

- FAISS retrieval is semantic, not a legal rule engine.
- A retrieved document can be outdated unless source dates are tracked.
- A state selector does not prove complete state-specific coverage.
- Disposal routes are currently explained in text and are not yet represented as structured values.

## 7. Recommended Next Step

Add a metadata manifest beside the documents:

```yaml
- file: Flyer-Abfall-ABC.pdf
  scope_type: municipality
  municipality: Speyer
  state_code: RP
  authority: Stadt Speyer
  source_url: https://example.invalid
  verified_on: 2026-09-04
```

This keeps document ownership and freshness explicit without changing the basic RAG workflow.
