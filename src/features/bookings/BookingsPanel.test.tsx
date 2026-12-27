import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { CampusEvent } from '@/lib/types';
import { BookingsPanel } from './BookingsPanel';

const event: CampusEvent = {
  id: 'evt-02', title: 'Qawwali Night', category: 'Culture', description: '', venue: 'Main Auditorium', host: 'Music Society',
  startsAt: '2027-01-13T13:30:00.000Z', endsAt: '2027-01-13T16:30:00.000Z', capacity: 300, seatsLeft: 2,
};
const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as Response;

const fetchMock = jest.fn<Promise<Response>, [string, RequestInit?]>();
const posts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as typeof fetch;
});

function renderPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><BookingsPanel /></QueryClientProvider>);
}

test('shows validation messages for empty input and does not call the API', async () => {
  fetchMock.mockImplementation(async (url) => reply(200, { data: url === '/api/resources' ? [event] : [] }));
  const user = userEvent.setup();
  renderPanel();

  await user.clear(await screen.findByLabelText('Seats'));
  await user.click(screen.getByRole('button', { name: 'Reserve seats' }));

  expect(screen.getByText('Choose an event.')).toBeInTheDocument();
  expect(screen.getByText('Enter how many seats you need.')).toBeInTheDocument();
  expect(posts()).toHaveLength(0);
});

test('adds the reservation at once, then rolls back and shows the API message on 409', async () => {
  const message = 'Not enough seats left for Qawwali Night: you asked for 3 and 2 are available.';
  let answerPost!: (res: Response) => void;
  fetchMock.mockImplementation((url, init) => {
    if (init?.method === 'POST') return new Promise((resolve) => { answerPost = resolve; });
    return Promise.resolve(reply(200, { data: url === '/api/resources' ? [event] : [] }));
  });
  const user = userEvent.setup();
  renderPanel();

  await user.selectOptions(await screen.findByLabelText('Event'), 'evt-02');
  await user.clear(screen.getByLabelText('Seats'));
  await user.type(screen.getByLabelText('Seats'), '3');
  await screen.findByText('No reservations yet');
  await user.click(screen.getByRole('button', { name: 'Reserve seats' }));

  // The API has not answered yet, but the reservation is already listed.
  expect(await screen.findByRole('heading', { name: 'Qawwali Night' })).toBeInTheDocument();

  answerPost(reply(409, { error: { code: 'NO_SEATS_LEFT', message } }));
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  await waitFor(() => expect(screen.queryByRole('heading', { name: 'Qawwali Night' })).not.toBeInTheDocument());
});
