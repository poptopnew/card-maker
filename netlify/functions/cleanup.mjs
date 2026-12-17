import { getStore } from '@netlify/blobs';

export default async () => {
  const store = getStore('christmas-cards');
  const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;

  let checked = 0;
  let expired = 0;
  let unknown = 0;
  let deleted = 0;
  let errors = 0;

  const { blobs } = await store.list();

  for (const blob of blobs) {
    checked++;

    try {
      const entry = await store.getMetadata(blob.key);
      const created = Date.parse(entry?.metadata?.created);

      if (!Number.isFinite(created)) {
        unknown++;
        continue;
      }

      if (created <= cutoff) {
        expired++;
        await store.delete(blob.key);
        deleted++;
      }
    } catch (error) {
      errors++;
      console.error('Cleanup error:', error);
    }
  }

  console.log(JSON.stringify({
    mode: 'AUTOMATIC DELETION',
    checked,
    expired,
    unknown,
    deleted,
    errors
  }));
};

export const config = {
  schedule: '@daily'
};
