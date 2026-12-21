import { useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api';
import { CloseIcon, GlobeIcon, EyeIcon } from './Icons';

const TOPICS = [
  '🎎 Anime & Cosplay',
  '🎨 Art',
  '💵 Business & Finance',
  '🧩 Collectibles & Other Hobbies',
  '🎓 Education & Career',
  '💄 Fashion & Beauty',
  '🍔 Food & Drinks',
  '🎮 Games',
  '💗 Health',
  '🏡 Home & Garden',
  '📜 Humanities & Law',
  '🌈 Identity & Relationships',
  '😂 Internet Culture',
  '🎬 Movies & TV',
  '🎵 Music',
  '🌿 Nature & Outdoors',
  '📰 News & Politics',
  '🌐 Places & Travel',
  '✨ Pop Culture',
  '✏️ Q&As & Stories',
  '📖 Reading & Writing',
  '🧪 Sciences',
  '👻 Spooky',
  '🏅 Sports',
  '💻 Technology',
  '🚗 Vehicles',
  '🧘 Wellness',
];

const TYPES = [
  { value: 'public', icon: <GlobeIcon />, label: 'Public', text: 'Anyone can view, post, and comment to this community' },
  { value: 'restricted', icon: <EyeIcon />, label: 'Restricted', text: 'Anyone can view, but only moderators can post' },
];

export default function CreateCommunityModal({ onClose }) {
  const [step, setStep] = useState(1);
  const [topics, setTopics] = useState([]);
  const [type, setType] = useState('public');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function toggleTopic(topic) {
    if (topics.includes(topic)) {
      setTopics(topics.filter((t) => t !== topic));
    } else if (topics.length < 3) {
      setTopics([...topics, topic]);
    }
  }

  async function create() {
    try {
      const community = await api('/communities', 'POST', { name, description, topics, type });
      onClose();
      navigate(`/r/${community.name}`);
    } catch (err) {
      setError(err.message);
    }
  }

  const nameValid = /^\w{3,21}$/.test(name);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><CloseIcon /></button>

        {step === 1 && (
          <>
            <h2>What will your community be about?</h2>
            <p className="modal-subtitle">Choose up to 3 topics to help Feddit users discover your community</p>
            <p className="topic-count">Topics {topics.length}/3</p>
            <div className="topics">
              {TOPICS.map((topic) => (
                <button
                  key={topic}
                  className={topics.includes(topic) ? 'topic selected' : 'topic'}
                  onClick={() => toggleTopic(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2>What kind of community is this?</h2>
            <p className="modal-subtitle">
              Decide who can contribute in your community.
              <b> Important:</b> Once set, you can't change your community type.
            </p>
            <div className="type-list">
              {TYPES.map((t) => (
                <label key={t.value} className={type === t.value ? 'type-option selected' : 'type-option'}>
                  {t.icon}
                  <div>
                    <div>{t.label}</div>
                    <small>{t.text}</small>
                  </div>
                  <input type="radio" name="type" checked={type === t.value} onChange={() => setType(t.value)} />
                </label>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2>Tell us about your community</h2>
            <p className="modal-subtitle">A name and description help people understand what your community is all about.</p>
            <div className="details">
              <div className="details-form">
                <div className="field">
                  <input
                    className="input"
                    placeholder="Community name *"
                    maxLength={21}
                    value={name}
                    onChange={(e) => setName(e.target.value.replace(/\s/g, ''))}
                  />
                  <small>{name.length}/21</small>
                </div>
                <div className="field">
                  <textarea
                    className="input"
                    placeholder="Description *"
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                  <small>{description.length}/500</small>
                </div>
                {error && <p className="error">{error}</p>}
              </div>

              <div className="preview-card">
                <div className="preview-banner"></div>
                <div className="preview-body">
                  <div className="preview-title">
                    <span className="community-icon preview-icon">r/</span>
                    <div>
                      <b>r/{name || 'communityname'}</b>
                      <small>1 member · 1 online</small>
                    </div>
                  </div>
                  <p>{description || 'Your community description'}</p>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="modal-footer">
          <div className="dots">
            {[1, 2, 3].map((n) => (
              <span key={n} className={n === step ? 'dot active' : 'dot'}></span>
            ))}
          </div>
          <button className="btn btn-gray" onClick={step === 1 ? onClose : () => setStep(step - 1)}>
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          {step < 3 ? (
            <button className="btn btn-dark" disabled={step === 1 && topics.length === 0} onClick={() => setStep(step + 1)}>
              Next
            </button>
          ) : (
            <button className="btn btn-dark" disabled={!nameValid || !description.trim()} onClick={create}>
              Create Community
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
