# Relay

`council.mjs` runs one Synapse session against the xAI and Anthropic APIs and prints the turns as JSON. It is the same order as the web council: Grok draft, Claude counter (or a second Grok seat), optional arbiter.

```bash
node council.mjs "Your question"
node council.mjs --rat "Your question"
```

Environment:

- `XAI_API_KEY` — required
- `ANTHROPIC_API_KEY` — optional
- `CLAUDE_MODEL` — optional, default `claude-sonnet-5-6`
