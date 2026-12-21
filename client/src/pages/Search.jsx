import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api } from '../api';
import CommunityIcon from '../components/CommunityIcon';
import Avatar from '../components/Avatar';

export default function Search() {
  const [params] = useSearchParams();
  const [results, setResults] = useState({ communities: [], users: [] });
  const q = params.get('q') || '';

  useEffect(() => {
    api(`/search?q=${encodeURIComponent(q)}`).then(setResults);
  }, [q]);

  return (
    <div className="page">
      <div className="content">
        <h1 className="page-title">Search results for “{q}”</h1>

        <h4 className="section-title">COMMUNITIES</h4>
        {results.communities.map((c) => (
          <Link key={c.name} to={`/r/${c.name}`} className="box-row">
            <CommunityIcon name={c.name} icon={c.icon} size={32} />
            <div>
              <b>r/{c.name}</b>
              <small>{c.memberCount} members • {c.description}</small>
            </div>
          </Link>
        ))}
        {results.communities.length === 0 && <p className="muted">No communities found</p>}

        <h4 className="section-title">PEOPLE</h4>
        {results.users.map((u) => (
          <Link key={u.username} to={`/u/${u.username}`} className="box-row">
            <Avatar name={u.username} src={u.avatar} size={32} />
            <div>
              <b>u/{u.username}</b>
              <small>{u.displayName}</small>
            </div>
          </Link>
        ))}
        {results.users.length === 0 && <p className="muted">No people found</p>}
      </div>
    </div>
  );
}
