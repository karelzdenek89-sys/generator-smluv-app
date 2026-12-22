/**
 * Filtr rytiny pro h1 a h2 (globals.css › Nadpisy): stín na vnitřní horní
 * hraně, světlo na spodní a tenký lem v ploše kolem písma.
 */
export default function EngraveFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <filter id="engrave" x="-2%" y="-8%" width="104%" height="118%" colorInterpolationFilters="sRGB">
        <feOffset in="SourceAlpha" dx="0.6" dy="1.6" result="down" />
        <feGaussianBlur in="down" stdDeviation="0.7" result="downSoft" />
        <feComposite in="SourceAlpha" in2="downSoft" operator="out" result="topEdge" />
        <feFlood floodColor="#4a2f0a" floodOpacity="0.95" />
        <feComposite in2="topEdge" operator="in" result="shade" />
        <feOffset in="SourceAlpha" dx="-0.4" dy="-1.2" result="up" />
        <feGaussianBlur in="up" stdDeviation="0.5" result="upSoft" />
        <feComposite in="SourceAlpha" in2="upSoft" operator="out" result="bottomEdge" />
        <feFlood floodColor="#fff0c8" floodOpacity="0.9" />
        <feComposite in2="bottomEdge" operator="in" result="light" />
        <feOffset in="SourceAlpha" dy="1.2" result="lipBelow" />
        <feFlood floodColor="#6f8fbd" floodOpacity="0.4" />
        <feComposite in2="lipBelow" operator="in" result="rimLight" />
        <feOffset in="SourceAlpha" dy="-1.2" result="lipAbove" />
        <feFlood floodColor="#01050c" floodOpacity="0.9" />
        <feComposite in2="lipAbove" operator="in" result="rimDark" />
        <feMerge>
          <feMergeNode in="rimLight" />
          <feMergeNode in="rimDark" />
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="shade" />
          <feMergeNode in="light" />
        </feMerge>
      </filter>
    </svg>
  );
}
