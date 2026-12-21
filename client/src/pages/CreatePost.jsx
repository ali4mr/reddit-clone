import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api } from '../api';
import CommunityIcon from '../components/CommunityIcon';
import RulesBox from '../components/RulesBox';
import ImageUpload from '../components/ImageUpload';
import { fitImage } from '../image';
import { CameraIcon, ChevronDownIcon, SearchIcon, TrashIcon } from '../components/Icons';

export default function CreatePost() {
  const [params] = useSearchParams();
  const [joined, setJoined] = useState([]);
  const [community, setCommunity] = useState(params.get('community') || '');
  const [info, setInfo] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api('/communities/joined').then(setJoined).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!community) return setInfo(null);
    api(`/communities/${community}`).then(setInfo).catch(() => setInfo(null));
  }, [community]);

  function pick(name) {
    setCommunity(name);
    setPickerOpen(false);
    setFilter('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setPosting(true);
    try {
      const post = await api('/posts', 'POST', { community, title, body, image });
      navigate(`/post/${post.id}`);
    } catch (err) {
      setError(err.message);
      setPosting(false);
    }
  }

  const selected = joined.find((c) => c.name === community);
  const matches = joined.filter((c) => c.name.includes(filter.toLowerCase()));

  return (
    <div className="page">
      <div className="content">
        <h1 className="page-title">Create post</h1>

        <div className="picker">
          <button type="button" className={selected ? 'picker-button chosen' : 'picker-button'} onClick={() => setPickerOpen(!pickerOpen)}>
            {selected ? (
              <>
                <CommunityIcon name={selected.name} icon={selected.icon} size={24} />
                r/{selected.name}
              </>
            ) : (
              <>
                <span className="picker-placeholder"></span>
                Select a community
              </>
            )}
            <ChevronDownIcon />
          </button>

          {pickerOpen && (
            <>
              <div className="menu-backdrop" onClick={() => setPickerOpen(false)}></div>
              <div className="picker-menu">
                <div className="picker-search">
                  <SearchIcon />
                  <input placeholder="Search communities" value={filter} onChange={(e) => setFilter(e.target.value)} autoFocus />
                </div>
                {matches.map((c) => (
                  <button key={c.name} className="menu-item" onClick={() => pick(c.name)}>
                    <CommunityIcon name={c.name} icon={c.icon} size={32} />
                    <div>
                      <div>r/{c.name}</div>
                      <small>{c.memberCount} members</small>
                    </div>
                  </button>
                ))}
                {matches.length === 0 && <p className="side-empty">No joined communities found</p>}
              </div>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <input
              className="input"
              placeholder="Title *"
              maxLength={300}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <small>{title.length}/300</small>
          </div>
          <div className="field">
            <textarea
              className="input post-textarea"
              placeholder="Body text (optional)"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          {image && <img className="post-image" src={image} alt="Preview" />}
          <div className="image-buttons">
            <ImageUpload label="Add image" className="btn btn-gray btn-sm" badge={false} resize={fitImage} onUpload={setImage}>
              <CameraIcon /> {image ? 'Change image' : 'Add image'}
            </ImageUpload>
            {image && (
              <button type="button" className="btn btn-gray btn-sm" onClick={() => setImage('')}><TrashIcon /> Remove image</button>
            )}
          </div>
          {error && <p className="error">{error}</p>}
          <div className="form-buttons">
            <button className="btn btn-blue" disabled={!community || !title.trim() || posting}>
              {posting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>

      <aside className="right">
        {info ? (
          <>
            <div className="box">
              <div className="about-title">
                <CommunityIcon name={info.name} icon={info.icon} size={40} />
                <Link to={`/r/${info.name}`}><b>r/{info.name}</b></Link>
              </div>
              <p>{info.description}</p>
              <p><b>{info.memberCount}</b> <span className="muted">members</span></p>
            </div>
            <RulesBox name={info.name} rules={info.rules} />
          </>
        ) : (
          <div className="box">
            <h4>POSTING TO FEDDIT</h4>
            <ol className="tips">
              <li>Remember the human</li>
              <li>Behave like you would in real life</li>
              <li>Look for the original source of content</li>
              <li>Search for duplicates before posting</li>
              <li>Read the community's rules</li>
            </ol>
          </div>
        )}
      </aside>
    </div>
  );
}
