# RAGBot v2 — NVIDIA Build API

RAG system powered by `meta/llama-3.1-8b-instruct` via [build.nvidia.com](https://build.nvidia.com).
Includes 10 knowledge base documents and 10 ground truth Q&A pairs for evaluation.

---

## Get your NVIDIA API Key

1. Go to https://build.nvidia.com
2. Sign up / log in
3. Click any model → **Get API Key**
4. Key starts with `nvapi-...`
5. You get **1000 free credits** to start

---

## Deploy to Render

1. Push this folder to GitHub
2. Render → **New Web Service** → connect repo
3. Build: `npm install` | Start: `node server.js`
4. Add environment variable: `NVIDIA_API_KEY` = `nvapi-...`
5. Deploy → get your public URL

---

## Model Used

**`meta/llama-3.1-8b-instruct`** — chosen because:
- Best accuracy/speed ratio for RAG on NVIDIA's catalog
- Optimized for instruction-following and context grounding
- Free tier available on build.nvidia.com
- OpenAI-compatible API format

---

## API Reference

### GET /
Health check + server info.

### GET /v1/docs
Lists all 10 documents in the knowledge base.

### GET /v1/ground-truth
Returns all 10 ground truth Q&A pairs for evaluating your RAG system.

```json
{
  "count": 10,
  "ground_truth": [
    {
      "id": "gt_001",
      "question": "What does RAG stand for?",
      "expected_answer": "RAG stands for Retrieval-Augmented Generation.",
      "key_facts": ["Retrieval-Augmented Generation", "combines retrieval with generation"],
      "source_doc_ids": [1]
    }
  ]
}
```

### POST /v1/chat

**Request:**
```json
{
  "message": "What does RAG stand for?",
  "top_k": 3,
  "session_id": "optional"
}
```

**Response (200):**
```json
{
  "reply": "RAG stands for Retrieval-Augmented Generation [Source 1].",
  "sources": [
    { "id": 1, "title": "What is RAG?", "relevance_score": 5.5 }
  ],
  "retrieved_count": 1,
  "model": "meta/llama-3.1-8b-instruct",
  "provider": "NVIDIA build API",
  "latency_ms": 940,
  "session_id": null
}
```

---

## How to Evaluate with Ground Truth

1. Call `GET /v1/ground-truth` to get all 10 test cases
2. For each test case, call `POST /v1/chat` with the `question`
3. Compare `reply` to `expected_answer`
4. Check if all `key_facts` appear in the `reply`
5. Check if the correct `source_doc_ids` appear in `sources`

**Example evaluation script (curl):**
```bash
curl -X POST https://your-url.com/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What does RAG stand for?"}'
```

---

## Ground Truth Q&A Pairs

| ID | Question | Key Facts to Check |
|----|----------|--------------------|
| gt_001 | What does RAG stand for? | Retrieval-Augmented Generation |
| gt_002 | What are the three steps of RAG? | Indexing, Retrieval, Generation |
| gt_003 | Why is RAG better than training data only? | reduces hallucinations, no retraining |
| gt_004 | What is a vector database? | embeddings, similarity search |
| gt_005 | What is chunking? | splitting documents, context window |
| gt_006 | How is semantic search different? | meaning-based, cosine similarity |
| gt_007 | What is an AI agent? | autonomous, multi-step, tools |
| gt_008 | When to use fine-tuning vs RAG? | RAG for dynamic knowledge |
| gt_009 | What is the context window? | tokens, max text, input+output |
| gt_010 | What are embeddings? | numerical, high-dimensional, neural |
