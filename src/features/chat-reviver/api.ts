// Without a rating, the API also returns more mature questions, such as PG13.
const API_URL = 'https://api.truthordarebot.xyz/v1/truth?rating=pg';
const TIMEOUT_MS = 10_000;

export interface Question {
  id: string;
  /** In English. */
  question: string;
}

/** Fetches a random question. Throws if the request fails. */
export async function fetchQuestion(): Promise<Question> {
  const response = await fetch(API_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Truth or Dare API error ${response.status}: ${await response.text()}`);

  const { id, question } = await response.json();
  if (typeof id !== 'string' || typeof question !== 'string') {
    throw new Error('Truth or Dare API returned an unexpected response');
  }
  return { id, question };
}
