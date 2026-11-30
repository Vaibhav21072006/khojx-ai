import React from 'react';
import VideoScrollPlayer from './VideoScrollPlayer';

interface HeroSectionProps {
  onExploreDemo?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreDemo }) => {
  return (
    <VideoScrollPlayer
      onEnterPlatform={onExploreDemo}
      trackHeight="450vh"
    />
  );
};

export default HeroSection;
