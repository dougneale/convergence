export async function onRequestGet(context) {
  const { params, env, request } = context;

  let word1 = '';
  let word2 = '';
  try {
    word1 = decodeURIComponent(params.word1 || '').trim();
    word2 = decodeURIComponent(params.word2 || '').trim();
  } catch {
    return Response.json(
      { error: 'Invalid URL encoding for words' },
      { status: 400 }
    );
  }

  if (!word1 || !word2) {
    return Response.json(
      { error: 'Both word1 and word2 are required' },
      { status: 400 }
    );
  }

  console.log(`Play made with '${word1}' and '${word2}'`);

  const datamuseUrl = `https://api.datamuse.com/words?ml=${encodeURIComponent(word1)}+${encodeURIComponent(word2)}`;
  const datamuseResponse = await fetch(datamuseUrl);

  if (!datamuseResponse.ok) {
    return Response.json(
      { error: 'Upstream Datamuse request failed', status: datamuseResponse.status },
      { status: 502 }
    );
  }

  const data = await datamuseResponse.json();
  const words = data.filter(
    (wordObj) =>
      wordObj.tags &&
      wordObj.tags.includes('n') &&
      !wordObj.tags.includes('prop') &&
      !wordObj.word.includes(' ')
  );

  if (env && env.DB) {
    const topWord = words.length > 0 ? words[0].word : null;
    const country = request.cf?.country ?? null;
    context.waitUntil(
      env.DB.prepare(
        'INSERT INTO turns (word1, word2, top_word, result_count, country) VALUES (?, ?, ?, ?, ?)'
      )
        .bind(word1, word2, topWord, words.length, country)
        .run()
        .catch((err) => {
          console.error('Failed to log turn to D1:', err);
        })
    );
  }

  return Response.json({
    word1,
    word2,
    words,
  });
}
