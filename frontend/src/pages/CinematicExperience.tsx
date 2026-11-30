import React from 'react';
import { useNavigate } from 'react-router-dom';
import VideoScrollPlayer from '../components/cinematic/VideoScrollPlayer';
import ForensicPlatformSection from '../components/cinematic/ForensicPlatformSection';

export const CinematicExperience: React.FC = () => {
  const navigate = useNavigate();

  const handleVideoEnd = () => {
    // Scroll progress reached 100% of the video animation
  };

  const handleEnterPlatform = () => {
    navigate('/dashboard');
  };

  return (
    <div className="relative w-full bg-[#050505] text-white selection:bg-[#FF303A] selection:text-white font-sans overflow-x-hidden min-h-screen">
      {/* ─────────────────────────────────────────────────────────────
          1. KHOJX AI SCROLLABLE ANIMATION HERO (PINNED FULLSCREEN STAGE)
          Scrubs the attached video frame-by-frame with zero clutter overlay.
          Full-bleed 100vw × 100vh canvas with fluid GSAP interpolation.
      ─────────────────────────────────────────────────────────────── */}
      <VideoScrollPlayer
        onVideoEnd={handleVideoEnd}
        onEnterPlatform={handleEnterPlatform}
        trackHeight="450vh"
      />

      {/* ─────────────────────────────────────────────────────────────
          2. CONNECTED INVESTIGATION SUITE (PLATFORM COCKPIT & PILLARS)
          Flows seamlessly once 100% video scroll progress is reached.
      ─────────────────────────────────────────────────────────────── */}
      <div id="forensic-cockpit">
        <ForensicPlatformSection />
      </div>
    </div>
  );
};

export default CinematicExperience;
