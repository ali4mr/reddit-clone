import { useEffect, useState } from 'react';

export function showToast(message) {
  window.dispatchEvent(new CustomEvent('toast', { detail: message }));
}

export default function Toast() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    let timer;
    function handleToast(e) {
      setMessage(e.detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(''), 3000);
    }
    window.addEventListener('toast', handleToast);
    return () => {
      window.removeEventListener('toast', handleToast);
      clearTimeout(timer);
    };
  }, []);

  if (!message) return null;
  return <div className="toast" role="status">{message}</div>;
}
