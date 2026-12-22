type TrustOutputBlockProps = {
  title: string;
  intro?: string;
  items: readonly string[];
  note?: string;
};

/** Doplňující informace o výstupu, na stránce sbalená pod obsahem dokumentu. */
export default function TrustOutputBlock({ title, intro, items, note }: TrustOutputBlockProps) {
  return (
    <details className="fold -mt-px">
      <summary><span className="fold__title">{title}</span></summary>
      <div className="fold__body">
        {intro ? <p className="max-w-[68ch] leading-relaxed">{intro}</p> : null}
        <ul className="rows mt-5">
          {items.map((item) => (
            <li key={item} className="py-3 leading-relaxed">{item}</li>
          ))}
        </ul>
        {note ? <p className="mt-5 max-w-[68ch] text-sm leading-relaxed text-sand-dim">{note}</p> : null}
      </div>
    </details>
  );
}
