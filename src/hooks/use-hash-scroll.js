import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Scrolls to the section named in the URL, e.g. /#how-it-works.
export default function useHashScroll() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);
}