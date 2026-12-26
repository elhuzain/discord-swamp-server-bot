const MODEL = 'gemini-3.5-flash-lite';
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const TIMEOUT_MS = 20_000;

/** Sends text to Gemini and returns its reply. `instructions` tells it how to behave. Throws if the request fails. */
export async function callGemini(instructions: string, input: string): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': process.env.GEMINI_API_KEY ?? '',
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify({
      model: MODEL,
      store: false,
      system_instruction: instructions,
      input,
      generation_config: { thinking_level: 'low' },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Gemini error ${response.status}: ${await response.text()}`);

  const { steps } = await response.json();
  const output = steps.find((step: { type: string }) => step.type === 'model_output');
  return output.content[0].text;
}
