import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Course } from '../../types/domain';
import { CoursesSection } from './CoursesSection';
import * as gpxParser from './gpxParser';

const VALID_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1">
  <trk>
    <name>Boardwalk 5K</name>
    <trkseg>
      <trkpt lat="44.4759" lon="-73.2121" />
      <trkpt lat="44.4810" lon="-73.2195" />
      <trkpt lat="44.4761" lon="-73.2123" />
    </trkseg>
  </trk>
</gpx>`;

function makeCourse(overrides: Partial<Course> & { id: string; name: string }): Course {
  return {
    eventId: 'evt-1',
    description: null,
    distanceKm: 5.0,
    isPrimary: false,
    gpxXml: null,
    externalRouteUrl: null,
    sortOrder: 0,
    ...overrides,
  };
}

describe('CoursesSection & CourseMapPreview', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults to minimized, expands to show collapsible Course cards in sortOrder, and reveals maps and safe links when individual Courses are expanded', async () => {
    const user = userEvent.setup();
    const courses: Course[] = [
      makeCourse({
        id: 'c-3',
        name: 'Hill Loop 5K',
        distanceKm: 5.15,
        description: 'Rolling neighborhood climb.',
        sortOrder: 3,
        externalRouteUrl: 'http://insecure.example.com/hill',
      }),
      makeCourse({
        id: 'c-1',
        name: 'Boardwalk 5K',
        distanceKm: 5.0,
        description: 'Flat waterfront out-and-back from Basecamp.',
        isPrimary: true,
        sortOrder: 1,
        gpxXml: VALID_GPX,
        externalRouteUrl: 'https://www.strava.com/routes/12345',
      }),
      makeCourse({
        id: 'c-2',
        name: 'Pine Trail 5K',
        distanceKm: 5.05,
        description: 'Sheltered wooded path for windy Rounds.',
        sortOrder: 2,
        gpxXml: '<gpx><broken',
        externalRouteUrl: 'javascript:alert(1)',
      }),
    ];

    render(<CoursesSection courses={courses} basecampName="Lakeside Warming Pavilion" />);

    // Outer Courses group defaults to minimized with glanceable summary
    const groupToggle = screen.getByRole('button', { name: /Courses/i });
    expect(groupToggle).toHaveAttribute('aria-expanded', 'false');
    expect(groupToggle).toHaveTextContent('3 Courses from Basecamp');
    expect(groupToggle).toHaveTextContent('Boardwalk 5K');
    expect(screen.queryAllByRole('article')).toHaveLength(0);

    // Expand outer Courses group
    await user.click(groupToggle);
    expect(groupToggle).toHaveAttribute('aria-expanded', 'true');

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(3);

    // Individual Course cards start minimized in sortOrder: 1, 2, 3
    const card0Toggle = within(cards[0]).getByRole('button', { name: /Boardwalk 5K/i });
    expect(card0Toggle).toHaveAttribute('aria-expanded', 'false');
    expect(within(cards[0]).getByText(/Primary Course/i)).toBeInTheDocument();
    expect(within(cards[0]).getByText('5.0 km')).toBeInTheDocument();
    expect(
      within(cards[0]).queryByRole('region', { name: /Boardwalk 5K interactive Course map/i }),
    ).not.toBeInTheDocument();

    // Expand Card 1 (Boardwalk 5K)
    await user.click(card0Toggle);
    expect(card0Toggle).toHaveAttribute('aria-expanded', 'true');
    expect(within(cards[0]).getByText(/Flat waterfront out-and-back/i)).toBeInTheDocument();

    const safeLink = within(cards[0]).getByRole('link', { name: /Open Course link/i });
    expect(safeLink).toHaveAttribute('href', 'https://www.strava.com/routes/12345');
    expect(safeLink).toHaveAttribute('target', '_blank');
    expect(safeLink).toHaveAttribute('rel', expect.stringContaining('noopener'));

    // Valid GPX renders interactive map preview region with trackpoint count & Basecamp start/finish
    expect(
      within(cards[0]).getByRole('region', { name: /Boardwalk 5K interactive Course map/i }),
    ).toBeInTheDocument();
    expect(within(cards[0]).getByText(/3 trackpoints/i)).toBeInTheDocument();
    expect(within(cards[0]).getByText(/Lakeside Warming Pavilion/i)).toBeInTheDocument();

    // Expand Card 2: malformed GPX falls back gracefully without crashing and strips javascript: URL
    const card1Toggle = within(cards[1]).getByRole('button', { name: /Pine Trail 5K/i });
    expect(card1Toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(card1Toggle);
    expect(within(cards[1]).getByText('5.05 km')).toBeInTheDocument();
    expect(within(cards[1]).getByText(/Map preview unavailable/i)).toBeInTheDocument();
    expect(within(cards[1]).queryByRole('link', { name: /Open Course link/i })).not.toBeInTheDocument();
    expect(within(cards[1]).queryByRole('button', { name: /Download \.gpx/i })).not.toBeInTheDocument();

    // Expand Card 3: missing GPX shows calm placeholder and rejects http:// URL
    const card2Toggle = within(cards[2]).getByRole('button', { name: /Hill Loop 5K/i });
    await user.click(card2Toggle);
    expect(within(cards[2]).getByText('5.15 km')).toBeInTheDocument();
    expect(within(cards[2]).getByText(/GPX file not uploaded yet/i)).toBeInTheDocument();
    expect(within(cards[2]).queryByRole('link', { name: /Open Course link/i })).not.toBeInTheDocument();

    // Collapsing individual card hides its details again
    await user.click(card0Toggle);
    expect(card0Toggle).toHaveAttribute('aria-expanded', 'false');
    expect(
      within(cards[0]).queryByRole('region', { name: /Boardwalk 5K interactive Course map/i }),
    ).not.toBeInTheDocument();
  });

  it('triggers .gpx download on button tap and toggles the watch/phone help accordion covering Garmin, Apple Watch / Strava, and no-watch reassurance', async () => {
    const user = userEvent.setup();
    const downloadSpy = vi.spyOn(gpxParser, 'downloadCourseGpx').mockReturnValue(true);

    const courses: Course[] = [
      makeCourse({
        id: 'c-1',
        name: 'Boardwalk 5K',
        isPrimary: true,
        sortOrder: 1,
        gpxXml: VALID_GPX,
      }),
    ];

    render(<CoursesSection courses={courses} basecampName="Lakeside Warming Pavilion" />);

    await user.click(screen.getByRole('button', { name: /Courses/i }));
    await user.click(
      within(screen.getByRole('article', { name: 'Boardwalk 5K' })).getByRole('button', {
        name: /Boardwalk 5K/i,
      }),
    );

    const downloadBtn = screen.getByRole('button', { name: /Download \.gpx/i });
    await user.click(downloadBtn);
    expect(downloadSpy).toHaveBeenCalledWith('Boardwalk 5K', VALID_GPX);

    const summary = screen.getByText(/How to load this Course on your watch or phone/i);
    const details = summary.closest('details');
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute('open');

    await user.click(summary);
    expect(details).toHaveAttribute('open');

    expect(within(details!).getByText(/Garmin Connect/i)).toBeInTheDocument();
    expect(within(details!).getByText(/Apple Watch \/ Strava/i)).toBeInTheDocument();
    expect(
      within(details!).getByText(/No watch\? Just use the map preview above!/i),
    ).toBeInTheDocument();
  });
});
