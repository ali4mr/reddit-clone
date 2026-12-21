import { useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import { ChevronDownIcon, PlusIcon, TrashIcon } from './Icons';

export default function RulesBox({ name, rules = [], isModerator, onSave, flat }) {
  const [openIndex, setOpenIndex] = useState(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [error, setError] = useState('');

  if (rules.length === 0 && !isModerator) return null;

  async function addRule(e) {
    e.preventDefault();
    try {
      await onSave([...rules, { title, description }]);
      setTitle('');
      setDescription('');
      setAdding(false);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteRule() {
    await onSave(rules.filter((r, i) => i !== deleteIndex));
    setDeleteIndex(null);
    setOpenIndex(null);
  }

  return (
    <div className={flat ? 'rules-section' : 'box'}>
      <h4>R/{name.toUpperCase()} RULES</h4>

      {rules.length === 0 && <p className="muted">No rules yet. Add some to guide your community.</p>}

      <ol className="rules">
        {rules.map((rule, i) => (
          <li key={i}>
            <button className="rule-head" onClick={() => setOpenIndex(openIndex === i ? null : i)} aria-expanded={openIndex === i}>
              <span className="rule-number">{i + 1}</span>
              <span className="rule-title">{rule.title}</span>
              <span className={openIndex === i ? 'chevron open' : 'chevron'}><ChevronDownIcon /></span>
            </button>
            {openIndex === i && (
              <div className="rule-body">
                {rule.description && <p>{rule.description}</p>}
                {isModerator && (
                  <button className="text-button danger" onClick={() => setDeleteIndex(i)}><TrashIcon /> Delete rule</button>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>

      {isModerator && !adding && rules.length < 15 && (
        <button className="btn btn-gray btn-sm wide" onClick={() => setAdding(true)}><PlusIcon /> Add rule</button>
      )}

      {adding && (
        <form className="rule-form" onSubmit={addRule}>
          <input className="input" placeholder="Rule *" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
          <textarea className="input" placeholder="Description" maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
          {error && <p className="error">{error}</p>}
          <div className="form-buttons">
            <button type="button" className="btn btn-gray btn-sm" onClick={() => setAdding(false)}>Cancel</button>
            <button className="btn btn-blue btn-sm" disabled={!title.trim()}>Add</button>
          </div>
        </form>
      )}

      {deleteIndex !== null && (
        <ConfirmDialog
          title="Delete rule?"
          message={`"${rules[deleteIndex].title}" will be removed from r/${name}.`}
          onConfirm={deleteRule}
          onCancel={() => setDeleteIndex(null)}
        />
      )}
      {flat && <hr />}
    </div>
  );
}
