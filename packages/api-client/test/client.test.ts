import { describe, expect, it } from 'vitest';
import { AgrobaysClient, ApiError } from '../src';
import { MockApi } from '../src/mock';

const base = 'http://api.test/api/v1';
const mock = new MockApi();

function client(token?: string) {
  return new AgrobaysClient({ baseUrl: base, token, fetch: mock.fetch });
}

async function signIn(email = 'obi@agrobays.test') {
  const { token } = await client().auth.login({ email, password: 'password' });

  return client(token);
}

describe('AgrobaysClient against the mock API', () => {
  it('logs in and returns the user with their workspace', async () => {
    const result = await client().auth.login({ email: 'obi@agrobays.test', password: 'password' });

    expect(result.token).toBeTruthy();
    expect(result.user.tenant?.name).toBe('Eggs@Agrobays');
  });

  it('raises a validation error for wrong credentials', async () => {
    const attempt = client().auth.login({ email: 'obi@agrobays.test', password: 'nope' });

    await expect(attempt).rejects.toMatchObject({ status: 422 });
    await expect(attempt).rejects.toBeInstanceOf(ApiError);
  });

  it('rejects protected calls without a token', async () => {
    await expect(client().dashboard.summary()).rejects.toMatchObject({ isUnauthorized: true });
  });

  it('paginates collections and caps the page size', async () => {
    const api = await signIn();
    const first = await api.actors.list({ per_page: 4 });
    const second = await api.actors.list({ per_page: 4, page: 2 });
    const capped = await api.actors.list({ per_page: 5000 });

    expect(first.data).toHaveLength(4);
    expect(first.meta).toMatchObject({ total: 6, last_page: 2, from: 1, to: 4 });
    expect(second.data).toHaveLength(2);
    expect(capped.meta.per_page).toBe(100);
  });

  it('pseudonymises genealogy for buyers even when they ask for the full view', async () => {
    const buyer = await signIn('buyer@agrobays.test');
    const genealogy = await buyer.batches.genealogy('AB-2291', 'full');

    const events = await buyer.batches.events('AB-2291');

    expect(genealogy.view).toBe('buyer');
    expect(genealogy.detail.producer).toMatch(/^Hidden/);
    expect(JSON.stringify(events.data)).not.toContain('Danjuma');
  });

  it('serves the public crate lookup without a token', async () => {
    const crate = await client().public.crate('ab-2291');

    expect(crate.traced).toBe(true);
    expect(JSON.stringify(crate)).not.toContain('Ibrahim');
  });

  it('refuses a certificate for a run with gaps', async () => {
    const api = await signIn();
    const run = await api.validation.latest('AB-2360', 'pv_domestic_1_0');

    await expect(api.documents.generate(run.id)).rejects.toMatchObject({ status: 422 });
  });

  it('keeps validation for client admins and operators', async () => {
    const buyer = await signIn('buyer@agrobays.test');

    await expect(buyer.validation.latest('AB-2291', 'pv_domestic_1_0')).rejects.toMatchObject({ isForbidden: true });
    await expect(buyer.documents.list()).resolves.toMatchObject({ meta: { current_page: 1 } });
  });

  it('downloads the issued file with its content hash', async () => {
    const api = await signIn();
    const [listed] = (await api.documents.list()).data;
    const document = await api.documents.find(listed!.id);

    const json = await api.documents.download(document.id, 'json');
    const pdf = await api.documents.download(document.id, 'pdf');

    expect(json.headers.get('X-Content-Hash')).toBe(document.content_hash);
    expect(await json.json()).toMatchObject({ number: document.number });
    expect(pdf.headers.get('Content-Type')).toBe('application/pdf');
    expect((await pdf.text()).startsWith('%PDF-')).toBe(true);
  });

  it('raises the API error when a download is refused', async () => {
    await expect(client().documents.download('doc_814', 'pdf')).rejects.toMatchObject({ isUnauthorized: true });
  });

  it('shows actor codes instead of names on the dashboard for buyers', async () => {
    const admin = await (await signIn()).dashboard.summary();
    const buyer = await (await signIn('buyer@agrobays.test')).dashboard.summary();

    expect(admin.attention[0]!.title).toContain('Rigasa Poultry');
    expect(buyer.attention[0]!.title).toContain('ACT-0047');
    expect(JSON.stringify(buyer.attention)).not.toContain('Rigasa Poultry');
  });

  it('downloads each format a document offers, and only those', async () => {
    const api = await signIn();
    const records = await api.documents.find('doc_817');

    expect(Object.keys(records.downloads)).toEqual(['pdf', 'json', 'csv']);
    expect((await api.documents.download(records.id, 'csv')).headers.get('Content-Type')).toBe('text/csv');
    await expect(api.documents.download('doc_814', 'csv')).rejects.toMatchObject({ isValidation: true });
  });
});
