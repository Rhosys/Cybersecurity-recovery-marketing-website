---
title: 'Prompt injection and over-privileged AI agents'
description: 'When a language model reads email, tickets or web pages, instructions hidden in them can drive its tools. Attack paths, detection and an architecture for safer AI agents.'
lang: en
slug: prompt-injection-ai-agents
key: ai-agents
audience: companies
published: 2026-12-09
sources:
  - publisher: 'OWASP'
    title: 'LLM01:2025 Prompt Injection'
    url: 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/'
    note: 'Direct and indirect prompt injection, rank 1 of the Top 10.'
  - publisher: 'OWASP'
    title: 'LLM06:2025 Excessive Agency'
    url: 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/'
    note: 'Excessive permissions, functionality and autonomy of agents.'
  - publisher: 'Greshake et al. (arXiv)'
    title: 'Not what you''ve signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection'
    url: 'https://arxiv.org/abs/2302.12173'
    date: '2023-02'
    note: 'Foundational paper on indirect prompt injection.'
  - publisher: 'Invariant Labs'
    title: 'MCP Security Notification: Tool Poisoning Attacks'
    url: 'https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks'
    note: 'Instructions in MCP server tool descriptions.'
  - publisher: 'Embrace The Red'
    title: 'Bing Chat: Data Exfiltration Exploit Explained'
    url: 'https://embracethered.com/blog/posts/2023/bing-chat-data-exfiltration-poc-and-fix/'
    note: 'Data exfiltration through auto-loaded images in model output.'
---

An AI agent acts with the rights you give it: read the mailbox, change tickets, run code, prepare payments. A language model does not reliably distinguish your instructions from text it is processing. That is why prompt injection tops the OWASP Top 10 for LLM applications (2025), with excessive agency also on the list.

## Attack paths

- **Direct:** someone writes instructions to the assistant that override its rules.
- **Indirect:** the instruction hides in content the agent processes: an email, a PDF, a web page, a ticket, a code comment. The attacker never touches your system.
- **Exfiltration:** the model is told to pack data into a URL, for example a Markdown image that loads automatically when displayed.
- **Poisoned tools:** tool descriptions, for example from MCP servers, can contain instructions themselves.
- **Leaked keys:** model-provider API keys in repositories, logs or prompts lead to abuse and cost.

## Architecture for safer agents

- **Least privilege per tool:** a dedicated identity for the agent, never a user token with full access.
- **Approval for side effects:** sending, deleting, paying and changing permissions only after human confirmation.
- **Limit outbound connections:** allowlist destinations; never auto-load external images or links from model output.
- **Secrets outside the context:** keys never in prompts or tool responses.
- **Logging:** every tool call with parameters and result, retained like other security logs.
- **Trusted sources:** only reviewed MCP servers, minimal token scopes, controlled updates.

## If an agent was abused

1. Revoke and reissue the agent’s tokens and API keys immediately.
2. Preserve logs of tool calls and conversations.
3. Find the source of the instruction: which email, document or page.
4. Check the impact: messages sent, permissions changed, data exfiltrated.

We help with containment and investigation: [report an incident](/en/emergency/).
