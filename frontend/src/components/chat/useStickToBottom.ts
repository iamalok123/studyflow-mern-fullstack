import { useCallback, useEffect, useRef, useState } from 'react';

const NEAR_BOTTOM_PX = 48;

/** Keeps a scroller at the bottom while its content grows, until the reader scrolls up. */
export const useStickToBottom = () => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const [isFollowing, setIsFollowing] = useState(true);

  const setFollowing = useCallback((next: boolean) => {
    following.current = next;
    setIsFollowing(next);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;
    let lastTop = scroller.scrollTop;

    const handleScroll = () => {
      const top = scroller.scrollTop;
      const distance = scroller.scrollHeight - scroller.clientHeight - top;
      // Any deliberate move up stops following, however small, or slow scrolling would keep snapping back.
      if (top < lastTop && distance > 2) setFollowing(false);
      else if (distance <= NEAR_BOTTOM_PX && top > lastTop) setFollowing(true);
      lastTop = top;
    };
    scroller.addEventListener('scroll', handleScroll, { passive: true });

    // Runs after layout and before paint, so following never forces a reflow or shows a jump.
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            if (following.current) scroller.scrollTop = scroller.scrollHeight;
          });
    observer?.observe(content);
    observer?.observe(scroller);

    return () => {
      scroller.removeEventListener('scroll', handleScroll);
      observer?.disconnect();
    };
  }, [setFollowing]);

  const jumpToBottom = useCallback(() => {
    setFollowing(true);
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [setFollowing]);

  return { scrollerRef, contentRef, isFollowing, jumpToBottom };
};
