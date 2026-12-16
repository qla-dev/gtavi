import React from 'react';
import { ChevronRight, ListChecks, Map } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { GTAOSAppIcon } from '../components/GTAOSAppIcon';
import type { AppId } from '../../types';

const APPS: { id: AppId; name: string }[] = [
  { id: 'contacts', name: 'Messages' },
  { id: 'snapmatic', name: 'Camera' },
  { id: 'social', name: 'Community' },
  { id: 'news', name: 'News' },
  { id: 'settings', name: 'Settings' },
];

export function Launcher() {
  const launchApp = useOSStore((state) => state.launchApp);
  const wallpaper = useOSStore((state) => state.wallpaper);
  const lockPhone = useOSStore((state) => state.lockPhone);
  return (
    <div className="h-full overflow-y-auto bg-[#101828] bg-cover bg-center" style={{ backgroundImage: `url(${wallpaper})` }}>
      <div className="min-h-full bg-[#101828bb] px-5 py-8 text-slate-100">
        <button type="button" onClick={() => launchApp('checklist')}
          className="flex w-full items-center gap-3 rounded-[18px] border border-[#457275] bg-[#1e4248] p-4 text-left">
          <ListChecks size={23} aria-hidden="true" />
          <span className="flex-1"><strong className="block">Reminders</strong><span className="text-sm text-teal-100">Story missions</span></span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        <div className="grid grid-cols-4 justify-items-center gap-y-5 py-6">
          {APPS.map((app) => <GTAOSAppIcon key={app.id} id={app.id} name={app.name} size={52} onClick={() => launchApp(app.id)} />)}
        </div>
        <div className="flex items-center justify-between gap-2">
          <button className="flex items-center gap-2 py-3 text-sm font-semibold text-teal-100" onClick={() => launchApp('maps')}>
            <Map size={19} aria-hidden="true" /> Leonida map <ChevronRight size={15} aria-hidden="true" />
          </button>
          <button className="py-3 text-sm text-slate-200" onClick={lockPhone}>Lock phone</button>
        </div>
      </div>
    </div>
  );
}
