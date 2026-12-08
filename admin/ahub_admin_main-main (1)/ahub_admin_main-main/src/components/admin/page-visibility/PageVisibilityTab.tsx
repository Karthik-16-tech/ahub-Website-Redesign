import { usePageVisibility, useUpdatePageVisibility, type PageVisibilityItem } from '@/hooks/useCMS';

type PageConfig = {
  key: string;
  label: string;
};

type GroupConfig = {
  group: string;
  eyebrow: string;
  pages: PageConfig[];
};

const PAGE_GROUPS: GroupConfig[] = [
  {
    group: 'Approach',
    eyebrow: 'Vision & journey',
    pages: [
      { key: 'approach_vision_roadmap', label: 'Vision & Roadmap' },
      { key: 'approach_operational_model', label: 'Operational Model' },
    ],
  },
  {
    group: 'Aspire',
    eyebrow: 'Companies & startups',
    pages: [
      { key: 'aspire_startup_portfolio', label: 'Startup Portfolio' },
      { key: 'aspire_infrastructure', label: 'Infrastructure' },
      { key: 'aspire_partners', label: 'Partners' },
      { key: 'aspire_startup_events', label: 'Startup Events' },
    ],
  },
  {
    group: 'Associate',
    eyebrow: 'Join & connect',
    pages: [
      { key: 'associate_join_us', label: 'Join Us' },
      { key: 'associate_pitch_to_us', label: 'Pitch to Us' },
      { key: 'associate_startup_funding', label: 'Startup Funding' },
    ],
  },
  {
    group: 'Achieve',
    eyebrow: 'Impact & milestones',
    pages: [
      { key: 'achieve_impact', label: 'Impact' },
      { key: 'achieve_rewards', label: 'Rewards & Recognition' },
      { key: 'achieve_reports', label: 'Reports' },
    ],
  },
  {
    group: 'Announcement',
    eyebrow: 'Press & stories',
    pages: [
      { key: 'announcement_press', label: 'Press' },
      { key: 'announcement_case_studies', label: 'Case Studies' },
      { key: 'announcement_events_calendar', label: 'Events Calendar' },
      { key: 'announcement_startup_blogs', label: 'Startup Blogs' },
      { key: 'announcement_event_registration', label: 'Event Registration' },
      { key: 'announcement_startup_registration', label: 'Startup Registration' },
      { key: 'announcement_internship_registration', label: 'Internship Registration' },
    ],
  },
  {
    group: 'About',
    eyebrow: 'Meet the ecosystem',
    pages: [
      { key: 'about_mentors', label: 'Mentors' },
      { key: 'about_board', label: 'Board' },
      { key: 'about_team', label: 'Team' },
    ],
  },
];

function ToggleSwitch({
  checked,
  disabled,
  onChange,
}: {
  checked: boolean;
  disabled: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e75710] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-[#e75710]' : 'bg-slate-200'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

export function PageVisibilityTab() {
  const { data: visibilityData, isLoading, isError } = usePageVisibility();
  const updateMutation = useUpdatePageVisibility();

  const visibilityMap = new Map<string, boolean>();
  if (visibilityData) {
    for (const item of visibilityData) {
      visibilityMap.set(item.page_key, item.is_visible);
    }
  }

  const handleToggle = (pageKey: string, newValue: boolean) => {
    updateMutation.mutate({ pageKey, isVisible: newValue });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#e75710] border-t-transparent" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
        Failed to load page visibility settings. Make sure the backend is running.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-[#e75710]">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Page Visibility</h2>
          <p className="text-sm text-slate-500">Show or hide pages on the public website using the toggle switches below.</p>
        </div>
      </div>

      {updateMutation.isError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Failed to update. Please try again.
        </div>
      )}

      <div className="space-y-6">
        {PAGE_GROUPS.map((group) => (
          <div
            key={group.group}
            className="rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="border-b border-slate-100 px-6 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#e75710]/70">
                {group.eyebrow}
              </p>
              <h3 className="text-base font-semibold text-slate-900">{group.group}</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {group.pages.map((page) => {
                const isVisible = visibilityMap.get(page.key) ?? true;
                const isUpdating =
                  updateMutation.isPending &&
                  (updateMutation.variables as any)?.pageKey === page.key;

                return (
                  <div
                    key={page.key}
                    className="flex items-center justify-between px-6 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-block h-2 w-2 rounded-full ${
                          isVisible ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      />
                      <span className="text-sm font-medium text-slate-700">
                        {page.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-medium ${
                          isVisible ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      >
                        {isVisible ? 'Visible' : 'Hidden'}
                      </span>
                      <ToggleSwitch
                        checked={isVisible}
                        disabled={isUpdating}
                        onChange={(val) => handleToggle(page.key, val)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
