import { getStore } from '@netlify/blobs';

export default async () => {
  const store = getStore('christmas-cards');
  const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;

  let checked = 0;
  let expired = 0;
  let unknown = 0;

  const { blobs } = await store.list();

  for (const blob of blobs) {
    const entry = await store.getMetadata(blob.key);
    const created = Date.parse(entry?.metadata?.created);

    checked++;

    if (!Number.isFinite(created)) {
      unknown++;
      continue;
    }

    if (created <= cutoff) {
      expired++;
    }
  }

  console.log(JSON.stringify({
    mode: 'REPORT ONLY',
    checked,
    expired,
    unknown,
    deleted: 0
  }));
};

export const config = {
  schedule: '@daily'
};
