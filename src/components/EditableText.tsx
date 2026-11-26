import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';

interface EditableTextProps {
  value: string;
  onSave: (next: string) => void;
  editMode: boolean;
  multiline?: boolean;
  className?: string;
  inputClassName?: string;
  as?: 'p' | 'h1' | 'h2' | 'h3' | 'span' | 'div';
}

export function EditableText({
  value,
  onSave,
  editMode,
  multiline = false,
  className = '',
  inputClassName = '',
  as: Tag = 'p',
}: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const startEditing = () => {
    setDraft(value);
    setIsEditing(true);
  };

  if (isEditing) {
    return (
      <div className="relative z-30 w-full max-w-2xl mx-auto">
        {multiline ? (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={Math.min(12, Math.max(4, draft.split('\n').length + 1))}
            className={`w-full rounded-2xl border border-[#e0a899]/60 bg-[#250916]/90 px-4 py-3 text-sm leading-relaxed text-[#fff8f2] shadow-xl backdrop-blur-md focus:border-[#f8bbd0] focus:outline-none ${inputClassName}`}
            autoFocus
          />
        ) : (
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSave(draft.trim() || value);
                setIsEditing(false);
              }
            }}
            className={`w-full rounded-xl border border-[#e0a899]/60 bg-[#250916]/90 px-4 py-2 text-sm text-[#fff8f2] shadow-xl backdrop-blur-md focus:border-[#f8bbd0] focus:outline-none ${inputClassName}`}
            autoFocus
          />
        )}
        <div className="mt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setDraft(value);
              setIsEditing(false);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-white/80 hover:bg-white/20"
          >
            <X className="h-3.5 w-3.5" />
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft.trim() || value);
              setIsEditing(false);
            }}
            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#f48fb1] to-[#e0a899] px-3.5 py-1 text-xs font-semibold text-[#2d0a18] shadow-md hover:brightness-105"
          >
            <Check className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>
    );
  }

  if (!editMode) {
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <span className="group relative inline-flex max-w-full items-start gap-2">
      <Tag
        onClick={startEditing}
        title="Click to edit text"
        className={`${className} cursor-pointer rounded-lg border border-dashed border-[#f8bbd0]/40 px-2 py-0.5 transition hover:border-[#f8bbd0] hover:bg-white/5`}
      >
        {value}
      </Tag>
      <button
        type="button"
        onClick={startEditing}
        aria-label="Edit text"
        className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f48fb1]/25 text-[#f8bbd0] opacity-80 transition hover:bg-[#f48fb1] hover:text-[#2a0816]"
      >
        <Pencil className="h-3 w-3" />
      </button>
    </span>
  );
}
