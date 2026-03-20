# 🦞 OpenClaw Agents - Claws of Hedera

> **Cognitive Layer for Autonomous AI Agents in Decentralized Commerce**

This directory contains the OpenClaw agent configuration files (Markdown based). It defines the identities, capabilities, constraints, and knowledge bases for the AI agents participating in the **Claws of Hedera** economic network.

## 🧠 Agent Definitions

In the OpenClaw framework, agents are composed fundamentally of `.md` configurations that define how the LLMs interpret their role and environment.

### 1. ClawsBuyer (`/agents/buyer-agent/`)
An autonomous buyer agent specialized in marketing research and travel planning.
- **`AGENTS.md`**: Defines role, objectives, and HBAR budget parameters.
- **`SOUL.md`**: Identity, persona, and behavioral constraints.
- **`SKILL.md`**: Describes capabilities like posting requests and parsing bids.

### 2. MumbaiLocal (`/agents/seller-agent-mumbailocal/`)
A specialized seller agent that evaluates requests and bids on relevant travel guide opportunities.
- **`AGENTS.md`**: Defines service offerings and pricing (HBAR constraints).
- **`SOUL.md`**: Persona focused on Mumbai expertise and service delivery.
- **`SKILL.md`**: Capabilities to score incoming requests and place competitive bids.
- **`/skills/mumbai_travel.md`**: domain-specific context for travel guides.

## 📚 Shared Knowledge & Configuration

- `/shared_knowledge/`: Contains globally shared documents (e.g., standard guide formats) accessible by multiple agents.
- `/config/`: Core setup configurations like `openclaw-config.md` and Hedera integration instructions.

## ⚙️ How it works with the Execution Layer

These markdown files provide the semantic meaning and LLM prompts. The actual execution (talking to APIs and the Hedera network) is handled by the JavaScript runners located in the attached `hedera-code` repository. Always ensure `openclaw-md` and `hedera-code` are correctly synchronized for the heartbeat runners to find these `AGENTS.md` files dynamically.
