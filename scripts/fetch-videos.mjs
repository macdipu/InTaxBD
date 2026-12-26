// Pulls the videos posted on the InTaxBD Facebook page and writes public/fb-videos.json, plus their
// cover pictures in public/fb-videos/ (Facebook's own picture links expire, so we keep a copy).
// Runs in CI before each build, on the same schedule as the NBR feed.
// Uses the official Graph API with the page's own access token (GitHub secret FB_PAGE_TOKEN).
// Never fails the build: without a token it does nothing, and on an error it keeps what the live site has.
import { createHash } from 'node:crypto';
import { writeFile, mkdir } from 'node:fs/promises';

const OUT = new URL('../public/fb-videos.json', import.meta.url);
const THUMBS = new URL('../public/fb-videos/', import.meta.url);
const LIVE = 'https://intaxbd.com';
const API = 'https://graph.facebook.com/v27.0';
const PAGE_ID = '952172131313207'; // facebook.com/intaxbd
const MAX_VIDEOS = 12;
const MAX_PAGES = 5; // 50 posts each
const BLANK_BYTES = 9000; // a cover this small is an almost empty opening frame
const token = process.env.FB_PAGE_TOKEN?.trim();

const auth = { authorization: `Bearer ${token}` }; // in a header, never in the address, so it cannot end up in a log
const get = (url, headers) => fetch(url, { headers, signal: AbortSignal.timeout(30000) });

// First line of the post, cut at a word, without links or hashtags.
const titleOf = (text = '') => {
  const line = text.split('\n').map((l) => l.replace(/https?:\/\/\S+|#\S+/g, '').replace(/\s+/g, ' ').trim()).find(Boolean) ?? '';
  return line.length <= 90 ? line : `${line.slice(0, 90).replace(/\s+\S*$/, '')}…`;
};

const videoIn = (post) => {
  const all = (post.attachments?.data ?? []).flatMap((a) => [a, ...(a.subattachments?.data ?? [])]);
  return all.find((a) => a.media_type === 'video' && /^https:\/\/(www|web|m)\.facebook\.com\//.test(a.url ?? a.target?.url ?? ''));
};

const download = async (src) => {
  try {
    const res = await get(src);
    const type = res.headers.get('content-type') ?? '';
    const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : type.includes('jpeg') ? 'jpg' : null;
    return res.ok && ext ? { ext, data: Buffer.from(await res.arrayBuffer()) } : null;
  } catch { return null; }
};

const saveThumb = async (id, pic) => {
  if (!pic) return null;
  await mkdir(THUMBS, { recursive: true });
  await writeFile(new URL(`${id}.${pic.ext}`, THUMBS), pic.data);
  return `fb-videos/${id}.${pic.ext}`;
};

// The video's cover. If it is almost blank, use the most detailed of the frames Facebook offers instead.
const coverOf = async (id, src) => {
  const cover = src ? await download(src) : null;
  if (cover && cover.data.length >= BLANK_BYTES) return cover;
  try {
    const { data = [] } = await (await get(`${API}/${id}/thumbnails`, auth)).json();
    const frames = (await Promise.all(data.slice(0, 12).map((t) => download(t.uri)))).filter(Boolean);
    return frames.sort((a, b) => b.data.length - a.data.length)[0] ?? cover;
  } catch { return cover; }
};

const save = (feed) => writeFile(OUT, `${JSON.stringify(feed, null, 2)}\n`);

const fromFacebook = async () => {
  const found = new Map();
  let after = '';
  for (let page = 0; page < MAX_PAGES && found.size < MAX_VIDEOS; page++) {
    const q = new URLSearchParams({
      limit: '50',
      fields: 'id,message,created_time,attachments{media_type,url,title,target,media,subattachments{media_type,url,title,target,media}}',
      ...(after ? { after } : {}),
    });
    const res = await get(`${API}/${PAGE_ID}/published_posts?${q}`, auth);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Facebook returned ${res.status}: ${body.error?.message ?? 'no details'}`);
    for (const post of body.data ?? []) {
      const v = videoIn(post);
      const id = String(v?.target?.id ?? post.id).replace(/\W/g, '');
      if (v && !found.has(id) && found.size < MAX_VIDEOS) found.set(id, { post, v });
    }
    after = body.paging?.next ? body.paging.cursors?.after ?? '' : '';
    if (!after) break;
  }
  const all = await Promise.all([...found].map(async ([id, { post, v }]) => {
    const img = v.media?.image;
    return {
      id,
      url: v.url ?? v.target.url,
      title: titleOf(post.message) || titleOf(v.title),
      date: post.created_time?.slice(0, 10) ?? null,
      portrait: Boolean(img && img.height > img.width),
      ratio: img?.width && img?.height ? Number((img.width / img.height).toFixed(4)) : null, // sizes the player
      cover: await coverOf(id, img?.src),
    };
  }));
  // The same video posted twice has the same cover. Keep one, preferring the post that has a title.
  const byCover = new Map();
  for (const v of all) {
    const key = v.cover ? createHash('sha1').update(v.cover.data).digest('hex') : v.id;
    const seen = byCover.get(key);
    if (!seen || (!seen.title && v.title)) byCover.set(key, v);
  }
  const items = await Promise.all([...byCover.values()].map(async ({ cover, ...v }) => ({ ...v, thumb: await saveThumb(v.id, cover) })));
  await save({ fetchedAt: new Date().toISOString(), items });
  console.log(`Facebook videos: ${items.length}`);
};

const fromLiveSite = async () => {
  const feed = await (await get(`${LIVE}/fb-videos.json`)).json();
  await Promise.all(feed.items.map(async (v) => { if (v.thumb) v.thumb = await saveThumb(v.id, await download(`${LIVE}/${v.thumb}`)); }));
  await save(feed);
  console.log(`Facebook videos: kept ${feed.items.length} from the live site`);
};

if (!token) console.log('Facebook videos skipped: FB_PAGE_TOKEN is not set.');
else {
  try { await fromFacebook(); } catch (e) {
    // "::warning::" shows this on the GitHub Actions run page.
    console.log(`::warning::Facebook videos not refreshed. ${e.message}`);
    try { await fromLiveSite(); } catch { /* keep the committed file */ }
  }
}
