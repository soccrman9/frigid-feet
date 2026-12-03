import { useMemo, useState } from 'react';
import { ChevronRight, Footprints, Megaphone, Pin } from 'lucide-react';
import type { Announcement, Course, Leg, Team } from '../../types/domain';
import { AnnouncementsFeed } from './AnnouncementsFeed';
import { computeCollectiveStats, formatCollectiveKm } from './EventInfoSection';
import './home.css';

interface AnnouncementsDistanceGroupProps {
  announcements: Announcement[];
  timezone?: string | null;
  legs: Leg[];
  courses: Course[];
  teams?: Team[];
}

export function AnnouncementsDistanceGroup({
  announcements,
  timezone,
  legs,
  courses,
  teams = [],
}: AnnouncementsDistanceGroupProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { completedLegsCount, totalKm, outOnCourseCount } = useMemo(
    () => computeCollectiveStats(legs, courses),
    [legs, courses],
  );

  const pinnedCount = useMemo(
    () => announcements.filter((item) => item.isPinned).length,
    [announcements],
  );

  const plannedTotalKm = teams.length > 0 ? teams.length * 50 : 50;
  const progressPct = Math.min(100, Math.round((totalKm / Math.max(plannedTotalKm, 1)) * 100));

  const announcementSummary =
    announcements.length === 0
      ? 'No updates'
      : announcements.length === 1
        ? '1 update'
        : `${announcements.length} updates`;

  return (
    <section
      data-testid="announcements-distance-group"
      aria-labelledby="home-announcements-distance-heading"
      className="overflow-hidden rounded-md border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
      }}
    >
      <h2 id="home-announcements-distance-heading" className="m-0">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="pfl-focus-ring flex min-h-[44px] w-full cursor-pointer flex-wrap items-center justify-between gap-2 border-0 bg-transparent px-3.5 py-2.5 text-left"
        >
          <span className="flex items-center gap-1.5">
            <ChevronRight
              size={16}
              strokeWidth={2.5}
              aria-hidden="true"
              data-open={isOpen ? 'true' : 'false'}
              className="pfl-disclosure-chevron shrink-0"
              style={{ color: 'var(--ink-secondary)' }}
            />
            <Megaphone
              size={15}
              strokeWidth={2.25}
              aria-hidden="true"
              className="shrink-0"
              style={{ color: 'var(--ink-secondary)' }}
            />
            <span
              className="text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Announcements &amp; Distance
            </span>
          </span>

          <span className="flex flex-wrap items-center gap-1.5">
            <span
              className="font-telemetry inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-bold"
              style={{
                backgroundColor: 'var(--shell-dock)',
                borderColor: 'var(--shell-header-border)',
                color: 'var(--ink-on-shell)',
              }}
            >
              <Footprints
                size={12}
                strokeWidth={2.25}
                aria-hidden="true"
                style={{ color: 'var(--accent-glacier)' }}
              />
              <span>{formatCollectiveKm(totalKm)}</span>
            </span>

            {pinnedCount > 0 && (
              <span
                className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-bold tracking-wide uppercase"
                style={{
                  backgroundColor: 'var(--accent-amber-soft)',
                  borderColor: 'var(--accent-amber)',
                  color: 'var(--accent-amber-ink)',
                }}
              >
                <Pin size={11} strokeWidth={2.5} aria-hidden="true" />
                <span>{pinnedCount} pinned</span>
              </span>
            )}

            <span
              className="font-telemetry text-xs font-bold"
              style={{ color: 'var(--ink-muted)' }}
            >
              {announcementSummary}
            </span>
          </span>
        </button>
      </h2>

      {isOpen && (
        <div
          className="flex flex-col gap-3 border-t p-3.5"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          {/* Collective Event-wide km summary card */}
          <section
            data-testid="collective-km-card"
            aria-labelledby="home-collective-heading"
            className="overflow-hidden rounded-md border p-4"
            style={{
              backgroundColor: 'var(--shell-dock)',
              borderColor: 'var(--shell-header-border)',
              color: 'var(--ink-on-shell)',
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p
                  id="home-collective-heading"
                  className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase"
                  style={{ color: 'var(--accent-glacier)' }}
                >
                  <Footprints size={14} strokeWidth={2.25} aria-hidden="true" />
                  <span>Collective Distance Together</span>
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span
                    className="font-telemetry text-3xl font-bold tracking-tight"
                    style={{ color: 'var(--ink-on-shell)' }}
                  >
                    {formatCollectiveKm(totalKm)}
                  </span>
                  <span
                    className="font-telemetry text-xs font-semibold"
                    style={{ color: 'var(--ink-on-shell-muted)' }}
                  >
                    {completedLegsCount === 1
                      ? '1 completed Leg'
                      : `${completedLegsCount} completed Legs`}
                    {outOnCourseCount > 0 ? ` · ${outOnCourseCount} out now` : ''}
                  </span>
                </div>
              </div>

              {teams.length > 0 && (
                <span
                  className="font-telemetry rounded border px-2 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--shell-header)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink-on-shell)',
                  }}
                >
                  {teams.length} {teams.length === 1 ? 'Team' : 'Teams'}
                </span>
              )}
            </div>

            <div
              className="mt-3 h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--shell-header)' }}
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${completedLegsCount > 0 ? Math.max(progressPct, 4) : 0}%`,
                  backgroundColor: 'var(--accent-glacier)',
                }}
              />
            </div>

            <p
              className="mt-2 text-xs leading-relaxed font-medium"
              style={{ color: 'var(--ink-on-shell-muted)' }}
            >
              {completedLegsCount === 0
                ? 'Ready for Round 1 — every 5K Leg counts toward our collective Event total.'
                : 'Every 5K Leg brings the group closer together — no speed pressure, just steady winter miles.'}
            </p>
          </section>

          <AnnouncementsFeed
            announcements={announcements}
            timezone={timezone}
            headingLevel="h3"
          />
        </div>
      )}
    </section>
  );
}
