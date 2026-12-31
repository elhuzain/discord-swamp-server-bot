// Without a rating, the API also returns more mature questions, such as PG13.
const TRUTH_URL = 'https://api.truthordarebot.xyz/v1/truth?rating=pg';
const WOULD_YOU_RATHER_URL = 'https://api.truthordarebot.xyz/api/wyr?rating=pg';
const TIMEOUT_MS = 10_000;

export interface Question {
  id: string;
  /** In English. */
  question: string;
}

/** Fetches a random open question. Throws if the request fails. */
export function fetchTruth(): Promise<Question> {
  return fetchQuestion(TRUTH_URL);
}

/** Fetches a random "would you rather" question. Throws if the request fails. */
export function fetchWouldYouRather(): Promise<Question> {
  return fetchQuestion(WOULD_YOU_RATHER_URL);
}

async function fetchQuestion(url: string): Promise<Question> {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Truth or Dare API error ${response.status}: ${await response.text()}`);

  const { id, question } = await response.json();
  if (typeof id !== 'string' || typeof question !== 'string') {
    throw new Error('Truth or Dare API returned an unexpected response');
  }
  return { id, question };
}
