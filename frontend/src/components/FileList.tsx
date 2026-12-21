import { useState, type DragEvent } from 'react';
import { ChevronDown, ChevronUp, GripVertical, X } from 'lucide-react';
import { cx, extensionOf, formatBytes, truncateMiddle } from '../lib/format';

export interface SelectedFile {
  id: string;
  file: File;
}

interface FileListProps {
  files: SelectedFile[];
  onRemove: (id: string) => void;
  onReorder?: (from: number, to: number) => void;
  disabled?: boolean;
  sortable?: boolean;
}

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff']);
const SHEET_EXTS = new Set(['xls', 'xlsx', 'ods', 'csv']);
const SLIDE_EXTS = new Set(['ppt', 'pptx', 'odp']);
const DOC_EXTS = new Set(['doc', 'docx', 'odt', 'rtf', 'txt', 'md', 'markdown', 'html', 'htm']);

function badgeFor(filename: string): { label: string; tone: string } {
  const ext = extensionOf(filename);
  if (ext === 'pdf') return { label: 'PDF', tone: 'pdf' };
  if (IMAGE_EXTS.has(ext)) return { label: ext.toUpperCase().slice(0, 4), tone: 'img' };
  if (SHEET_EXTS.has(ext)) return { label: ext.toUpperCase(), tone: 'sheet' };
  if (SLIDE_EXTS.has(ext)) return { label: ext.toUpperCase(), tone: 'slide' };
  if (DOC_EXTS.has(ext)) return { label: ext.toUpperCase(), tone: 'doc' };
  if (ext === 'zip') return { label: 'ZIP', tone: 'zip' };
  return { label: (ext || 'FILE').toUpperCase().slice(0, 4), tone: 'file' };
}

export function FileTypeBadge({ filename }: { filename: string }) {
  const badge = badgeFor(filename);
  return (
    <span className={cx('file-badge', `file-badge-${badge.tone}`)} aria-hidden="true">
      {badge.label}
    </span>
  );
}

export function FileList({ files, onRemove, onReorder, disabled = false, sortable = false }: FileListProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const canSort = Boolean(sortable && onReorder && files.length > 1 && !disabled);

  const move = (from: number, to: number) => {
    if (!onReorder || to < 0 || to >= files.length || from === to) return;
    onReorder(from, to);
  };

  const handleDragStart = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (!canSort) return;
    setDragIndex(index);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(index));
  };
  const handleDragOver = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (!canSort || dragIndex === null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (overIndex !== index) setOverIndex(index);
  };
  const handleDrop = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (!canSort || dragIndex === null) return;
    event.preventDefault();
    move(dragIndex, index);
    setDragIndex(null);
    setOverIndex(null);
  };
  const handleDragEnd = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <ol className={cx('file-list', canSort && 'is-sortable')}>
      {files.map((item, index) => {
        const active = dragIndex === index;
        const over = overIndex === index && dragIndex !== index;
        return (
          <li
            key={item.id}
            className={cx('file-row', active && 'is-dragging', over && 'is-over')}
            draggable={canSort}
            onDragStart={(event) => handleDragStart(event, index)}
            onDragOver={(event) => handleDragOver(event, index)}
            onDrop={(event) => handleDrop(event, index)}
            onDragEnd={handleDragEnd}
          >
            {canSort ? (
              <span className="file-grip" aria-hidden="true" title="Drag to reorder">
                <GripVertical size={18} />
              </span>
            ) : null}

            {files.length > 1 ? <span className="file-index">{String(index + 1).padStart(2, '0')}</span> : null}

            <FileTypeBadge filename={item.file.name} />

            <div className="file-meta">
              <span className="file-name" title={item.file.name}>
                {truncateMiddle(item.file.name, 52)}
              </span>
              <span className="file-size">{formatBytes(item.file.size)}</span>
            </div>

            {canSort ? (
              <div className="file-move">
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  aria-label={`Move ${item.file.name} up`}
                  disabled={index === 0 || disabled}
                  onClick={() => move(index, index - 1)}
                >
                  <ChevronUp size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  aria-label={`Move ${item.file.name} down`}
                  disabled={index === files.length - 1 || disabled}
                  onClick={() => move(index, index + 1)}
                >
                  <ChevronDown size={16} aria-hidden="true" />
                </button>
              </div>
            ) : null}

            <button
              type="button"
              className="icon-btn file-remove"
              aria-label={`Remove ${item.file.name}`}
              disabled={disabled}
              onClick={() => onRemove(item.id)}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ol>
  );
}
