type OfficialSource = {
  label: string;
  href: string;
};

export default function OfficialSources({ sources }: { sources: readonly OfficialSource[] }) {
  return (
    <section className="post-end post-text" aria-labelledby="official-sources-heading">
      <h2 id="official-sources-heading">Oficiální zdroje</h2>
      <p className="post-small">
        Pravidla se mohou měnit. Před konkrétním krokem zkontrolujte aktuální znění.
      </p>
      <ul className="mt-4 text-base">
        {sources.map((source) => (
          <li key={source.href}>
            <a href={source.href} target="_blank" rel="noopener noreferrer">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
