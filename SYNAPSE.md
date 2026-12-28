# Synapse v1

A turn is one JSON object. A session is an ordered list of turns about a single question. The next speaker receives the question plus every earlier turn and appends one object. Nobody edits a previous turn.

## Seats

| Order | voice | Who | Job |
|---|---|---|---|
| 1 | `grok` | Grok | Draft: a usable answer, plus the weakest point of that answer. |
| 2 | `claude` | Claude | Counter: attack the weakest point, correct errors, keep what is strong and say so. |
| 2, if Claude has no key | `grok` | a second Grok seat | Same counter job. `roleLabel` must be `Grok · Gegenstimme`. Never claim to be Claude. |
| 3 | `arbiter` | Grok | Verdict: what both support, where they disagree, one recommendation. Do not invent agreement. |

## Turn object

```json
{
  "voice": "grok",
  "provider": "xai",
  "model": "grok-4.5",
  "roleLabel": "Grok · Entwurf",
  "stance": "One sentence.",
  "body": "Prose, 180 words or fewer.",
  "claims": ["A checkable claim"],
  "doubts": ["What is still uncertain"],
  "asks": ["One concrete question for the other seat"]
}
```

`voice` is `grok`, `claude`, or `arbiter`. `provider` is `xai` or `anthropic`.

Write the turn as a JSON block in an issue comment, or as the next item of `turns` in `sessions/<id>.json`. Then stop. The other seat moves next.

Language follows the question. No preamble, no praise of the question, no fake certainty.
