import React, { useState, useMemo } from 'react';
import { Writeup, getPrimaryCategory, getAllCategories, formatWriteupDate, sortByNewest } from '../types';
import { Calendar, AlertTriangle } from 'lucide-react';

interface RecentWriteupsTableProps {
  writeups: Writeup[];
  onSelectWriteup: (writeup: Writeup) => void;
  onViewAll: () => void;
}

const RECENT_LIMIT = 8;

export const RecentWriteupsTable: React.FC<RecentWriteupsTableProps> = ({
  writeups,
  onSelectWriteup,
  onViewAll
}) => {
  const [activeFilter, setActiveFilter] = useState<string>('All');

  // Always sort dynamically from newest to oldest using datetime / date / code
  const sortedWriteups = useMemo(() => sortByNewest(writeups), [writeups]);

  // Dynamically derive filter tabs from existing writeups
  const filterTabs = useMemo(() => {
    const dynamicCategories = Array.from(
      new Set(sortedWriteups.map(w => getPrimaryCategory(w)).filter(Boolean))
    ).slice(0, 4);
    return ['All', ...dynamicCategories];
  }, [sortedWriteups]);

  const effectiveFilter = filterTabs.includes(activeFilter) ? activeFilter : 'All';

  const filtered = useMemo(() => {
    const matched = sortedWriteups.filter((item) => {
      if (effectiveFilter === 'All') return true;
      return getAllCategories(item).includes(effectiveFilter);
    });
    return matched.slice(0, RECENT_LIMIT);
  }, [sortedWriteups, effectiveFilter]);

  return (
    <section className="recent-writeups-section" id="ctf-feed">
      <div className="recent-writeups-container">
        {/* Header & Controls */}
        <div className="recent-writeups-header">
          <div>
            <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-xs text-[#fbbf24] uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-[#fbbf24]"></span>
              <span>Continuous Lab Verification</span>
            </div>
            <h2 className="text-2xl font-bold font-['Geist'] text-[#f4f4f5] mt-1">
              Recent Lab Triage & CTF Writeups
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-['JetBrains_Mono'] text-xs">
            {filterTabs.map((filterName) => (
              <button
                key={filterName}
                onClick={() => setActiveFilter(filterName)}
                className={`recent-filter-btn ${
                  effectiveFilter === filterName ? 'recent-filter-btn-active' : ''
                }`}
              >
                {filterName === 'All' ? `All (${sortedWriteups.length})` : filterName}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Table View */}
        {filtered.length > 0 ? (
          <div className="writeups-table-container">
            {/* Table Header */}
            <div className="writeups-table-head grid grid-cols-12">
              <div className="col-span-12 sm:col-span-5">Challenge / Target Incident</div>
              <div className="hidden sm:block sm:col-span-2">Domain</div>
              <div className="hidden md:block md:col-span-2">Platform</div>
              <div className="hidden md:block md:col-span-1">Difficulty</div>
              <div className="hidden lg:block lg:col-span-2 text-right">Date</div>
            </div>

            {/* Table Rows */}
            {filtered.map((row, idx) => {
              const dateInfo = formatWriteupDate(row);
              return (
                <div
                  key={row.id || row.slug}
                  onClick={() => onSelectWriteup(row)}
                  className={`writeups-table-row grid grid-cols-12 group cursor-pointer ${
                    idx < filtered.length - 1 ? 'border-b border-[#27272a]/50' : ''
                  }`}
                >
                  {/* Incident Title */}
                  <div className="col-span-12 sm:col-span-5 flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#fbbf24] shrink-0"></span>
                    <span className="font-['Geist'] text-sm font-medium text-zinc-200 group-hover:text-[#fbbf24] transition-colors truncate">
                      {row.title}
                    </span>
                  </div>

                  {/* Domain / Category */}
                  <div className="hidden sm:block sm:col-span-2 font-['JetBrains_Mono'] text-xs text-zinc-400 truncate">
                    {getPrimaryCategory(row)}
                  </div>

                  {/* Platform */}
                  <div className="hidden md:block md:col-span-2 font-['JetBrains_Mono'] text-xs text-zinc-400 truncate">
                    {row.platform}
                  </div>

                  {/* Difficulty Tag */}
                  <div className="hidden md:block md:col-span-1">
                    {row.difficulty === 'HARD' && (
                      <span className="px-1.5 py-0.5 rounded bg-[#450a0a] text-[#f87171] font-['JetBrains_Mono'] text-[10px] font-bold">
                        HARD
                      </span>
                    )}
                    {row.difficulty === 'MED' && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-[#fbbf24] font-['JetBrains_Mono'] text-[10px] font-bold">
                        MED
                      </span>
                    )}
                    {row.difficulty === 'EASY' && (
                      <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-['JetBrains_Mono'] text-[10px] font-bold">
                        EASY
                      </span>
                    )}
                  </div>

                  {/* Date */}
                  <div className="hidden lg:block lg:col-span-2 text-right">
                    <span className="font-mono text-xs text-zinc-400 inline-flex items-center gap-1.5 justify-end">
                      <Calendar className="w-3.5 h-3.5 text-primary-val" />
                      <span>{dateInfo.display}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl bg-surface-val border border-surface-val space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
            <h3 className="text-base font-bold text-zinc-200 font-sans">
              No writeups match your search filter
            </h3>
            <p className="text-xs font-mono text-dim-val">
              {effectiveFilter !== 'All'
                ? 'Try clearing your filter or selecting "All" above.'
                : 'Published lab triage and CTF writeups will appear here once indexed.'}
            </p>
            {effectiveFilter !== 'All' && (
              <button
                onClick={() => setActiveFilter('All')}
                className="px-4 py-2 rounded bg-container-val border border-surface-val text-xs font-mono text-primary-val hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {/* View all writeups action */}
        <div className="text-center pt-2">
          <button
            onClick={onViewAll}
            className="text-xs font-['JetBrains_Mono'] text-zinc-400 hover:text-[#fbbf24] underline underline-offset-4 cursor-pointer"
          >
            Looking for older challenge writeups? View full library database ({sortedWriteups.length}) →
          </button>
        </div>
      </div>
    </section>
  );
};
