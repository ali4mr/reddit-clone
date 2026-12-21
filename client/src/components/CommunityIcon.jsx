import { colorFor } from './Avatar';

export default function CommunityIcon({ name = '?', icon, size = 24 }) {
  const style = { width: size, height: size, fontSize: size * 0.4 };
  if (icon) return <img className="community-icon" src={icon} alt={`r/${name}`} style={style} />;

  return (
    <span className="community-icon" style={{ ...style, background: colorFor(name) }}>
      r/
    </span>
  );
}
