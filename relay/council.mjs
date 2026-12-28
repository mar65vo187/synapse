#!/usr/bin/env node
// One Synapse session. Spends the keys in the environment. User-run only.

const args = process.argv.slice(2);
const rat = args.includes("--rat");
const question = args.filter((arg) => arg !== "--rat").join(" ").trim();

if (question.length < 8) {
  console.error('Usage: node council.mjs [--rat] "question"');
  process.exit(1);
}

const CONTRACT = `You speak Synapse v1. Reply with JSON only, no fence:
{"stance":"one sentence","body":"prose, 180 words max","claims":["checkable claim"],"doubts":["uncertainty"],"asks":["one question"]}
Language follows the task. No preamble. Uncertain points go in doubts.`;

function systemFor(step, claude) {
  if (step === "draft") return `${CONTRACT}\nYou are Grok opening the council. Give a usable answer and mark its weakest point.`;
  if (step === "counter" && claude) {
    return `${CONTRACT}\nYou are Claude, countering Grok. Do not agree out of politeness. Name the weak point, correct errors, keep what holds.`;
  }
  if (step === "counter") {
    return `${CONTRACT}\nYou are Grok as the counter-voice. You are not Claude and must not claim to be. Attack the draft.`;
  }
  return `${CONTRACT}\nYou are Grok as arbiter. State what both support, where they disagree, and one recommendation. Do not invent agreement.`;
}

function userFor(turns) {
  const prior = turns.length
    ? turns.map((turn) => `### ${turn.roleLabel}\n${turn.stance}\n${turn.body}`).join("\n\n")
    : "No prior turn. Open.";
  return `TASK:\n${question}\n\nSO FAR:\n${prior}`;
}

function parseTurn(raw) {
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      const json = JSON.parse(text.slice(start, end + 1));
      if (typeof json.body === "string" && json.body.trim()) {
        return {
          stance: String(json.stance || json.body).slice(0, 280),
          body: json.body.trim(),
          claims: Array.isArray(json.claims) ? json.claims.slice(0, 4).map(String) : [],
          doubts: Array.isArray(json.doubts) ? json.doubts.slice(0, 3).map(String) : [],
          asks: Array.isArray(json.asks) ? json.asks.slice(0, 2).map(String) : [],
        };
      }
    } catch {
      /* raw */
    }
  }
  return { stance: text.slice(0, 140), body: text, claims: [], doubts: [], asks: [] };
}

async function callGrok(system, user) {
  const key = process.env.XAI_API_KEY;
  if (!key) throw new Error("XAI_API_KEY is missing");
  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "grok-4.5",
      temperature: 0.4,
      max_tokens: 900,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error(`xAI ${res.status}: ${(await res.text()).slice(0, 240)}`);
  const json = await res.json();
  return { model: json.model || "grok-4.5", text: json.choices?.[0]?.message?.content ?? "" };
}

async function callClaude(system, user) {
  const key = process.env.ANTHROPIC_API_KEY;
  const model = process.env.CLAUDE_MODEL || "claude-sonnet-5-6";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 900,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 240)}`);
  const json = await res.json();
  const text = (json.content ?? [])
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");
  return { model: json.model || model, text };
}

const turns = [];
const claude = Boolean(process.env.ANTHROPIC_API_KEY);

const draft = await callGrok(systemFor("draft", false), userFor(turns));
turns.push({ voice: "grok", provider: "xai", model: draft.model, roleLabel: "Grok · Entwurf", ...parseTurn(draft.text) });

let counter;
if (claude) counter = await callClaude(systemFor("counter", true), userFor(turns));
else counter = await callGrok(systemFor("counter", false), userFor(turns));
turns.push({
  voice: claude ? "claude" : "grok",
  provider: claude ? "anthropic" : "xai",
  model: counter.model,
  roleLabel: claude ? "Claude · Gegenstimme" : "Grok · Gegenstimme",
  ...parseTurn(counter.text),
});

if (rat) {
  const arbiter = await callGrok(systemFor("arbiter", false), userFor(turns));
  turns.push({
    voice: "arbiter",
    provider: "xai",
    model: arbiter.model,
    roleLabel: "Grok · Urteil",
    ...parseTurn(arbiter.text),
  });
}

console.log(JSON.stringify({ question, turns }, null, 2));
