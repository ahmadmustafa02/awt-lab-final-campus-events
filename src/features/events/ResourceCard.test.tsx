import { render, screen } from '@testing-library/react';
import type { CampusEvent } from '@/lib/types';
import { ResourceCard } from './ResourceCard';

const event: CampusEvent = {
  id: 'evt-01', title: 'Intro to Kubernetes', category: 'Tech', description: '', venue: 'Lab 4', host: 'GDG',
  startsAt: '2027-01-11T09:00:00.000Z', endsAt: '2027-01-11T11:00:00.000Z', capacity: 40, seatsLeft: 28,
};

test('shows how many seats are left and links to the event', () => {
  render(<ResourceCard event={event} />);
  expect(screen.getByText('28 of 40 seats left')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Intro to Kubernetes' })).toHaveAttribute('href', '/resources/evt-01');
});

test('says the event is full when no seats are left', () => {
  render(<ResourceCard event={{ ...event, seatsLeft: 0 }} />);
  expect(screen.getByText('Full')).toBeInTheDocument();
  expect(screen.queryByText(/seats left/)).not.toBeInTheDocument();
});
