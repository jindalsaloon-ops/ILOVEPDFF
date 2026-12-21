import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { FolderOpen, UploadCloud } from 'lucide-react';
import { cx, formatBytes } from '../lib/format';

interface DropzoneProps {
  accept: string[];
  acceptLabel: string;
  maxFileSizeMb: number;
  multiple?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onFiles: (files: File[]) => void;
  title?: string;
  subtitle?: string;
}

export function Dropzone({
  accept,
  acceptLabel,
  maxFileSizeMb,
  multiple = false,
  disabled = false,
  compact = false,
  onFiles,
  title,
  subtitle,
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const depthRef = useRef(0);
  const [dragging, setDragging] = useState(false);

  const openPicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const emit = (list: FileList | null) => {
    if (!list || disabled) return;
    const files = Array.from(list);
    if (files.length) onFiles(files);
  };

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled) return;
    depthRef.current += 1;
    setDragging(true);
  };
  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depthRef.current = Math.max(0, depthRef.current - 1);
    if (depthRef.current === 0) setDragging(false);
  };
  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
  };
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depthRef.current = 0;
    setDragging(false);
    if (disabled) return;
    emit(event.dataTransfer?.files ?? null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  };

  return (
    <div
      className={cx('dropzone', compact && 'dropzone-compact', dragging && 'is-dragging', disabled && 'is-disabled')}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={compact ? `Add more files. ${acceptLabel}. Up to ${maxFileSizeMb} MB each.` : 'Upload files'}
      onClick={openPicker}
      onKeyDown={onKeyDown}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        accept={accept.join(',')}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          emit(event.target.files);
          event.target.value = '';
        }}
      />

      {compact ? (
        <>
          <span className="dropzone-compact-icon" aria-hidden="true">
            <FolderOpen size={18} />
          </span>
          <span className="dropzone-compact-text">
            <strong>{title || (multiple ? 'Add more files' : 'Choose a different file')}</strong>
            <span>
              Drag &amp; drop or click to browse · up to {formatBytes(maxFileSizeMb * 1024 * 1024, 0)} each
            </span>
          </span>
        </>
      ) : (
        <>
          <span className="dropzone-icon" aria-hidden="true">
            <UploadCloud size={30} strokeWidth={1.9} />
          </span>
          <span className="dropzone-title">{title || (multiple ? 'Drop your files here' : 'Drop your file here')}</span>
          <span className="dropzone-or">
            or <span className="dropzone-browse">browse your files</span>
          </span>
          <span className="dropzone-meta">
            {subtitle || `${acceptLabel} · up to ${formatBytes(maxFileSizeMb * 1024 * 1024, 0)} per file`}
          </span>
        </>
      )}
    </div>
  );
}
