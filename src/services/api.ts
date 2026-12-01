const API_URL = 'https://qla.dev/gta-vi-ai-companion/endpoints/api';

export type StoryMission = { slug: string; title: string; chapter: number | null; is_dummy: boolean; is_optional: boolean };
export type LeonidaMap = {
  size: number;
  pins: { id: string; name: string; kind: string; x: number; y: number; area: string; type: string }[];
  categories: { key: string; name: string; colour: string; group: string }[];
  source: { name: string; url: string; license: string; licenseUrl: string };
};

async function request<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'omit',
  });

  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }

  return res.json();
}

export const api = {
  storyMissions: () => request<{ missions: StoryMission[] }>('/missions'),
  map: () => request<LeonidaMap>('/map'),
  mapImage: `${API_URL}/map/basemap`,
  health: () => request<{ status: string; database: { connected: boolean } }>('/health'),

  aiChat: (message: string, history: { role: string; content: string }[] = []) =>
    request<{ reply: string; source: string }>('/ai/chat', { message, history }),

  loadState: (deviceId: string) =>
    request<{ exists: boolean; state: Record<string, unknown> | null }>('/state/load', { device_id: deviceId }),

  saveState: (deviceId: string, state: Record<string, unknown>) =>
    request<{ saved: boolean }>('/state/save', { device_id: deviceId, state }),
};
