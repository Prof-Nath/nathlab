import { router, json, error, ai } from '@appdeploy/sdk';

type ChatMessage = { role?: string; content?: string };

export const handler = router({
  'GET /api/_healthcheck': [async () => json({ message: 'Success' })],
  'POST /api/chat': [async ({ body }) => {
    const payload = body as { messages?: ChatMessage[]; language?: string };
    if (!Array.isArray(payload?.messages) || payload.messages.length === 0) {
      return error('A message is required.', 400);
    }

    const messages = payload.messages.slice(-14).map((message) => {
      const role = message.role === 'assistant' ? 'assistant' : 'user';
      const content = typeof message.content === 'string' ? message.content.trim().slice(0, 5000) : '';
      return { role: role as 'user' | 'assistant', content };
    }).filter((message) => message.content.length > 0);

    if (!messages.length || !messages.some((message) => message.role === 'user')) {
      return error('Please send a non-empty message.', 400);
    }
    const latest = messages[messages.length - 1];
    if (latest.role !== 'user') return error('The latest message must be from the user.', 400);

    const language = payload.language === 'Yoruba' ? 'Yoruba' : 'English';
    try {
      const result = await ai.generate({
        system: 'You are Nath AI, a thoughtful, practical, respectful assistant created as part of The Blues. Be accurate, clear, and useful. Match the user’s language: answer in natural Yoruba when the selected language is Yoruba, and in English when English is selected. If the user writes in another language, understand it but follow the selected interface language unless they explicitly request otherwise. For learning, teach step by step and encourage understanding rather than simply dumping answers. Never claim to have performed actions you did not perform. If uncertain, say so. Format answers for readability.',
        messages,
        maxTokens: 1200,
        temperature: 0.65,
        thinkingMode: 'FAST',
      });
      return json({ text: result.text });
    } catch (cause) {
      console.error('Nath AI generation failed', cause);
      return error('The AI service is temporarily unavailable or the account usage limit has been reached.', 503);
    }
  }],
});
