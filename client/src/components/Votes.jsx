import { useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api';
import { showToast } from './Toast';
import { UpIcon, DownIcon } from './Icons';

export default function Votes({ url, score: startScore, myVote: startVote, flat }) {
  const [score, setScore] = useState(startScore);
  const [myVote, setMyVote] = useState(startVote);
  const navigate = useNavigate();

  async function vote(value) {
    if (!localStorage.getItem('token')) return navigate('/login');

    const newValue = myVote === value ? 0 : value;
    try {
      const data = await api(url, 'POST', { value: newValue });
      setScore(data.score);
      setMyVote(data.myVote);
    } catch (err) {
      showToast(err.message);
    }
  }

  const classes = ['votes', flat && 'flat', myVote === 1 && 'up', myVote === -1 && 'down'];

  return (
    <div className={classes.filter(Boolean).join(' ')}>
      <button onClick={() => vote(1)} aria-label="Upvote"><UpIcon filled={myVote === 1} /></button>
      <span>{score}</span>
      <button onClick={() => vote(-1)} aria-label="Downvote"><DownIcon filled={myVote === -1} /></button>
    </div>
  );
}
