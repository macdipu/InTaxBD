import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { videoLabel, videoTitle } from '../../../data/content/videos';
import { useRowScroll } from '../../hooks/useRowScroll';
import { useVideos } from '../../hooks/useVideos';
import { useLang } from '../../i18n/lang';
import VideoPlayer from '../widgets/VideoPlayer';

// Round video covers in the hero, like Facebook stories. A quick way in; the full shelf follows below.
const VideoStories: React.FC = () => {
  const { videos, loading } = useVideos();
  const { lang, tx } = useLang();
  const [playing, setPlaying] = useState<number | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const { ref, more, slide, row } = useRowScroll<HTMLUListElement>(videos.length);
  if (!videos.length) return loading ? <div className="mt-6 h-[148px]" aria-hidden="true" /> : null;

  const open = (i: number) => {
    setSeen((s) => [...s, videos[i].id]);
    setPlaying(i);
  };
  // Facebook-style round arrows, only where there is a mouse and only while there is more that way.
  const arrow = (show: boolean) =>
    `absolute top-[26px] z-10 hidden h-10 w-10 place-items-center rounded-full border border-rule bg-surface text-ink shadow-md transition-[opacity,transform] duration-200 hover:scale-110 motion-reduce:transition-none [@media(hover:hover)]:grid ${show ? 'opacity-100' : 'pointer-events-none opacity-0'}`;
  return (
    <div className="rv-fade mt-6 min-h-[148px]" style={{ '--d': '620ms' } as React.CSSProperties}>
      <p className="text-[14px] font-semibold text-ink">Quick tax answers, on video</p>
      <div className="relative -mx-5 mt-1 sm:-mx-3">
      <button type="button" onClick={() => slide(-1)} disabled={!more.left} aria-label="Earlier videos" className={`left-1 ${arrow(more.left)}`}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
      <button type="button" onClick={() => slide(1)} disabled={!more.right} aria-label="More videos" className={`right-1 ${arrow(more.right)}`}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
      <ul
        ref={ref}
        {...row}
        data-no-translate
        className={`flex select-none snap-x gap-2.5 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-1 pt-2.5 [scrollbar-width:none] sm:scroll-px-3 sm:px-3 [&::-webkit-scrollbar]:hidden ${more.right ? '[mask-image:linear-gradient(to_right,#000_calc(100%-56px),transparent)]' : ''}`}
      >
        {videos.map((v, i) => (
          <li key={v.id} className="w-[78px] shrink-0 snap-start">
            <button type="button" onClick={() => open(i)} aria-label={`${tx('Play video')}: ${videoTitle(v, lang) || tx('InTaxBD video')}`} className="group block w-full text-center">
              <span className={`relative mx-auto block h-[72px] w-[72px] rounded-full p-[3px] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none ${seen.includes(v.id) ? 'bg-rule' : 'story-ring'}`}>
                <span className="block h-full w-full overflow-hidden rounded-full border-[3px] border-paper bg-night">
                  {v.thumb && <img src={`${import.meta.env.BASE_URL}${v.thumb}`} alt="" className="h-full w-full scale-125 object-cover" />}
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full bg-leaf text-[#0E1B33] shadow" aria-hidden="true">
                  <Play className="ml-px h-3 w-3 fill-current" />
                </span>
              </span>
              <span className="mt-1.5 line-clamp-2 text-[12px] font-semibold leading-[1.4] text-ink">{videoLabel(v, lang) || tx('InTaxBD video')}</span>
            </button>
          </li>
        ))}
      </ul>
      </div>
      {playing !== null && <VideoPlayer videos={videos} start={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
};

export default VideoStories;
