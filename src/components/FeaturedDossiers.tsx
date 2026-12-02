import React, { useMemo } from 'react';
import { Writeup, getPrimaryCategory, formatWriteupDate, sortByNewest } from '../types';
import { Shield, ArrowRight, Calendar, AlertTriangle } from 'lucide-react';

interface FeaturedDossiersProps {
  writeups: Writeup[];
  onSelectWriteup: (writeup: Writeup) => void;
  onViewAll: () => void;
}

export const FeaturedDossiers: React.FC<FeaturedDossiersProps> = ({
  writeups,
  onSelectWriteup,
  onViewAll
}) => {
  const featured = useMemo(() => {
    const sorted = sortByNewest(writeups);
    const flagged = sorted.filter(w => w.featured);
    // If writeups exist, show flagged featured items first, or fall back to top 3 newest writeups
    return (flagged.length > 0 ? flagged : sorted).slice(0, 3);
  }, [writeups]);

  return (
    <section className="writeups-section" id="writeups">
      <div className="writeups-container">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272a] pb-4">
          <div>
            <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-xs text-[#fbbf24] uppercase tracking-widest">
              <Shield className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span>Operational Dossiers & Case Studies</span>
            </div>
            <h2 className="text-2xl font-bold font-['Geist'] text-[#f4f4f5] mt-1">
              Featured Threat Analyses
            </h2>
          </div>
          <button
            onClick={onViewAll}
            className="text-[#fbbf24] hover:text-amber-300 font-['JetBrains_Mono'] text-xs inline-flex items-center gap-1 group cursor-pointer transition-colors"
          >
            <span>View complete archive ({writeups.length})</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* 3 Clean Dossier Cards */}
        {featured.length > 0 ? (
          <div className="writeups-grid">
            {featured.map((item) => {
              const dateInfo = formatWriteupDate(item);
              const mitre = item.mitreAttack || [];
              const tools = item.tools || [];
              return (
                <article
                  key={item.id || item.slug}
                  onClick={() => onSelectWriteup(item)}
                  className="dossier-card group"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-primary-val font-mono text-xs font-medium">
                        {getPrimaryCategory(item)}
                      </span>
                      <span className="font-mono text-xs text-zinc-400">{item.code}</span>
                    </div>

                    <h3 className="dossier-title">
                      {item.title}
                    </h3>

                    <p className="dossier-synopsis">
                      {item.summary}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {mitre.slice(0, 1).map(tag => (
                        <span
                          key={tag}
                          className="dossier-tag text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                      {tools.slice(0, 1).map(tool => (
                        <span
                          key={tool}
                          className="dossier-tag text-zinc-400"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="dossier-footer">
                    <span className="dossier-action-link">
                      <span>Read Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="dossier-readtime inline-flex items-center gap-1.5 text-zinc-400 font-mono text-xs">
                      <Calendar className="w-3.5 h-3.5 text-primary-val" />
                      <span>{dateInfo.display}</span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl bg-surface-val border border-surface-val space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
            <h3 className="text-base font-bold text-zinc-200 font-sans">
              No featured threat dossiers available
            </h3>
            <p className="text-xs font-mono text-dim-val">
              Published operational dossiers and case studies will appear here once indexed.
            </p>
            <button
              onClick={onViewAll}
              className="px-4 py-2 rounded bg-container-val border border-surface-val text-xs font-mono text-primary-val hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Browse Archive
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
