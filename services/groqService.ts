
export interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const queryGroq = async (messages: GroqMessage[]) => {
  const response = await fetch('/api/groq', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to query Groq API');
  }

  const data = await response.json();
  return data.choices[0].message.content;
};
