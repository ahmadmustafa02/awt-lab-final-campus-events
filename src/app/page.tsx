import Link from 'next/link';
import { categoryColor } from '@/features/events/CategoryStub';
import type { Category } from '@/lib/types';

// SSG: built once, no data. Fails the build if something here ever becomes dynamic.
export const dynamic = 'error';

const categories: { name: Category; blurb: string; offset: string }[] = [
  { name: 'Tech', blurb: 'Workshops in the CS labs', offset: 'lg:ml-16' },
  { name: 'Culture', blurb: 'Music, film and poetry', offset: 'lg:ml-4' },
  { name: 'Sports', blurb: 'Finals, trials and runs', offset: 'lg:ml-24' },
  { name: 'Career', blurb: 'CVs, interviews, startups', offset: 'lg:ml-0' },
  { name: 'Talks', blurb: 'Ideas worth an hour', offset: 'lg:ml-12' },
];

const steps = [
  ['Find an event', 'Search by title, society or venue and see how many seats are left.'],
  ['Reserve up to 5 seats', 'Log in with your student account. Your reservation shows up straight away.'],
  ['Wait for confirmation', 'Staff confirm the reservation, and the status changes on your page.'],
];

export default function HomePage() {
  return (
    <>
      <section className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="text-5xl leading-[1.02] font-extrabold sm:text-6xl xl:text-7xl">
            Get your seat before the room fills up
          </h1>
          <p className="mt-6 max-w-[46ch] text-lg text-muted sm:text-xl">
            Every workshop, match, talk and performance on campus in one list, with live seat counts and
            reservations for students.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/resources" className="button px-7 text-lg">Browse events</Link>
            <Link href="/dashboard" className="button bg-white px-7 text-lg text-ink hover:bg-line">My reservations</Link>
          </div>
        </div>

        <nav aria-label="Event categories">
          <ul className="space-y-3">
            {categories.map(({ name, blurb, offset }, i) => (
              <li key={name} className={`deal lg:max-w-md ${offset}`} style={{ animationDelay: `${i * 70}ms` }}>
                <div className={`ticket ticket-link items-center [--stub-width:3.5rem] ${categoryColor[name]}`}>
                  <div className="py-5 pr-6 pl-[calc(var(--stub)+1.5rem)]">
                    <Link href={`/resources?q=${name}`} className="font-display text-3xl leading-none font-extrabold after:absolute after:inset-0">
                      {name}
                    </Link>
                    <p className="mt-1.5">{blurb}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section aria-labelledby="how" className="mt-24">
        <h2 id="how" className="text-3xl font-extrabold">How a reservation works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="border-t-4 border-ink pt-5">
              <h3 className="text-xl font-bold">{i + 1}. {title}</h3>
              <p className="mt-2 max-w-[40ch] text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
