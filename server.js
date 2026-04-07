const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// ── Config ─────────────────────────────────────────────────────
const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
const NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1";
const NVIDIA_MODEL = "meta/llama-3.1-8b-instruct"; // Best for RAG on build.nvidia.com

// ── Knowledge Base ─────────────────────────────────────────────
const knowledgeBase = [
  {
    id: 1,
    title: "What is RAG?",
    content: "RAG stands for Retrieval-Augmented Generation. It is a technique that combines information retrieval with language model generation. Instead of relying purely on a model's training data, RAG first retrieves relevant documents from a knowledge base, then passes them as context to the language model to generate an accurate, grounded answer.",
  },
  {
    id: 2,
    title: "How does RAG work?",
    content: "RAG works in three steps: (1) Indexing — documents are split into chunks and stored. (2) Retrieval — when a query comes in, the most relevant chunks are fetched using keyword or semantic search. (3) Generation — the retrieved chunks are passed as context to an LLM, which generates a final answer grounded in the retrieved content.",
  },
  {
    id: 3,
    title: "Benefits of RAG",
    content: "RAG reduces hallucinations by grounding responses in real documents. It allows models to access up-to-date or private information without retraining. It is cost-effective compared to fine-tuning and provides source traceability — you can show users exactly which document the answer came from.",
  },
  {
    id: 4,
    title: "What is a vector database?",
    content: "A vector database stores data as high-dimensional numerical vectors called embeddings. These embeddings capture semantic meaning, so similar concepts are close together in vector space. Vector databases enable fast similarity search — finding documents that are semantically similar to a query, even if they don't share exact keywords.",
  },
  {
    id: 5,
    title: "What are embeddings?",
    content: "Embeddings are numerical representations of text in a high-dimensional space. They are created by neural networks and capture semantic meaning — words or sentences with similar meanings have embeddings that are close together. In RAG systems, both documents and queries are converted to embeddings to find relevant matches.",
  },
  {
    id: 6,
    title: "What is chunking in RAG?",
    content: "Chunking is the process of splitting large documents into smaller pieces before indexing them. Smaller chunks are easier to retrieve precisely and fit better into an LLM's context window. Common strategies include fixed-size chunks, sentence-level chunks, and paragraph-level chunks.",
  },
  {
    id: 7,
    title: "What is semantic search?",
    content: "Semantic search finds documents based on meaning rather than exact keyword matches. It converts both the query and the documents into embeddings, then finds documents whose embeddings are closest to the query embedding using cosine similarity or dot product distance.",
  },
  {
    id: 8,
    title: "What is an AI agent?",
    content: "An AI agent is a system that uses a language model to autonomously plan and execute multi-step tasks. Agents can use tools like web search, code execution, and APIs. Unlike simple chatbots, agents can reason, decide which tools to call, and loop until a task is complete.",
  },
  {
    id: 9,
    title: "What is the context window?",
    content: "The context window is the maximum amount of text (measured in tokens) that a language model can process in a single request. It includes both the input and the output. Larger context windows allow more retrieved documents to be passed to the model.",
  },
  {
    id: 10,
    title: "RAG vs Fine-tuning",
    content: "RAG is better for dynamic or private knowledge that changes frequently, as it doesn't require retraining. Fine-tuning is better for teaching a model a specific style or skill. RAG is cheaper and faster to update; fine-tuning produces more fluent domain-specific responses.",
  },
];

// ── Ground Truth (for evaluation) ─────────────────────────────
const groundTruth = [
  {
    id: "gt_001",
    question: "What does RAG stand for?",
    expected_answer: "RAG stands for Retrieval-Augmented Generation.",
    key_facts: ["Retrieval-Augmented Generation", "combines retrieval with generation"],
    source_doc_ids: [1],
  },
  {
    id: "gt_002",
    question: "What are the three steps of RAG?",
    expected_answer: "RAG works in three steps: Indexing (documents are stored), Retrieval (relevant chunks are fetched), and Generation (the LLM generates an answer using retrieved context).",
    key_facts: ["Indexing", "Retrieval", "Generation"],
    source_doc_ids: [2],
  },
  {
    id: "gt_003",
    question: "Why is RAG better than relying only on the model's training data?",
    expected_answer: "RAG reduces hallucinations by grounding responses in real documents, allows access to up-to-date or private information without retraining, and provides source traceability.",
    key_facts: ["reduces hallucinations", "up-to-date information", "no retraining needed", "source traceability"],
    source_doc_ids: [3],
  },
  {
    id: "gt_004",
    question: "What is a vector database?",
    expected_answer: "A vector database stores data as high-dimensional numerical vectors called embeddings, enabling fast similarity search to find semantically similar documents.",
    key_facts: ["high-dimensional vectors", "embeddings", "similarity search", "semantic meaning"],
    source_doc_ids: [4],
  },
  {
    id: "gt_005",
    question: "What is chunking?",
    expected_answer: "Chunking is splitting large documents into smaller pieces before indexing them, so they fit in the LLM context window and can be retrieved more precisely.",
    key_facts: ["splitting documents", "smaller pieces", "context window", "retrieval precision"],
    source_doc_ids: [6],
  },
  {
    id: "gt_006",
    question: "How is semantic search different from keyword search?",
    expected_answer: "Semantic search finds documents based on meaning using embeddings and cosine similarity, rather than exact keyword matches.",
    key_facts: ["meaning-based", "embeddings", "cosine similarity", "not keyword matching"],
    source_doc_ids: [7],
  },
  {
    id: "gt_007",
    question: "What is an AI agent?",
    expected_answer: "An AI agent is a system that uses a language model to autonomously plan and execute multi-step tasks using tools like web search and code execution.",
    key_facts: ["autonomous", "multi-step tasks", "tools", "reasoning"],
    source_doc_ids: [8],
  },
  {
    id: "gt_008",
    question: "When should you use fine-tuning instead of RAG?",
    expected_answer: "Fine-tuning is better when you need to teach the model a specific style, format, or skill. RAG is preferred for dynamic or frequently changing knowledge.",
    key_facts: ["specific style", "skill", "RAG for dynamic knowledge", "fine-tuning for fluency"],
    source_doc_ids: [10],
  },
  {
    id: "gt_009",
    question: "What is the context window of an LLM?",
    expected_answer: "The context window is the maximum amount of text in tokens that a model can process in one request, including both input and output.",
    key_facts: ["tokens", "maximum text", "input and output", "single request"],
    source_doc_ids: [9],
  },
  {
    id: "gt_010",
    question: "What are embeddings?",
    expected_answer: "Embeddings are numerical representations of text in a high-dimensional space created by neural networks, where similar meanings are placed close together.",
    key_facts: ["numerical representations", "high-dimensional", "neural networks", "semantic proximity"],
    source_doc_ids: [5],
  },
];

