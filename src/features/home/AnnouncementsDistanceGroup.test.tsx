import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Announcement, Course, Leg, Team } from '../../types/domain';
import { AnnouncementsDistanceGroup } from './AnnouncementsDistanceGroup';

function makeLeg(overrides: Partial<Leg> & { id: string; roundNumber: number }): Leg {
  return {
    eventId: 'evt-1',
    teamId: 'team-1',
    runnerId: 'runner-1',
    courseId: null,
    status: 'scheduled',
    startedAt: null,
    finishedAt: null,
    durationSeconds: null,
    externalActivityUrl: null,
    clientUpdatedAt: '2027-01-09T13:30:00.000Z',
    lastMutationId: null,
    updatedByOrganizer: false,
    ...overrides,
  };
}

function makeAnnouncement(overrides: Partial<Announcement> & { id: string }): Announcement {
  return {
    eventId: 'evt-1',
    title: null,
    body: 'Default update',
    isPinned: false,
    createdAt: '2027-01-09T12:00:00.000Z',
    ...overrides,
  };
}

describe('AnnouncementsDistanceGroup', () => {
  it('defaults to minimized with a glanceable km and announcement summary, and expands to show collective km and pinned-first Announcements', async () => {
    const user = userEvent.setup();
    const courses: Course[] = [
      {
        id: 'c-1',
        eventId: 'evt-1',
        name: 'Boardwalk 5K',
        description: null,
        distanceKm: 5.0,
        isPrimary: true,
        gpxXml: null,
        externalRouteUrl: null,
        sortOrder: 1,
      },
      {
        id: 'c-2',
        eventId: 'evt-1',
        name: 'Trail Loop 5K',
        description: null,
        distanceKm: 5.2,
        isPrimary: false,
        gpxXml: null,
        externalRouteUrl: null,
        sortOrder: 2,
      },
    ];
    const teams: Team[] = [
      {
        id: 'team-1',
        eventId: 'evt-1',
        name: 'Frostbite Fighters',
        tagline: null,
        colorHex: null,
        emoji: null,
        isOpen: true,
        lookingNote: null,
        createdAt: '2026-12-01T12:00:00.000Z',
      },
    ];
    const legs: Leg[] = [
      makeLeg({ id: 'l-1', roundNumber: 1, courseId: 'c-1', status: 'completed' }),
      makeLeg({ id: 'l-2', roundNumber: 2, courseId: 'c-2', status: 'completed' }),
      makeLeg({ id: 'l-3', roundNumber: 3, courseId: null, status: 'completed' }), // defaults to 5.0 km
      makeLeg({ id: 'l-4', roundNumber: 4, courseId: 'c-1', status: 'out_on_course' }),
    ];
    const announcements: Announcement[] = [
      makeAnnouncement({
        id: 'a-regular',
        title: 'Hot cocoa ready',
        body: 'Kettle is hot inside Basecamp.',
        isPinned: false,
        createdAt: '2027-01-09T13:30:00.000Z',
      }),
      makeAnnouncement({
        id: 'a-pinned',
        title: 'Round 1 starts on time',
        body: 'Gather outside Basecamp at 7:55 AM.',
        isPinned: true,
        createdAt: '2027-01-09T12:00:00.000Z',
      }),
    ];

    render(
      <AnnouncementsDistanceGroup
        announcements={announcements}
        timezone="America/New_York"
        legs={legs}
        courses={courses}
        teams={teams}
      />,
    );

    const toggleButton = screen.getByRole('button', { name: /Announcements & Distance/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton).toHaveTextContent('15.2 km');
    expect(toggleButton).toHaveTextContent('1 pinned');
    expect(toggleButton).toHaveTextContent('2 updates');

    // Collapsed by default: inner card and announcements are hidden
    expect(screen.queryByTestId('collective-km-card')).not.toBeInTheDocument();
    expect(screen.queryByText('Round 1 starts on time')).not.toBeInTheDocument();

    // Expand group
    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');

    const collectiveCard = screen.getByTestId('collective-km-card');
    expect(within(collectiveCard).getByText('15.2 km')).toBeInTheDocument();
    expect(within(collectiveCard).getByText(/3 completed Legs/i)).toBeInTheDocument();
    expect(within(collectiveCard).getByText(/1 out now/i)).toBeInTheDocument();

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(within(items[0]).getByText('Round 1 starts on time')).toBeInTheDocument();
    expect(within(items[1]).getByText('Hot cocoa ready')).toBeInTheDocument();

    // Collapse again
    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('collective-km-card')).not.toBeInTheDocument();
  });

  it('shows a calm summary when there are no Announcements or completed Legs', () => {
    render(
      <AnnouncementsDistanceGroup
        announcements={[]}
        timezone="America/New_York"
        legs={[]}
        courses={[]}
      />,
    );

    const toggleButton = screen.getByRole('button', { name: /Announcements & Distance/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton).toHaveTextContent('0.0 km');
    expect(toggleButton).toHaveTextContent('No updates');
    expect(toggleButton).not.toHaveTextContent(/pinned/i);
  });
});
