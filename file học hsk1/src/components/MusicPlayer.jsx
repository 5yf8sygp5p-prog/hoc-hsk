import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { tr } from '../data/i18n';

const YOUTUBE_VIDEO_ID = 'aJACDvEmR7s';

let ytApiPromise = null;

function loadYouTubeIframeAPI() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const existing = document.getElementById('yt-iframe-api-script');
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      resolve(window.YT);
    };
    if (!existing) {
      const tag = document.createElement('script');
      tag.id = 'yt-iframe-api-script';
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

const MusicPlayer = forwardRef(function MusicPlayer({ isBattle = false, lang = 'vi' }, ref) {
  const playerContainerRef = useRef(null);
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const wantsPlayRef = useRef(false);

  const [isMuted, setIsMuted] = useState(false);

  const startPlaybackNow = () => {
    wantsPlayRef.current = true;
    if (!readyRef.current || !playerRef.current) return;
    try {
      playerRef.current.setVolume(45);
      if (!isMuted) {
        playerRef.current.unMute();
      }
      playerRef.current.playVideo();
    } catch {
      // Ignore autoplay errors
    }
  };

  const stopPlaybackNow = () => {
    wantsPlayRef.current = false;
    if (!readyRef.current || !playerRef.current) return;
    try {
      playerRef.current.pauseVideo();
    } catch {
      // Ignore pause errors
    }
  };

  useImperativeHandle(ref, () => ({
    startBattleMusic: startPlaybackNow,
    stopBattleMusic: stopPlaybackNow,
  }));

  useEffect(() => {
    let cancelled = false;

    loadYouTubeIframeAPI().then((YT) => {
      if (cancelled || !YT || !playerContainerRef.current) return;

      playerRef.current = new YT.Player(playerContainerRef.current, {
        height: '1',
        width: '1',
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            readyRef.current = true;
            event.target.setVolume(45);
            if (wantsPlayRef.current) {
              event.target.unMute();
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            if (event.data === YT.PlayerState.ENDED && wantsPlayRef.current) {
              event.target.seekTo(0);
              event.target.playVideo();
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy?.();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
      readyRef.current = false;
    };
  }, []);

  // Automatically start when entering battle, automatically pause when exiting battle
  useEffect(() => {
    if (isBattle) {
      startPlaybackNow();
    } else {
      stopPlaybackNow();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBattle]);

  const handleToggleMute = () => {
    if (!readyRef.current || !playerRef.current) return;
    try {
      if (isMuted) {
        playerRef.current.unMute();
        playerRef.current.setVolume(45);
        playerRef.current.playVideo();
        setIsMuted(false);
      } else {
        playerRef.current.mute();
        setIsMuted(true);
      }
    } catch {
      // Ignore mute errors
    }
  };

  return (
    <>
      {/* Persistent hidden YouTube iframe so user-click gesture from Lobby starts audio instantly */}
      <div
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-[1px] w-[1px] overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <div ref={playerContainerRef} />
      </div>

      {/* Subtle compact music mute indicator ONLY shown during 3D Battle */}
      {isBattle && (
        <button
          type="button"
          onClick={handleToggleMute}
          title={
            isMuted
              ? tr(lang, 'Bật lại nhạc trận đấu', 'Unmute battle music')
              : tr(lang, 'Tắt nhạc trận đấu', 'Mute battle music')
          }
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-900/75 px-3 py-1.5 text-xs font-bold text-white/90 shadow-lg backdrop-blur-md transition hover:bg-slate-800"
        >
          <Music className={`h-3.5 w-3.5 text-emerald-400 ${!isMuted ? 'animate-pulse' : ''}`} />
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-rose-400" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
          )}
        </button>
      )}
    </>
  );
});

export default MusicPlayer;