// ── Retrieval ──────────────────────────────────────────────────
function tokenize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(Boolean);
}

function scoreDoc(doc, queryTokens) {
  const docText = (doc.title + " " + doc.content).toLowerCase();
  let score = 0;
  for (const token of queryTokens) {
    score += (docText.match(new RegExp(`\\b${token}\\b`, "g")) || []).length;
    if (docText.includes(token)) score += 0.5;
  }
  return score;
}

function retrieve(query, topK = 3) {
  const tokens = tokenize(query);
  return knowledgeBase
    .map((doc) => ({ ...doc, score: scoreDoc(doc, tokens) }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

// ── LLM Call (NVIDIA build API) ────────────────────────────────
async function callNvidia(systemPrompt, userPrompt) {
  const res = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${NVIDIA_API_KEY}`,
    },
    body: JSON.stringify({
      model: NVIDIA_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 512,
      temperature: 0.2,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`NVIDIA API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

// ── Routes ─────────────────────────────────────────────────────

app.get("/", (req, res) => {
  res.json({
    name: "RAGBot API",
    version: "2.0.0",
    model: NVIDIA_MODEL,
    provider: "NVIDIA build API (integrate.api.nvidia.com)",
    knowledge_base_size: knowledgeBase.length,
    ground_truth_count: groundTruth.length,
    endpoints: ["POST /v1/chat", "GET /v1/docs", "GET /v1/ground-truth"],
  });
});

// List knowledge base documents
app.get("/v1/docs", (req, res) => {
  res.json({
    count: knowledgeBase.length,
    documents: knowledgeBase.map(({ id, title }) => ({ id, title })),
  });
});

// Return all ground truth Q&A pairs for evaluation
app.get("/v1/ground-truth", (req, res) => {
  res.json({
    count: groundTruth.length,
    description: "Use these question/expected_answer pairs to evaluate RAG accuracy. Compare the 'reply' from POST /v1/chat against 'expected_answer' and check if 'key_facts' appear in the response.",
    ground_truth: groundTruth,
  });
});

// Main RAG chat endpoint
app.post("/v1/chat", async (req, res) => {
  const { message, top_k = 3, session_id } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Field 'message' is required." });
  }

  if (!NVIDIA_API_KEY) {
    return res.status(500).json({ error: "NVIDIA_API_KEY environment variable not set." });
  }

  // Step 1: Retrieve relevant docs
  const retrieved = retrieve(message, top_k);

  // Step 2: Build context
  const context = retrieved.length > 0
    ? retrieved.map((d, i) => `[Source ${i + 1}: ${d.title}]\n${d.content}`).join("\n\n")
    : "No relevant documents found in the knowledge base.";

  // Step 3: Call NVIDIA LLM
  try {
    const start = Date.now();

    const systemPrompt = `You are a precise RAG assistant. Answer questions strictly based on the provided context documents.
If the context does not contain enough information, say "I don't have enough information in my knowledge base to answer this."
Be concise. Cite the source number (e.g. [Source 1]) when you use it.`;

    const userPrompt = `Context:\n${context}\n\nQuestion: ${message}`;

    const reply = await callNvidia(systemPrompt, userPrompt);
    const latency = Date.now() - start;

    res.json({
      reply,
      sources: retrieved.map(({ id, title, score }) => ({
        id,
        title,
        relevance_score: parseFloat(score.toFixed(2)),
      })),
      retrieved_count: retrieved.length,
      model: NVIDIA_MODEL,
      provider: "NVIDIA build API",
      latency_ms: latency,
      session_id: session_id || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "LLM call failed", detail: err.message });
  }
});

// ── Start ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`RAGBot v2 running on port ${PORT} | model: ${NVIDIA_MODEL}`);
});
