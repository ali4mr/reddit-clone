import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { api } from '../api';
import CommunityIcon from './CommunityIcon';
import { HomeIcon, AllIcon, PlusIcon, ChevronIcon } from './Icons';

export default function Sidebar({ user, open, onClose, onCreateCommunity }) {
  const [joined, setJoined] = useState([]);
  const [showCommunities, setShowCommunities] = useState(true);
  const location = useLocation();
  const current = location.pathname + location.search;

  useEffect(() => {
    if (!user) return setJoined([]);
    api('/communities/joined').then(setJoined).catch(() => setJoined([]));
  }, [user, location.pathname]);

  useEffect(() => {
    onClose();
  }, [location.pathname, location.search]);

  function linkClass(path) {
    return current === path ? 'side-link active' : 'side-link';
  }

  function startCommunity() {
    onClose();
    onCreateCommunity();
  }

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose}></div>}
      <nav className={open ? 'sidebar open' : 'sidebar'} aria-label="Main">
        <Link to="/" className={linkClass('/')}><HomeIcon /> Home</Link>
        <Link to="/?all=true" className={linkClass('/?all=true')}><AllIcon /> All</Link>
        {user && (
          <button className="side-link" onClick={startCommunity}><PlusIcon /> Start a community</button>
        )}

        {user ? (
          <>
            <hr />
            <button
              className="side-title"
              onClick={() => setShowCommunities(!showCommunities)}
              aria-expanded={showCommunities}
            >
              COMMUNITIES
              <span className={showCommunities ? 'chevron' : 'chevron closed'}><ChevronIcon /></span>
            </button>
            {showCommunities && joined.map((c) => (
              <Link key={c.name} to={`/r/${c.name}`} className={linkClass(`/r/${c.name}`)}>
                <CommunityIcon name={c.name} icon={c.icon} size={32} />
                <span className="side-text">r/{c.name}</span>
              </Link>
            ))}
            {showCommunities && joined.length === 0 && (
              <p className="side-empty">You haven't joined any communities yet</p>
            )}
          </>
        ) : (
          <>
            <hr />
            <div className="side-cta">
              <p>Log in to join communities, vote on posts and join the conversation.</p>
              <Link to="/login" className="btn btn-orange wide">Log In</Link>
            </div>
          </>
        )}

      </nav>
    </>
  );
}
