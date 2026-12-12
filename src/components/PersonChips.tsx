import Link from "next/link";

export interface PersonRef {
  id: string;
  name: string;
  title: string;
}

export function PersonChips({ ids, people }: { ids: string[]; people: PersonRef[] }) {
  if (!ids.length) return null;
  const found = ids.map((id) => people.find((p) => p.id === id)).filter(Boolean) as PersonRef[];
  if (!found.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {found.map((person) => (
        <Link
          key={person.id}
          href={`/manager/people/${person.id}`}
          className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-[#f7f3e9] py-1 pl-1 pr-2 text-[11px] text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-pine/10 font-mono text-[8px] text-pine">
            {person.name
              .split(" ")
              .slice(0, 2)
              .map((n) => n[0])
              .join("")}
          </span>
          {person.name}
        </Link>
      ))}
    </div>
  );
}
