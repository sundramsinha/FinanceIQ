require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const path = require("path");
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const ALLOWED_CATS = [
  "Mutual Funds",
  "Regulation",
  "SIP",
  "Markets",
  "Tax & Funds",
  "Sectors",
  "Fund Types",
  "Banking",
  "Investing",
];
const ALLOWED_DIFF = new Set(["Easy", "Medium", "Hard"]);

const ROOT = path.join(__dirname, "..");
const PORT = parseInt(process.env.PORT || "3000", 10);
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const defaultOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
];
const allowedOrigins =
  process.env.ALLOWED_ORIGINS?.split(",").map((s) => s.trim()).filter(Boolean) ||
  defaultOrigins;

const app = express();
if (process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      cb(null, false);
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  }),
);
app.use(express.json({ limit: "48kb" }));

const quizLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),
  max: parseInt(process.env.RATE_LIMIT_MAX || "20", 10),
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: "Too many quiz generations from this device. Try again later.",
      code: "RATE_LIMIT",
    });
  },
});

function validateQuestions(arr, count) {
  if (!Array.isArray(arr) || arr.length < count) return null;
  const out = [];
  for (const row of arr) {
    if (!row || typeof row.q !== "string") continue;
    const q = row.q.trim();
    if (q.length < 8) continue;
    if (!Array.isArray(row.opts) || row.opts.length !== 4) continue;
    const opts = row.opts.map((o) => String(o).trim()).filter(Boolean);
    if (opts.length !== 4) continue;
    const ans = parseInt(row.ans, 10);
    if (Number.isNaN(ans) || ans < 0 || ans > 3) continue;
    let cat = typeof row.cat === "string" ? row.cat.trim() : "";
    if (!ALLOWED_CATS.includes(cat)) cat = "Investing";
    let diff = typeof row.diff === "string" ? row.diff.trim() : "";
    if (!ALLOWED_DIFF.has(diff)) diff = "Medium";
    const hint =
      typeof row.hint === "string" && row.hint.trim().length > 0
        ? row.hint.trim().slice(0, 220)
        : "Think about how this concept applies in Indian markets.";
    out.push({ q, opts, ans, cat, diff, hint });
    if (out.length >= count) break;
  }
  return out.length === count ? out : null;
}

async function generateWithOpenAI(count) {
  const system = `You write accurate multiple-choice quiz questions about Indian personal finance, stock markets, mutual funds, SEBI/RBI context, tax sections commonly discussed with MFs (e.g. 80C/ELSS at a high level), NSE/BSE, and major indices. 
Return ONLY valid JSON, no markdown. Facts must be correct for India.`;

  const user = `Generate exactly ${count} distinct questions as JSON with this shape:
{"questions":[{"q":"string","opts":["four strings"],"ans":0,"cat":"one of: ${ALLOWED_CATS.join(", ")}","diff":"Easy|Medium|Hard","hint":"short string"}]}
Rules:
- Each question has exactly 4 options; ans is 0-3 index of the correct option.
- Vary categories and difficulties across the set.
- Options should be roughly similar length; one clearly correct answer.
- No duplicate or near-duplicate questions.`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature: 0.7,
      max_tokens: Math.min(4000, 180 * count + 400),
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(90000),
  });

  const rawText = await res.text();
  if (!res.ok) {
    const err = new Error(`OpenAI HTTP ${res.status}`);
    err.detail = rawText.slice(0, 500);
    throw err;
  }

  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error("OpenAI response not JSON");
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("OpenAI missing message content");
  }

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("OpenAI content not valid JSON");
  }

  const questions = parsed.questions;
  const normalized = validateQuestions(questions, count);
  if (!normalized) {
    throw new Error("Model output failed validation");
  }
  return normalized;
}

app.post("/api/quiz", quizLimiter, async (req, res) => {
  if (!OPENAI_API_KEY) {
    return res.status(503).json({
      error: "Quiz API not configured (missing OPENAI_API_KEY).",
      code: "NO_KEY",
    });
  }

  const n = parseInt(req.body?.count, 10);
  const count = Number.isFinite(n) ? Math.min(Math.max(n, 1), 50) : 10;

  try {
    const questions = await generateWithOpenAI(count);
    res.json({ questions, source: "openai" });
  } catch (e) {
    console.error("[api/quiz]", e.message, e.detail || "");
    res.status(502).json({
      error: "Could not generate questions. Try again or use offline questions.",
      code: "GENERATION_FAILED",
    });
  }
});

app.use(express.static(ROOT));

app.use((req, res) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ error: "Not found" });
  }
  res.status(404).send("Not found");
});

app.listen(PORT, () => {
  console.log(`FinanceIQ server http://localhost:${PORT}`);
  if (!OPENAI_API_KEY) {
    console.warn("OPENAI_API_KEY is not set — /api/quiz will return 503.");
  }
});
