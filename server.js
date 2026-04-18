
import express from "express";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());

const API_KEY = process.env.BIRDEYE_API_KEY;

const headers = {
  "X-API-KEY": API_KEY,
  "x-chain": "solana"
};

const BASE = "https://public-api.birdeye.so";


// NEW TOKENS
app.get("/new", async (req, res) => {
  try {
    const r = await axios.get(`${BASE}/defi/v2/tokens/new_listing`, { headers });
    const tokens = r.data?.data?.tokens || [];

    res.json(tokens.map(t => ({
      ...t,
      risk: calculateRisk(t),
      why: explain(t)
    })));

  } catch (e) {
    res.status(500).json({ error: "new failed" });
  }
});


// TRENDING
app.get("/trending", async (req, res) => {
  try {
    const r = await axios.get(`${BASE}/defi/token_trending`, { headers });
    res.json(r.data?.data || []);
  } catch {
    res.status(500).json({ error: "trending failed" });
  }
});


// PRICE
app.get("/price/:address", async (req, res) => {
  try {
    const r = await axios.get(`${BASE}/defi/price`, {
      params: { address: req.params.address },
      headers
    });

    res.json({ price: r.data?.data?.value || 0 });
  } catch {
    res.status(500).json({ error: "price failed" });
  }
});


// SECURITY
app.get("/security/:address", async (req, res) => {
  try {
    const r = await axios.get(`${BASE}/defi/token_security`, {
      params: { address: req.params.address },
      headers
    });

    res.json(r.data?.data || {});
  } catch {
    res.status(500).json({ error: "security failed" });
  }
});


// RISK ENGINE
function calculateRisk(t) {
  let score = 0;

  score += (t.liquidity || 0) < 100000 ? 30 : 10;
  score += (t.holders || 0) < 500 ? 30 : 10;
  score += (t.volume24h || 0) > 500000 ? 20 : 10;
  score += (t.ageHours || 0) < 24 ? 30 : 5;

  return Math.min(100, score);
}


// EXPLANATION ENGINE
function explain(t) {
  const r = [];

  if ((t.liquidity || 0) < 100000) r.push("Low liquidity");
  if ((t.holders || 0) < 500) r.push("Weak holders");
  if ((t.ageHours || 0) < 24) r.push("Very new token");
  if ((t.volume24h || 0) > 500000) r.push("High speculation");

  return r.length ? r : ["No major risks"];
}


app.listen(3001, () => console.log("Alpha Terminal V2 running"));
