export type GroqFailure = 'missing-key' | 'invalid-key' | 'quota' | 'network' | 'provider';

export class GroqClientError extends Error {
  readonly kind: GroqFailure;
  constructor(kind: GroqFailure) {
    super(kind);
    this.kind = kind;
  }
}

export async function requestGroqDraft(options: {
  key?: string;
  model: string;
  systemPrompt: string;
  text: string;
}): Promise<unknown> {
  const key = options.key?.trim();
  if (!key) throw new GroqClientError('missing-key');

  let response: Response;
  try {
    response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: options.model,
        messages: [
          { role: 'system', content: options.systemPrompt },
          { role: 'user', content: JSON.stringify({ deskripsiTokoh: options.text }) },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
        max_completion_tokens: 1800,
      }),
      signal: AbortSignal.timeout(25000),
    });
  } catch {
    throw new GroqClientError('network');
  }

  if (response.status === 401 || response.status === 403) throw new GroqClientError('invalid-key');
  if (response.status === 429) throw new GroqClientError('quota');
  if (!response.ok) throw new GroqClientError('provider');

  const result = await response.json().catch(() => null);
  if (!result) throw new GroqClientError('provider');
  const content = result?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) throw new GroqClientError('provider');
  return content;
}
