import { resizeImage } from '../image';
import { showToast } from './Toast';
import { CameraIcon } from './Icons';

export default function ImageUpload({ children, onUpload, label, className = 'image-upload', badge = true, resize = resizeImage }) {
  async function handleChange(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      await onUpload(await resize(file));
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <label className={className} title={label}>
      {children}
      {badge && <span className="camera-badge"><CameraIcon /></span>}
      <input className="file-input" type="file" accept="image/*" onChange={handleChange} aria-label={label} />
    </label>
  );
}
