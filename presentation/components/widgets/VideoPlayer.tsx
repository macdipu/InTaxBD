import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, MessageCircle, SkipForward, X } from 'lucide-react';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { videoTitle } from '../../../data/content/videos';
import { track } from '../../analytics';
import type { Video } from '../../hooks/useVideos';
import { useLang } from '../../i18n/lang';

// Plays videos in Facebook's own player. Nothing loads from Facebook until a visitor opens one.
const VideoPlayer: React.FC<{ videos: Video[]; start: number; onClose: () => void }> = ({ videos, start, onClose }) => {
  const [i, setI] = useState(start);
  const ref = useRef<HTMLDialogElement>(null);
  const { lang, tx } = useLang();
  const contact = ContentRepository.getContact();
  const video = videos[i];
  const title = videoTitle(video, lang) || tx('InTaxBD video');

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);
  useEffect(() => { track('video_play', { id: video.id }); }, [video.id]);

  const [w, h] = video.portrait ? [405, 720] : [1280, 720];
  const src = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video.url)}&show_text=false&autoplay=true&width=${w}&height=${h}`;
  const ask = `Hello InTaxBD, I watched your video "${videoTitle(video, 'en') || video.url}" and I have a question.`;
  const action = 'inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg px-3 text-[14.5px] font-semibold';
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 text-left backdrop:bg-black/80"
      style={{ width: video.portrait ? 'min(92vw, 405px, calc((100dvh - 220px) * 9 / 16))' : 'min(94vw, 960px, calc((100dvh - 220px) * 16 / 9))' }}
    >
      <div className="mb-3 flex items-center justify-between gap-3 text-white">
        <p data-no-translate className="line-clamp-2 min-w-0 pt-1 text-[15px] font-semibold leading-normal">{title}</p>
        <button type="button" onClick={onClose} aria-label="Close video" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/30">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className={`overflow-hidden rounded-xl bg-black ${video.portrait ? 'aspect-[9/16]' : 'aspect-video'}`}>
        <iframe key={video.id} src={src} title={title} className="h-full w-full border-0" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen />
      </div>
      <div className="mt-3 flex gap-2">
        <a href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(ask)}`} target="_blank" rel="noopener" className={`${action} bg-leaf text-[#0E1B33]`}>
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> Ask us about this
        </a>
        {videos.length > 1 && (
          <button type="button" onClick={() => setI((i + 1) % videos.length)} className={`${action} bg-white/15 text-white hover:bg-white/30`}>
            <SkipForward className="h-4 w-4 shrink-0" aria-hidden="true" /> Next video
          </button>
        )}
      </div>
      <a href={video.url} target="_blank" rel="noopener" className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-white/80 hover:text-white">
        <ExternalLink className="h-4 w-4" aria-hidden="true" /> Watch on Facebook
      </a>
    </dialog>
  );
};

export default VideoPlayer;
