import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

/**
 * Hosts a tracker. The tracker's own markup is injected into a div and its
 * logic is attached by `mount(root)`. Cleanup removes everything again, so the
 * tracker can be opened, left and reopened safely (also under React StrictMode).
 */
export default function TrackerHost({ title, scope, markup, mount }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    const previousTitle = document.title;
    document.title = title;
    root.innerHTML = markup;
    let cleanup;
    try {
      cleanup = mount(root);
    } catch (err) {
      console.error('Tracker failed to start', err);
    }
    return () => {
      if (typeof cleanup === 'function') cleanup();
      root.innerHTML = '';
      document.title = previousTitle;
    };
  }, [title, markup, mount]);

  return (
    <>
      <div className="sm-back">
        <div className="in">
          <Link to="/">← All trackers</Link>
        </div>
      </div>
      <div ref={ref} className={`sm-app ${scope}`} />
    </>
  );
}
