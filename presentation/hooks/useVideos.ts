import { useEffect, useState } from 'react';
import { MANUAL_VIDEOS, orderVideos } from '../../data/content/videos';

export interface Video { id: string; url: string; title: string; titleBn?: string; date?: string | null; portrait?: boolean; ratio?: number | null; thumb?: string | null }

const idOf = (url: string) => url.match(/(\d{6,})\/?(?:[?#].*)?$/)?.[1] ?? url;
const manual: Video[] = MANUAL_VIDEOS.map((v) => ({ ...v, id: idOf(v.url) }));

let cache: Promise<Video[]> | null = null;

// Hand-picked videos plus /fb-videos.json, which CI refreshes from the Facebook page every few hours.
// `loading` lets a caller hold the space so the page does not jump.
export const useVideos = (): { videos: Video[]; loading: boolean } => {
  const [state, setState] = useState({ videos: manual, loading: true });
  useEffect(() => {
    cache ??= fetch(`${import.meta.env.BASE_URL}fb-videos.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? (r.json() as Promise<{ items: Video[] }>) : { items: [] }))
      .then(({ items }) => {
        const byId = new Map(items.map((v) => [v.id, v]));
        // A hand-picked video that was also fetched keeps its own title and gains the cover picture and date.
        const picked = manual.map((m) => ({ ...byId.get(m.id), ...m }));
        const ids = new Set(picked.map((v) => v.id));
        return [...picked, ...orderVideos(items.filter((v) => !ids.has(v.id)))];
      })
      .catch(() => manual);
    let live = true;
    cache.then((videos) => live && setState({ videos, loading: false }));
    return () => { live = false; };
  }, []);
  return state;
};
