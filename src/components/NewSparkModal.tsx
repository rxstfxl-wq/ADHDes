import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { ProjectContainer } from '../types/adhdes';

interface NewSparkModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: {
    title: string;
    domain: ProjectContainer['domain'];
    subdomain: string;
    summary: string;
  }) => void;
}

export function NewSparkModal({ open, onClose, onCreate }: NewSparkModalProps) {
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState<ProjectContainer['domain']>('Design');
  const [subdomain, setSubdomain] = useState('');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give your spark a working title—even a messy one counts.');
      return;
    }
    setError('');
    onCreate({ title, domain, subdomain, summary });
    setTitle('');
    setSubdomain('');
    setSummary('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-spark-title"
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-t-3xl sm:rounded-3xl p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="new-spark-title" className="font-display text-xl font-bold text-[var(--text-ink)]">
              Capture a New Project Spark
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[var(--text-muted)] mb-5">
          Starting new ideas is actively encouraged. Your other projects stay safely parked with full memory intact.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="spark-title" className="block text-xs font-semibold mb-1.5">
              Project Spark Title
            </label>
            <input
              id="spark-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Indigo Screenprint Scarf Series"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="spark-domain" className="block text-xs font-semibold mb-1.5">
                Primary Domain
              </label>
              <select
                id="spark-domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value as ProjectContainer['domain'])}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
              >
                <option value="Design">Design</option>
                <option value="Fine Art">Fine Art</option>
                <option value="Craft">Craft</option>
                <option value="Music (Early Access)">Music (Dedicated Space Soon)</option>
              </select>
            </div>
            <div>
              <label htmlFor="spark-subdomain" className="block text-xs font-semibold mb-1.5">
                Subdomain / Medium
              </label>
              <input
                id="spark-subdomain"
                type="text"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value)}
                placeholder="e.g. Textile & Surface Pattern"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="spark-summary" className="block text-xs font-semibold mb-1.5">
              Why did this spark hit? (Optional)
            </label>
            <textarea
              id="spark-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Jot down the mood, color, or feeling before it fades..."
              className="w-full p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm"
            />
          </div>

          {error ? (
            <p role="alert" className="text-xs font-medium text-red-700">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer"
            >
              Create Project Notebook
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
