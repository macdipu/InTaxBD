import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Facebook, Play } from 'lucide-react';
import { SectionHeading } from '../ui/Primitives';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { videoTitle } from '../../../data/content/videos';
import { useRowScroll } from '../../hooks/useRowScroll';
import { useVideos } from '../../hooks/useVideos';
import { useLang } from '../../i18n/lang';
import VideoPlayer from '../widgets/VideoPlayer';

// Lines the first cover up with the page's text column while the row itself runs edge to edge.
const EDGE = 'max(var(--gut), calc((100vw - 72rem) / 2))';

// Videos from the Facebook page, in a swipeable row. Renders nothing until there is at least one.
const VideoGallery: React.FC = () => {
  const { videos } = useVideos();
  const { lang, tx } = useLang();
  const contact = ContentRepository.getContact();
  const [playing, setPlaying] = useState<number | null>(null);
  const { ref, more, slide, row } = useRowScroll<HTMLUListElement>(videos.length);
  if (!videos.length) return null;

  const arrow = 'grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 disabled:opacity-35 disabled:hover:bg-white/10';
  return (
    <section id="videos" className="on-dark overflow-x-clip bg-night py-12 text-white [--gut:1.25rem] sm:[--gut:2rem] md:py-20 md:[--gut:2.5rem]">
      <div className="flex items-end justify-between gap-6" style={{ paddingInline: EDGE }}>
        <SectionHeading onDark title="Tax questions, answered on video" intro="Short videos from our Facebook page." />
        <div className="hidden shrink-0 gap-2 md:flex">
          <button type="button" onClick={() => slide(-1)} disabled={!more.left} aria-label="Earlier videos" className={arrow}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
          <button type="button" onClick={() => slide(1)} disabled={!more.right} aria-label="More videos" className={arrow}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
        </div>
      </div>
      <ul
        ref={ref}
        {...row}
        data-reveal
        className="mt-7 flex select-none snap-x gap-3.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:mt-10 md:gap-5 [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: EDGE, scrollPaddingInline: EDGE }}
      >
        {videos.map((v, i) => (
          <li key={v.id} className="rv-fade w-[62vw] max-w-[220px] shrink-0 snap-start" style={{ '--d': `${Math.min(i, 5) * 80}ms` } as React.CSSProperties}>
            <button type="button" onClick={() => setPlaying(i)} className="group block w-full text-left">
              <span className="sr-only">Play video</span>
              <span className="relative block aspect-[9/14] overflow-hidden rounded-xl border border-white/10 bg-black">
                {v.thumb ? (
                  <img src={`${import.meta.env.BASE_URL}${v.thumb}`} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                ) : (
                  <Facebook className="absolute right-3 top-3 h-6 w-6 text-white/40" aria-hidden="true" />
                )}
                <span className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-full bg-leaf text-[#0E1B33] shadow-lg transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none" aria-hidden="true">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
              </span>
              <span data-no-translate className="mt-2 line-clamp-2 pt-1 text-[15px] font-semibold leading-normal group-hover:text-leaf">{videoTitle(v, lang) || tx('InTaxBD video')}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-5" style={{ paddingInline: EDGE }}>
        <a href={`${contact.facebookHref}/videos`} target="_blank" rel="noopener" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-white/80 hover:text-white">
          <Facebook className="h-5 w-5" aria-hidden="true" /> See all on Facebook
        </a>
      </div>
      {playing !== null && <VideoPlayer videos={videos} start={playing} onClose={() => setPlaying(null)} />}
    </section>
  );
};

export default VideoGallery;
