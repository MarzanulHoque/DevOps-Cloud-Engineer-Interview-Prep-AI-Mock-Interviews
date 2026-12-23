// Data loader for the self-contained web app (fetches ./data/*.json relative to app/index.html).

export const DATA_FILES = Object.freeze({
  curriculum: './data/curriculum.json',
  flashcards: './data/flashcards.json',
  mockInterviews: './data/mock-interviews.json',
  cheatsheets: './data/cheatsheets.json',
  syllabusAnswers: './data/syllabus-answers.json',
});

export const OPTIONAL_DATA_FILES = Object.freeze({
  audioReels: './data/audio-reels.json',
  labs: './data/labs.json',
});

function createDataError(code, message, extra = {}) {
  const err = new Error(message);
  err.code = code;
  Object.assign(err, extra);
  return err;
}

async function fetchJson(key, url) {
  let response;
  try {
    response = await fetch(url, { cache: 'no-cache' });
  } catch (cause) {
    throw createDataError(
      'NETWORK_ERROR',
      `Could not load ${key} (${url}). Make sure the local HTTP server is serving the app/ folder.`,
      { key, url, cause }
    );
  }

  if (!response.ok) {
    throw createDataError(
      'FETCH_ERROR',
      `Failed to load ${key} (${url}): HTTP ${response.status} ${response.statusText}`.trim(),
      { key, url, status: response.status }
    );
  }

  try {
    return await response.json();
  } catch (cause) {
    throw createDataError(
      'PARSE_ERROR',
      `Invalid JSON in ${key} (${url}): ${cause.message}`,
      { key, url, cause }
    );
  }
}

/**
 * Loads all 5 JSON datasets in parallel relative to app/index.html.
 * Throws Error with code 'FILE_PROTOCOL' if opened directly via file://.
 * @returns {Promise<{ curriculum: any, flashcards: any, mockInterviews: any, cheatsheets: any, syllabusAnswers: any }>}
 */
export async function loadAllData() {
  if (typeof window !== 'undefined' && window.location?.protocol === 'file:') {
    throw createDataError(
      'FILE_PROTOCOL',
      'This app cannot load JSON datasets directly over file:// due to browser security restrictions. ' +
      'Serve the app/ directory over HTTP using one of:\n' +
      '  npx serve app\n' +
      '  python -m http.server 8000 --directory app'
    );
  }

  const entries = await Promise.all(
    Object.entries(DATA_FILES).map(async ([key, url]) => [key, await fetchJson(key, url)])
  );

  const optionalEntries = await Promise.all(
    Object.entries(OPTIONAL_DATA_FILES).map(async ([key, url]) => {
      try {
        return [key, await fetchJson(key, url)];
      } catch {
        return [key, { version: 1, count: 0, reels: {} }];
      }
    })
  );

  return Object.fromEntries([...entries, ...optionalEntries]);
}
