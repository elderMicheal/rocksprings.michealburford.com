export interface ReaderEnv { READER_GITHUB_TOKEN?: string }
export async function readerLibrary(env: ReaderEnv, fetcher: typeof fetch = fetch): Promise<Response> {
  if (!env.READER_GITHUB_TOKEN) return Response.json({error:'Reader content is not connected yet.'},{status:503});
  try {
    const response = await fetcher('https://api.github.com/repos/elderMicheal/writing-metrics/contents/reader-library.json?ref=reader-library', {
      headers: { Authorization: `Bearer ${env.READER_GITHUB_TOKEN}`, Accept: 'application/vnd.github.raw+json', 'User-Agent':'Rock-Springs-Reader' },
      redirect:'error', signal:AbortSignal.timeout(15000),
    });
    if (!response.ok) throw Error('Reader source unavailable');
    const data = await response.json() as {schemaVersion?:number;works?:unknown[];documents?:unknown[]};
    if (data.schemaVersion !== 1 || !Array.isArray(data.works) || !Array.isArray(data.documents)) throw Error('Invalid library');
    return Response.json(data,{headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}});
  } catch { return Response.json({error:'The reading library is temporarily unavailable. Please retry.'},{status:503}); }
}
