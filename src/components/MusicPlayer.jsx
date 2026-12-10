import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';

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

export default function MusicPlayer({ isBattle = false }) {
  const playerContainerRef = useRef(null);
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const wantsPlayRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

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
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            if (event.data === YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            } else if (
              event.data === YT.PlayerState.PAUSED ||
              event.data === YT.PlayerState.ENDED
            ) {
              setIsPlaying(false);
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

  const handleTogglePlay = () => {
    if (!readyRef.current || !playerRef.current) {
      wantsPlayRef.current = !wantsPlayRef.current;
      return;
    }
    try {
      if (isPlaying) {
        wantsPlayRef.current = false;
        playerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        wantsPlayRef.current = true;
        playerRef.current.setVolume(45);
        if (isMuted) {
          playerRef.current.unMute();
          setIsMuted(false);
        }
        playerRef.current.playVideo();
        setIsPlaying(true);
      }
    } catch {
      // Ignore player errors
    }
  };

  const handleToggleMute = (e) => {
    e.stopPropagation();
    if (!readyRef.current || !playerRef.current) return;
    try {
      if (isMuted) {
        playerRef.current.unMute();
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
      {/* Hidden YouTube audio iframe */}
      <div
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-[1px] w-[1px] overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <div ref={playerContainerRef} />
      </div>

      {/* Floating sleek Music Control Pill */}
      <div
        className={`fixed z-40 flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 shadow-lg backdrop-blur-md transition-all ${
          isBattle
            ? 'bottom-4 right-4 border-white/20 bg-slate-900/80 text-white'
            : 'bottom-5 right-5 border-[#E2E8F0] bg-white/95 text-[#1E293B]'
        }`}
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          title={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition ${
            isPlaying
              ? 'bg-[#10B981] text-white hover:bg-[#059669]'
              : isBattle
              ? 'bg-white/15 text-white hover:bg-white/25'
              : 'bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]'
          }`}
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <Music className={`h-3.5 w-3.5 ${isPlaying ? 'animate-pulse' : ''}`} />
          <span>{isPlaying ? 'Đang phát nhạc' : 'Bật nhạc nền'}</span>
        </button>

        {isPlaying && (
          <button
            type="button"
            onClick={handleToggleMute}
            title={isMuted ? 'Mở tiếng nhạc' : 'Tắt tiếng nhạc'}
            aria-label={isMuted ? 'Mở tiếng nhạc' : 'Tắt tiếng nhạc'}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
              isBattle
                ? 'text-white/80 hover:bg-white/15 hover:text-white'
                : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]'
            }`}
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </>
  );
}
