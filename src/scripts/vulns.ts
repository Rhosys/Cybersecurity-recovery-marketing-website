/**
 * Sort the vulnerability list by criticality or date and filter it by sector.
 * Without JavaScript the list is shown in full, most critical first.
 */
export function initVulnerabilityList(): void {
  const form = document.querySelector<HTMLFormElement>('[data-vuln-controls]');
  const body = document.querySelector<HTMLElement>('[data-vuln-rows]');
  const empty = document.querySelector<HTMLElement>('[data-vuln-empty]');
  if (!form || !body) return;
  const rows = Array.from(body.querySelectorAll<HTMLTableRowElement>('tr'));
  const critical = (r: HTMLTableRowElement) => [r.dataset.exploited === 'true' ? 1 : 0, Number(r.dataset.cvss), r.dataset.date ?? ''] as const;

  const apply = () => {
    const sort = (form.elements.namedItem('sort') as RadioNodeList).value;
    const sector = (form.elements.namedItem('sector') as RadioNodeList).value;
    const sorted = [...rows].sort((a, b) => {
      const [ea, ca, da] = critical(a);
      const [eb, cb, db] = critical(b);
      if (sort === 'date') return db.localeCompare(da) || cb - ca;
      return eb - ea || cb - ca || db.localeCompare(da);
    });
    let shown = 0;
    for (const r of sorted) {
      const sectors = (r.dataset.sectors ?? '').split(' ');
      const visible = sector === 'all' || sectors.includes(sector) || sectors.includes('all');
      r.hidden = !visible;
      if (visible) shown++;
      body.append(r);
    }
    if (empty) empty.hidden = shown > 0;
  };

  form.addEventListener('change', apply);
  form.hidden = false;
  apply();
}
