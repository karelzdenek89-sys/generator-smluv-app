import assert from 'node:assert/strict';
import { POST } from '../app/smlouva-o-dilo/predvyplnit/route';
import { parseWorkPrefill } from '../lib/work-prefill';

const endpoint = 'https://www.smlouvahned.cz/smlouva-o-dilo/predvyplnit';
const origin = 'https://www.majitel365.cz';
const form = 'application/x-www-form-urlencoded';

function request(body: string, from = origin, contentType = form, url = endpoint) {
  return POST(new Request(url, { method: 'POST', headers: { origin: from, 'content-type': contentType }, body }));
}

async function main() {
  const valid = 'kind=okna&count=3&agreedCzk=45000&vat=included';
  assert.deepEqual(parseWorkPrefill(valid), {
    workTitle: 'Výměna výplní otvorů',
    workDescription: 'Výměna výplní otvorů v rozsahu 3 ks.',
    priceAmount: '45000',
    currency: 'Kč',
    vatIncluded: true,
  });
  assert.deepEqual(parseWorkPrefill('kind=rekonstrukce'), { workTitle: 'Rekonstrukce' });
  assert.equal(parseWorkPrefill('kind=okna&count=5000&agreedCzk=1000000000&vat=excluded')?.vatIncluded, false);
  assert.equal(parseWorkPrefill('kind=okna&count=1&agreedCzk=1&vat=included')?.priceAmount, '1');

  for (const body of [
    '', 'kind=__proto__', 'kind=constructor', 'kind=hypoteka', 'kind=okna&kind=okna',
    'kind=okna&count=5001', 'kind=okna&count=0', 'kind=okna&count=2.5', 'kind=okna&count=-1',
    'kind=rekonstrukce&count=3', 'kind=plot&agreedCzk=123', 'kind=plot&vat=included',
    'kind=plot&agreedCzk=1000000001&vat=included', 'kind=plot&agreedCzk=1e2&vat=included',
    'kind=plot&agreedCzk=0&vat=excluded', 'kind=plot&agreedCzk=5&vat=no',
    'kind=okna&priceAmount=123', 'kind=okna&low=100', 'kind=okna&email=x',
    'kind=okna&workDescription=%3Cscript%3E', 'kind=okna&tier=complete', 'kind=okna&package=work_order',
    'kind=okna&' + '&'.repeat(300),
  ]) {
    assert.equal(parseWorkPrefill(body), null, body);
    assert.equal((await request(body)).status, 400, body);
  }

  for (const from of ['', 'null', 'https://www.majitel365.cz.example.com', 'https://majitel365.cz']) {
    assert.equal((await request(valid, from)).status, 403);
  }
  assert.equal((await request(valid, origin, 'application/json')).status, 415);
  assert.equal((await request(valid, origin, form, endpoint + '?agreedCzk=100')).status, 400);
  const response = await request(valid);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('set-cookie'), null);
  assert.match(response.headers.get('cache-control') || '', /no-store/);
  assert.match(response.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
  const html = await response.text();
  assert.match(html, /location.replace\('\/smlouva-o-dilo'\)/);
  assert.doesNotMatch(html, /localStorage|fetch\(|checkout|analytics/i);
  process.env.WINDOW_LOCAL = '1';
  process.env.VERCEL = '1';
  assert.equal((await request(valid, 'http://localhost:4782')).status, 403);
  delete process.env.VERCEL;
  assert.equal((await request(valid, 'http://localhost:4782')).status, 200);
  console.log('Work prefill checks passed');
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
