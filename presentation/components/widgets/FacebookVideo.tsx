import React, { useEffect, useRef, useState } from 'react';
import { VolumeX } from 'lucide-react';

interface FbPlayer { play: () => void; unmute: () => void; isMuted: () => boolean; subscribe: (event: string, fn: () => void) => void }
interface FbReady { type: string; id: string; instance: FbPlayer }
interface FbSdk {
  init: (o: { version: string; xfbml: boolean }) => void;
  XFBML: { parse: (el: HTMLElement) => void };
  Event: { subscribe: (e: 'xfbml.ready', fn: (m: FbReady) => void) => void; unsubscribe: (e: 'xfbml.ready', fn: (m: FbReady) => void) => void };
}
declare global { interface Window { FB?: FbSdk } }

let sdk: Promise<void> | null = null;
// Loaded only when a visitor opens a video. Always go through window.FB afterwards: Facebook first puts a
// stand-in there and swaps it for the real one, and calls on a kept copy of the stand-in are lost.
const loadSdk = () => {
  sdk ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://connect.facebook.net/en_US/sdk.js';
    s.async = true;
    s.onload = () => {
      if (!window.FB) return reject(new Error('Facebook SDK missing'));
      window.FB.init({ version: 'v27.0', xfbml: false });
      resolve();
    };
    s.onerror = () => reject(new Error('Facebook SDK blocked'));
    document.head.appendChild(s);
  }).catch((e) => { sdk = null; throw e; });
  return sdk;
};

let count = 0;

// Facebook's own player, so plays count as views on the page. Its plain embed ignores autoplay, so we start it
// through Facebook's SDK. 
// Facebook's page forbids sound until the visitor taps inside its frame, so a button of ours cannot turn it on.
// Instead a label asks for a tap on the video: the first tap pauses it, and we answer by resuming with sound.
// If the SDK is blocked or slow, the plain embed is shown.
const FacebookVideo: React.FC<{ url: string; title: string; portrait?: boolean; onEnd: () => void }> = ({ url, title, portrait, onEnd }) => {
  const box = useRef<HTMLDivElement>(null);
  const end = useRef(onEnd);
  end.current = onEnd;
  const [muted, setMuted] = useState(false); // false until the player is ready
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const id = `fb-video-${++count}`;
    let live = true;
    let poll = 0;
    let unlocked = false; // only the first tap means "sound"; later ones pause as usual
    const giveUp = window.setTimeout(() => live && setPlain(true), 9000);
    const ready = (m: FbReady) => {
      if (!live || m.type !== 'video' || m.id !== id) return;
      window.clearTimeout(giveUp);
      m.instance.subscribe('finishedPlaying', () => live && end.current());
      m.instance.play();
      m.instance.subscribe('paused', () => {
        if (!live || !m.instance.isMuted() || unlocked) return;
        unlocked = true;
        m.instance.unmute();
        m.instance.play();
      });
      // Facebook sends no event for sound, and visitors can also use the player's own control.
      const sync = () => setMuted(m.instance.isMuted());
      sync();
      poll = window.setInterval(sync, 500);
    };
    loadSdk().then(() => {
      const sdkNow = window.FB;
      if (!live || !sdkNow) return;
      const el = document.createElement('div');
      el.id = id;
      el.className = 'fb-video';
      el.dataset.href = url;
      el.dataset.autoplay = 'true';
      el.dataset.allowfullscreen = 'true';
      el.dataset.showText = 'false';
      el.dataset.width = String(host.clientWidth);
      host.replaceChildren(el);
      sdkNow.Event.subscribe('xfbml.ready', ready);
      sdkNow.XFBML.parse(host);
    }).catch(() => live && setPlain(true));
    return () => {
      live = false;
      window.clearTimeout(giveUp);
      window.clearInterval(poll);
      window.FB?.Event.unsubscribe('xfbml.ready', ready);
      host.replaceChildren();
    };
  }, [url]);

  if (plain) {
    const [w, h] = portrait ? [405, 720] : [1280, 720];
    return (
      <iframe
        src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true&width=${w}&height=${h}`}
        title={title} className="h-full w-full border-0" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="relative w-full">
        <div ref={box} className="flex w-full justify-center" />
        {muted && (
          <span className="pointer-events-none absolute bottom-16 left-1/2 inline-flex min-h-[46px] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-leaf px-5 text-[15px] font-semibold text-[#0E1B33] shadow-lg">
            <VolumeX className="h-5 w-5" aria-hidden="true" /> Tap for sound
          </span>
        )}
      </div>
    </div>
  );
};

export default FacebookVideo;
