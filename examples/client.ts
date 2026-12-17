// Minimal client for the stateless Web Is Wild endpoint. Each request ends
// with one JSON-RPC response, either JSON or a single server-sent event.
export type Match = { id: string; title: string; description: string; url: string };
export const endpoint = 'https://webiswild.com/mcp';

export async function searchProjects(query: string, url = endpoint): Promise<Match[]> {
  query = query.trim();
  if (!query || query.length > 300) throw Error('Enter a question of 1 to 300 characters.');
  const signal = AbortSignal.timeout(15000);
  const headers = new Headers({Accept: 'application/json, text/event-stream', 'Content-Type': 'application/json'});
  async function send(method: string, params: object, id?: number) {
    const response = await fetch(url, {
      method: 'POST', headers, signal, redirect: 'error',
      body: JSON.stringify({jsonrpc: '2.0', id, method, params})
    });
    if (response.status === 429) throw Error('Too many searches. Please try again in a minute.');
    if (!response.ok) throw Error('Web Is Wild is unavailable. Try again shortly.');
    if (id === undefined) return;
    const text = await response.text();
    const data = response.headers.get('content-type')?.includes('text/event-stream')
      ? text.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5)).join('\n')
      : text;
    const reply = JSON.parse(data);
    if (reply.id !== id || reply.error || !reply.result || reply.result.isError) throw Error('Search failed. Please try again.');
    return reply.result;
  }
  const init = await send('initialize', {
    protocolVersion: '2025-11-25', capabilities: {},
    clientInfo: {name: 'web-is-wild-demo', version: '1.0.0'}
  }, 0);
  headers.set('MCP-Protocol-Version', init.protocolVersion);
  await send('notifications/initialized', {});
  const answer = await send('tools/call', {name: 'search', arguments: {query}}, 1);
  const results: Match[] = answer.structuredContent?.results;
  if (!Array.isArray(results) || !results.every(item => item && typeof item.title === 'string'
      && typeof item.description === 'string' && /^[a-z0-9-]+$/.test(item.id)
      && item.url === 'https://webiswild.com/play/' + item.id)) {
    throw Error('Invalid project response.');
  }
  return results;
}
