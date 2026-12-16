/** Stands in for a server: answers after a moment, and keeps people in memory. */
export type Status = 'active' | 'invited';

export interface Person {
  id: number;
  name: string;
  email: string;
  role: string;
  status: Status;
  joined: string;
}

export interface PeopleQuery {
  search?: string;
  status?: Status;
  sort?: { key: string; descending: boolean } | null;
  page: number;
  pageSize: number;
}

/** The server refused, with messages by field. */
export class ValidationError extends Error {
  constructor(readonly errors: Record<string, string>) {
    super('Validation failed');
  }
}

const FIRST = ['Ada', 'Grace', 'Alan', 'Joan', 'Mary', 'Edsger', 'Barbara', 'Dennis'];
const LAST = ['Lovelace', 'Hopper', 'Turing', 'Clarke'];
const ROLES = ['Admin', 'Editor', 'Viewer'];

let people: Person[] = FIRST.flatMap((first, i) =>
  LAST.map((last, j) => ({
    id: i * LAST.length + j + 1,
    name: `${first} ${last}`,
    email: `${first}.${last}@example.com`.toLowerCase(),
    role: ROLES[(i + j) % ROLES.length],
    status: (i + j) % 4 === 3 ? 'invited' : 'active',
    joined: `202${(i % 5) + 1}-0${(j % 9) + 1}-15`,
  }))
);

const respond = <T>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(value)), 300));

export async function listPeople({ search = '', status, sort, page, pageSize }: PeopleQuery) {
  const query = search.trim().toLowerCase();
  const found = people.filter(
    (person) => (!status || person.status === status) && `${person.name} ${person.email}`.toLowerCase().includes(query)
  );
  if (sort) {
    const key = sort.key as keyof Person;
    found.sort((a, b) => String(a[key]).localeCompare(String(b[key])) * (sort.descending ? -1 : 1));
  }
  return respond({ rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length });
}

export async function getPerson(id: number) {
  return respond(people.find((person) => person.id === id));
}

export async function savePerson(person: Omit<Person, 'id'> & { id?: number }) {
  await respond(null);
  if (people.some((other) => other.email === person.email && other.id !== person.id)) {
    throw new ValidationError({ email: 'Someone already uses this email address' });
  }
  if (person.id) {
    people = people.map((other) => (other.id === person.id ? { ...other, ...person } : other));
  } else {
    people = [{ ...person, id: Math.max(0, ...people.map(({ id }) => id)) + 1 }, ...people];
  }
}

export async function removePeople(ids: number[]) {
  people = people.filter((person) => !ids.includes(person.id));
  await respond(null);
}
