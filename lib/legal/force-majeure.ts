// § 2913 odst. 2 OZ a NS 23 Cdo 125/2022. Shodná doložka ve smlouvách a překladech.
const current = {
  cs: 'Povinnosti nahradit škodu se strana zprostí, prokáže-li, že jí ve splnění smluvní povinnosti zabránila mimořádná, nepředvídatelná a nepřekonatelná překážka vzniklá nezávisle na její vůli (§ 2913 odst. 2 OZ). To neplatí pro překážku z jejích osobních poměrů, vzniklou až v době jejího prodlení nebo takovou, kterou měla podle smlouvy překonat. Vyšší moc sama o sobě neruší dluh. Dotčená strana druhou stranu neprodleně písemně informuje a po odpadnutí překážky bez odkladu pokračuje v plnění.',
  en: 'A party is relieved of liability for damages if it proves that an extraordinary, unforeseeable and insurmountable obstacle beyond its control prevented performance (§ 2913(2) of the Civil Code). This does not apply to personal circumstances, obstacles arising after the party was already in default or obstacles it agreed to overcome. Force majeure does not by itself discharge a debt. The affected party shall promptly notify the other party in writing and resume performance without delay once the obstacle ceases.',
  ua: 'Сторона звільняється від обов’язку відшкодувати шкоду, якщо доведе, що виконанню договору завадила надзвичайна, непередбачувана та непереборна перешкода, яка виникла незалежно від її волі (§ 2913 ч. 2 ЦК). Це не стосується особистих обставин, перешкод, що виникли вже під час прострочення, або тих, які сторона зобов’язалася подолати. Форс-мажор сам собою не припиняє борг. Сторона негайно письмово повідомляє іншу сторону і без зволікання відновлює виконання після усунення перешкоди.',
};

const legacy = {
  cs: 'Žádná ze smluvních stran neodpovídá za nesplnění nepeněžitých povinností způsobené vyšší mocí (vis maior), tj. událostí mimořádnou, nepředvídatelnou a nepřekonatelnou (§ 2913 odst. 2 OZ). Vyšší moc se nevztahuje na povinnost zaplatit peněžitou částku. Strana postižená vyšší mocí je povinna neprodleně písemně informovat druhou stranu a po odpadnutí překážky neprodleně pokračovat v plnění.',
  en: 'Neither contracting party is liable for failure to perform non-monetary obligations caused by force majeure (vis maior), i.e. an extraordinary, unforeseeable and insurmountable event (§ 2913(2) of the Civil Code). Force majeure does not apply to the obligation to pay a sum of money. A party affected by force majeure shall inform the other party in writing without delay and resume performance without delay once the obstacle has ceased.',
  ua: 'Жодна зі сторін не відповідає за невиконання негрошових обов’язків, спричинене непереборною силою (vis maior), тобто надзвичайною, непередбачуваною та непереборною подією (§ 2913 ч. 2 ЦК). Непереборна сила не поширюється на обов’язок сплатити грошову суму. Сторона, яка зазнала дії непереборної сили, зобов’язана негайно письмово повідомити іншу сторону та після усунення перешкоди негайно продовжити виконання.',
};

export function forceMajeureClause(version: unknown, locale: keyof typeof current = 'cs') {
  return version === 1 ? legacy[locale] : current[locale];
}

export function infrastructureClause(version: unknown) {
  if (version === 1) return 'Za vyšší moc se považuje i plošný výpadek kritické internetové infrastruktury nebo kybernetický útok vedený proti systémům smluvní strany, která prokáže, že měla přijata přiměřená organizační a technická bezpečnostní opatření. Vyšší moc se nevztahuje na povinnost zaplatit peněžitou částku. Strana postižená vyšší mocí je povinna neprodleně písemně informovat druhou stranu a po odpadnutí překážky neprodleně pokračovat v plnění.';
  return current.cs + ' U výpadku infrastruktury či kybernetického útoku musí být tyto podmínky také splněny.';
}
