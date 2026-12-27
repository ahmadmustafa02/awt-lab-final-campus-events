import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

function hashPassword(password) {
  const salt = randomBytes(16);
  return { salt, hash: scryptSync(password, salt, 32) };
}

export function verifyPassword(password, { salt, hash }) {
  return timingSafeEqual(scryptSync(password, salt, 32), hash);
}

// Test users given in the exam paper.
export const users = [
  { id: 'usr-01', username: 'student1', name: 'Student One', role: 'student', password: hashPassword('pass1234') },
  { id: 'usr-02', username: 'staff1', name: 'Staff One', role: 'staff', password: hashPassword('pass1234') },
];

// [title, category, venue, start (PKT), hours, host, capacity, seats already taken, description]
const rows = [
  ['Intro to Kubernetes', 'Tech', 'Lab 4, CS Block', '2027-01-11T14:00', 2, 'Google Developer Group', 40, 12, 'Deploy a small web app to a real cluster and learn what pods, services and deployments do. Bring a laptop with Docker installed.'],
  ['Qawwali Night', 'Culture', 'Main Auditorium', '2027-01-13T18:30', 3, 'Music Society', 300, 298, 'An evening of classic qawwali performed by students and two guest artists. Doors open thirty minutes before the start.'],
  ['CV Clinic with Alumni', 'Career', 'Seminar Room 2', '2027-01-14T11:00', 2, 'Career Development Centre', 25, 25, 'Sit down with a graduate working in your field and leave with a marked-up CV. Bring one printed copy.'],
  ['Inter-department Futsal Final', 'Sports', 'Sports Complex', '2027-01-15T16:00', 2, 'Sports Office', 180, 64, 'Computer Science meets Electrical Engineering in the final. Seats are in the covered stand.'],
  ['Research in the Open', 'Talks', 'Library Hall', '2027-01-18T10:30', 1.5, 'Graduate Office', 80, 31, 'Three final-year students explain how they got a paper published, including the rejections.'],
  ['Web Security Workshop', 'Tech', 'Lab 2, CS Block', '2027-01-19T14:00', 3, 'Cyber Security Society', 35, 30, 'Attack a deliberately broken web shop, then fix it. Covers injection, broken access control and unsafe sessions.'],
  ['Urdu Poetry Circle', 'Culture', 'Courtyard, Block B', '2027-01-20T17:00', 1.5, 'Literary Society', 50, 9, 'Read something of your own or listen. First-time readers go first so nobody has to follow a regular.'],
  ['Mock Interview Day', 'Career', 'Career Centre', '2027-01-21T09:30', 6, 'Career Development Centre', 60, 41, 'Twenty-minute technical or HR interviews with written feedback. Dress as you would for the real thing.'],
  ['Morning 5K Run', 'Sports', 'Main Gate', '2027-01-23T07:00', 1.5, 'Running Club', 120, 48, 'A flat loop around campus at any pace. Water and bananas at the finish.'],
  ['Building with Open Source', 'Talks', 'Seminar Room 1', '2027-01-25T15:00', 1, 'ACM Student Chapter', 90, 22, 'How to find a project, read an unfamiliar codebase and get a first pull request merged.'],
  ['Next.js in an Afternoon', 'Tech', 'Lab 1, CS Block', '2027-01-26T13:30', 3, 'ACM Student Chapter', 40, 18, 'Build and deploy a small App Router site from an empty folder. Basic React is assumed.'],
  ['Student Film Screening', 'Culture', 'Main Auditorium', '2027-01-28T18:00', 2.5, 'Film Society', 300, 112, 'Seven short films made on campus this year, followed by questions with the directors.'],
  ['Meet the Startups', 'Career', 'Student Centre', '2027-01-29T11:00', 4, 'Entrepreneurship Cell', 200, 73, 'Fourteen local startups looking for interns. Short pitches first, then open tables.'],
  ['Table Tennis Open', 'Sports', 'Indoor Hall', '2027-02-01T15:00', 4, 'Sports Office', 64, 64, 'Singles knockout, best of five. A reservation is your place in the draw.'],
  ['Ethics of Machine Learning', 'Talks', 'Library Hall', '2027-02-03T14:00', 1.5, 'Department of Humanities', 80, 27, 'A philosopher and an engineer disagree in public about automated decisions.'],
  ['Git Beyond Commit', 'Tech', 'Lab 3, CS Block', '2027-02-04T14:00', 2, 'Google Developer Group', 40, 11, 'Rebase, bisect and reflog on a repository that has already gone wrong.'],
  ['Truck Art Workshop', 'Culture', 'Architecture Studio', '2027-02-08T13:00', 3, 'Fine Arts Society', 30, 26, 'Paint a panel with an artist from Rawalpindi. Paint and brushes are provided, old clothes are not.'],
  ['Scholarships Abroad', 'Career', 'Seminar Room 1', '2027-02-10T12:00', 1.5, 'International Office', 110, 58, 'Deadlines, documents and common mistakes for Fulbright, Chevening and DAAD.'],
  ['Cricket Trials', 'Sports', 'Cricket Ground', '2027-02-12T09:00', 5, 'Sports Office', 75, 33, 'Open trials for the university side. Bring your own kit if you have it.'],
  ['Mental Health in Exam Season', 'Talks', 'Student Centre', '2027-02-15T16:00', 1, 'Counselling Service', 100, 19, 'Practical ways to sleep, plan and ask for help, from the campus counsellors.'],
];

export function seedEvents() {
  return rows.map(([title, category, venue, start, hours, host, capacity, taken, description], i) => {
    const startsAt = new Date(`${start}:00+05:00`);
    return {
      id: `evt-${String(i + 1).padStart(2, '0')}`,
      title, category, description, venue, host,
      startsAt: startsAt.toISOString(),
      endsAt: new Date(startsAt.getTime() + hours * 3_600_000).toISOString(),
      capacity,
      seatsLeft: capacity - taken,
    };
  });
}
