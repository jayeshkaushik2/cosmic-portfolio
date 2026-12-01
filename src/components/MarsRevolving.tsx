import React, { useEffect, useState } from 'react';
import './styles/MarsRevolving.css';

interface ExploreMarsProps {
  title?: string;
  imageUrl?: string;
  delayMs?: number;
}

export const MarsRevolving: React.FC<ExploreMarsProps> = ({
  title = 'See You on Mars',
  imageUrl = 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/62921/mars2-black.jpg',
  delayMs = 1000,
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [delayMs]);

  return (
    <div className="mars-container">
      <h1 className={`alpha ${isVisible ? 'in' : ''}`}>
        {title}
      </h1>
      <img className="mars" src={imageUrl} alt="Mars" />
    </div>
  );
};

export default MarsRevolving;