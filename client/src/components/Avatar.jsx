const COLORS = ['#ff4500', '#0079d3', '#46d160', '#ffb000', '#7193ff', '#ff66ac'];

export function colorFor(name) {
  return COLORS[name.charCodeAt(0) % COLORS.length];
}

export default function Avatar({ name = '?', src, size = 32 }) {
  const style = { width: size, height: size, fontSize: size * 0.45 };
  if (src) return <img className="avatar" src={src} alt={name} style={style} />;

  return (
    <span className="avatar" style={{ ...style, background: colorFor(name) }}>
      {name[0].toUpperCase()}
    </span>
  );
}
