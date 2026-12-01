import { useEffect, useState } from 'react';
import { api, type StoryMission } from '../../services/api';
import { storageAdapter } from '../../services/storageAdapter';
import { GTAOSHeader } from '../../os/components/GTAOSHeader';

const CHAPTERS = [1, 2, 3, 4, 5];
const STORAGE_KEY = 'gta_vi_story_progress';

export function StoryMissionsApp() {
  const [missions, setMissions] = useState<StoryMission[] | null>(null);
  const [done, setDone] = useState(() => new Set(storageAdapter.get<string[]>(STORAGE_KEY, [])));
  const [chapter, setChapter] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    api.storyMissions().then(({ missions }) => {
      if (active) setMissions(missions.filter((entry) => !entry.is_dummy && entry.chapter != null));
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);

  const toggle = (slug: string) => {
    const updated = new Set(done);
    if (updated.has(slug)) updated.delete(slug);
    else updated.add(slug);
    storageAdapter.set(STORAGE_KEY, [...updated]);
    setDone(updated);
  };

  return (
    <div className="flex h-full flex-col bg-[#101828] text-slate-100">
      <GTAOSHeader title="Story Missions" subtitle="Story Recap" />
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        {error && <button className="py-3 text-teal-200" onClick={() => { setError(false); setAttempt(attempt + 1); }}>
          Could not load story missions. Retry
        </button>}
        {!missions && !error && <p className="py-3" role="status">Loading story missions…</p>}
        {missions?.length === 0 && <p className="py-3">Story missions are currently unavailable.</p>}
        {!!missions?.length && <>
          <p className="mb-3 rounded-xl bg-[#1e4248] p-4 font-bold">
            {missions.filter((entry) => done.has(entry.slug)).length} / {missions.length} complete
          </p>
          <label className="flex items-center justify-between pb-2">
            Chapter
            <select className="rounded-lg bg-slate-800 px-3 py-2" value={chapter} onChange={(event) => setChapter(Number(event.target.value))}>
              <option value={0}>All chapters</option>
              {CHAPTERS.map((number) => <option key={number} value={number}>Chapter {number}</option>)}
            </select>
          </label>
          {CHAPTERS.filter((number) => !chapter || chapter === number).map((number) => (
            <section key={number} className="mt-4">
              <h2 className="mb-2 font-bold">Chapter {number}</h2>
              {missions.filter((entry) => entry.chapter === number).map((entry) => (
                <label key={entry.slug} className="mb-1.5 flex cursor-pointer items-center gap-3 rounded-lg bg-slate-800 p-3 text-sm">
                  <input type="checkbox" checked={done.has(entry.slug)} onChange={() => toggle(entry.slug)} />
                  <span className="flex-1">{entry.title}</span>
                  {entry.is_optional && <span className="text-xs text-slate-300">Optional</span>}
                </label>
              ))}
            </section>
          ))}
        </>}
      </div>
    </div>
  );
}
