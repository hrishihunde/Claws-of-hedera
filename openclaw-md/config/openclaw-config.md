# OpenClaw Configuration (LLM Providers)

You can run these agents with any OpenAI-compatible provider. Below are two ready-to-paste configs: one for Moonshot’s Kimi K2.5 (original spec) and one for plain OpenAI (use this if you already have an OpenAI API key).

## Option A – Moonshot `kimi-k2.5`

```json
{
  "agents": {
    "defaults": {
      "model": {
        "primary": "moonshot/kimi-k2.5"
      }
    }
  },
  "models": {
    "providers": {
      "moonshot": {
        "baseUrl": "https://api.moonshot.ai/v1",
        "api": "openai-completions",
        "models": [
          {
            "id": "kimi-k2.5",
            "contextWindow": 256000
          }
        ]
      }
    }
  }
}
```

Set `MOONSHOT_API_KEY=sk-...` in `.env` or `~/.openclaw/env`.

## Option B – OpenAI (recommended if you already have an OpenAI key)

```json
{
  "agents": {
    "defaults": {
      "model": {
        "primary": "openai/gpt-5.1-codex"
      }
    }
  },
  "models": {
    "providers": {
      "openai": {
        "api": "openai",
        "apiKeyEnv": "OPENAI_API_KEY",
        "models": [
          {
            "id": "openai/gpt-5.1-codex",
            "contextWindow": 128000
          }
        ]
      }
    }
  }
}
```

- Export `OPENAI_API_KEY=sk-...` (or place it in `~/.openclaw/env`).
- No other code changes are needed; the skill files remain the same.
