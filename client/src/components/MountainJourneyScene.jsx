import React, { useEffect, useRef } from 'react';

export default function MountainJourneyScene() {
  const videoRef = useRef(null);
  const wrapperRef = useRef(null);
  const scrollVelocityRef = useRef(0);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.pause();
    lastScrollYRef.current = window.scrollY;

    let animationFrameId;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollYRef.current);
      lastScrollYRef.current = currentY;

      // Boost drive velocity based on how fast the user scrolls
      scrollVelocityRef.current = Math.min(
        scrollVelocityRef.current + delta * 0.035,
        2.8
      );
    };

    const tick = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

      // Subtle cinematic camera push-in tied directly to scroll position
      if (wrapperRef.current) {
        const scale = 1.03 + progress * 0.09;
        const translateY = -progress * 22;
        wrapperRef.current.style.transform = `scale(${scale}) translate3d(0, ${translateY}px, 0)`;
      }

      // Smoothly decay drive momentum when scrolling stops
      scrollVelocityRef.current *= 0.91;

      if (scrollVelocityRef.current > 0.06) {
        // Clamp playbackRate between 0.25x and 2.5x so hardware decoding stays 60fps
        video.playbackRate = Math.min(
          Math.max(scrollVelocityRef.current, 0.25),
          2.5
        );
        if (video.paused) {
          video.play().catch(() => {});
        }
      } else {
        scrollVelocityRef.current = 0;
        if (!video.paused) {
          video.pause();
        }
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    animationFrameId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        backgroundColor: '#bae6fd',
      }}
    >
      <div
        ref={wrapperRef}
        style={{
          width: '100%',
          height: '100%',
          willChange: 'transform',
        }}
      >
        <video
          ref={videoRef}
          src="/highway-drive.mp4"
          loop
          muted
          playsInline
          preload="auto"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            filter: 'brightness(0.96) contrast(1.05) saturate(1.08)',
          }}
        />
      </div>

      {/* Light atmospheric tint so translucent glass cards & dark text stay crisp */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(240,249,255,0.14) 50%, rgba(255,255,255,0.26) 100%)',
        }}
      />
    </div>
  );
}