import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Facebook, Play, X } from 'lucide-react';
import { Button, Section, SectionHeading } from '../ui/Primitives';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { useVideos, type Video } from '../../hooks/useVideos';
import { videoTitle } from '../../../data/content/videos';
import { useLang } from '../../i18n/lang';

const FIRST = 6;

// Plays one video in Facebook's own player. Nothing loads from Facebook until a visitor opens a video.
const Player: React.FC<{ video: Video; title: string; onClose: () => void }> = ({ video, title, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);
  const [w, h] = video.portrait ? [405, 720] : [1280, 720];
  const src = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video.url)}&show_text=false&autoplay=true&width=${w}&height=${h}`;
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/80"
      style={{ width: video.portrait ? 'min(92vw, 405px, calc((100dvh - 150px) * 9 / 16))' : 'min(94vw, 960px, calc((100dvh - 150px) * 16 / 9))' }}
    >
      <div className="mb-3 flex items-center justify-between gap-3 text-white">
        <p data-no-translate className="line-clamp-2 min-w-0 pt-1 text-[15px] font-semibold leading-normal">{title}</p>
        <button type="button" onClick={onClose} aria-label="Close video" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/30">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className={`overflow-hidden rounded-xl bg-black ${video.portrait ? 'aspect-[9/16]' : 'aspect-video'}`}>
        <iframe src={src} title={title} className="h-full w-full border-0" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen />
      </div>
      <a href={video.url} target="_blank" rel="noopener" className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-white/80 hover:text-white">
        <ExternalLink className="h-4 w-4" aria-hidden="true" /> Watch on Facebook
      </a>
    </dialog>
  );
};

// Videos from the Facebook page. Renders nothing until there is at least one.
const VideoGallery: React.FC = () => {
  const videos = useVideos();
  const { lang, tx } = useLang();
  const contact = ContentRepository.getContact();
  const [all, setAll] = useState(false);
  const [playing, setPlaying] = useState<Video | null>(null);
  if (!videos.length) return null;

  const titleOf = (v: Video) => videoTitle(v, lang) || tx('InTaxBD video');
  const tall = videos.some((v) => v.portrait);
  const shown = all ? videos : videos.slice(0, FIRST);

  return (
    <Section id="videos" className="border-t border-rule">
      <SectionHeading title="Watch and learn" intro="Short videos about income tax and returns, from our Facebook page." />
      <ul data-reveal className={`mt-8 grid gap-x-4 gap-y-7 md:mt-12 md:gap-x-6 ${tall ? 'grid-cols-2 md:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {shown.map((v, i) => (
          <li key={v.id} className="rv-fade" style={{ '--d': `${(i % 3) * 90}ms` } as React.CSSProperties}>
            <button type="button" onClick={() => setPlaying(v)} className="group block w-full text-left">
              <span className="sr-only">Play video</span>
              <span className={`relative block overflow-hidden rounded-xl border border-rule bg-night ${tall ? 'aspect-[4/5]' : 'aspect-video'}`}>
                {v.thumb ? (
                  <img src={`${import.meta.env.BASE_URL}${v.thumb}`} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                ) : (
                  <Facebook className="absolute right-3 top-3 h-6 w-6 text-white/40" aria-hidden="true" />
                )}
                <span className="absolute inset-0 transition-colors group-hover:bg-night/20" aria-hidden="true">
                  <span className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-full bg-leaf text-[#0E1B33] shadow-lg transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
              </span>
              <span data-no-translate className="mt-2 line-clamp-2 pt-1 text-[15px] font-semibold leading-normal text-ink group-hover:text-brand">{titleOf(v)}</span>
              {v.date && (
                <span data-no-translate className="mt-1 block text-[13px] text-muted">
                  {new Date(`${v.date}T00:00:00`).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        {!all && videos.length > FIRST && <Button variant="outline" onClick={() => setAll(true)}>Show more videos</Button>}
        <Button variant="outline" href={`${contact.facebookHref}/videos`}>
          <Facebook className="h-4 w-4" aria-hidden="true" /> See all on Facebook
        </Button>
      </div>
      {playing && <Player video={playing} title={titleOf(playing)} onClose={() => setPlaying(null)} />}
    </Section>
  );
};

export default VideoGallery;
