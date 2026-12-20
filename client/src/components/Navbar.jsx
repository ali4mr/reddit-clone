import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../api';
import Avatar from './Avatar';
import CommunityIcon from './CommunityIcon';
import ImageUpload from './ImageUpload';
import { showToast } from './Toast';
import { SearchIcon, PlusIcon, PencilIcon, GroupIcon, LogoutIcon, CameraIcon, CloseIcon, MenuIcon } from './Icons';

export default function Navbar({ user, onLogout, onCreateCommunity, onUserUpdate, onToggleSidebar }) {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState({ communities: [], users: [] });
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const q = search.trim();
    if (!q) return setResults({ communities: [], users: [] });

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const data = await api(`/search?q=${encodeURIComponent(q)}`);
        if (!cancelled) {
          setResults({ communities: data.communities.slice(0, 5), users: data.users.slice(0, 5) });
          setActiveIndex(-1);
        }
      } catch {
        if (!cancelled) setResults({ communities: [], users: [] });
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const suggestions = [
    ...results.communities.map((c) => ({ key: `r/${c.name}`, path: `/r/${c.name}`, item: c, type: 'community' })),
    ...results.users.map((u) => ({ key: `u/${u.username}`, path: `/u/${u.username}`, item: u, type: 'user' })),
  ];

  function go(path) {
    setSearch('');
    setSearchOpen(false);
    navigate(path);
  }

  function handleSearch(e) {
    e.preventDefault();
    if (activeIndex >= 0) return go(suggestions[activeIndex].path);
    if (search.trim()) go(`/search?q=${encodeURIComponent(search.trim())}`);
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(Math.min(activeIndex + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(Math.max(activeIndex - 1, -1));
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
    }
  }

  async function changeAvatar(avatar) {
    const updated = await api('/users/me', 'PUT', { avatar });
    onUserUpdate(updated);
    setMenuOpen(false);
    showToast('Avatar updated');
  }

  function handleLogout() {
    onLogout();
    navigate('/');
  }

  const showSuggestions = searchOpen && search.trim() !== '';

  return (
    <header className="navbar">
      <button className="icon-button menu-toggle" onClick={onToggleSidebar} aria-label="Open navigation">
        <MenuIcon />
      </button>
      <Link to="/" className="logo" aria-label="Feddit home">
        <span className="logo-icon">r/</span>
        <span className="logo-text">feddit</span>
      </Link>

      {showSuggestions && <div className="menu-backdrop" onClick={() => setSearchOpen(false)}></div>}

      <form className={showSuggestions ? 'search open' : 'search'} onSubmit={handleSearch} role="search">
        <SearchIcon />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSearchOpen(true);
          }}
          onFocus={() => setSearchOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search Feddit"
          aria-label="Search"
          aria-expanded={showSuggestions}
        />
        {search && (
          <button type="button" className="clear-search" onClick={() => setSearch('')} aria-label="Clear search">
            <CloseIcon />
          </button>
        )}

        {showSuggestions && (
          <div className="suggestions" role="listbox">
            {results.communities.length > 0 && <p className="suggestions-title">Communities</p>}
            {suggestions.map((s, i) => (
              <div key={s.key}>
                {i === results.communities.length && <p className="suggestions-title">People</p>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === activeIndex}
                  className={i === activeIndex ? 'menu-item active' : 'menu-item'}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => go(s.path)}
                >
                  {s.type === 'community' ? (
                    <CommunityIcon name={s.item.name} icon={s.item.icon} size={32} />
                  ) : (
                    <Avatar name={s.item.username} src={s.item.avatar} size={32} />
                  )}
                  <div>
                    <div>{s.key}</div>
                    <small>{s.type === 'community' ? `Community • ${s.item.memberCount} members` : s.item.displayName || 'User'}</small>
                  </div>
                </button>
              </div>
            ))}
            {suggestions.length === 0 && <p className="side-empty">No communities or people found</p>}
            <hr />
            <button type="submit" className="menu-item">
              <SearchIcon /> Search for “{search.trim()}”
            </button>
          </div>
        )}
      </form>

      {user ? (
        <div className="nav-right">
          <Link to="/submit" className="btn btn-ghost create-button" aria-label="Create post">
            <PlusIcon /> <span>Create</span>
          </Link>
          <div className="user-menu">
            <button className="avatar-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open account menu">
              <Avatar name={user.username} src={user.avatar} />
              <span className="online-dot"></span>
            </button>
            {menuOpen && (
              <>
                <div className="menu-backdrop" onClick={() => setMenuOpen(false)}></div>
                <div className="dropdown">
                  <Link to={`/u/${user.username}`} className="menu-item" onClick={() => setMenuOpen(false)}>
                    <Avatar name={user.username} src={user.avatar} />
                    <div>
                      <div>View Profile</div>
                      <small>u/{user.username}</small>
                    </div>
                  </Link>
                  <ImageUpload label="Edit Avatar" className="menu-item" badge={false} onUpload={changeAvatar}>
                    <CameraIcon /> Edit Avatar
                  </ImageUpload>
                  <Link to="/submit" className="menu-item" onClick={() => setMenuOpen(false)}><PencilIcon /> Create Post</Link>
                  <button
                    className="menu-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onCreateCommunity();
                    }}
                  >
                    <GroupIcon /> Start a Community
                  </button>
                  <hr />
                  <button className="menu-item" onClick={handleLogout}><LogoutIcon /> Log Out</button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="nav-right">
          <Link to="/register" className="btn btn-gray signup-button">Sign Up</Link>
          <Link to="/login" className="btn btn-orange">Log In</Link>
        </div>
      )}
    </header>
  );
}
