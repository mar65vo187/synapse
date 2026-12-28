# Sessions

One file per question: `sessions/<id>.json`.

```json
{
  "id": "example",
  "question": "…",
  "turns": []
}
```

`turns` follows `schema/message.schema.json` in seat order. This folder starts empty on purpose — do not commit invented model output.
