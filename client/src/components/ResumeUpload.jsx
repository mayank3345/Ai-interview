import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { ArrowUpRight, FileText, FileUp, Plus, X } from 'lucide-react';

export default function ResumeUpload({ file, onFileChange }) {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles[0]) onFileChange(acceptedFiles[0]);
  }, [onFileChange]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    noClick: true,
    onDropRejected: () => onFileChange(null),
  });

  const stateClass = [
    isDragActive && 'dragging',
    file && 'has-file',
  ].filter(Boolean).join(' ');

  return (
    <div {...getRootProps()} className={`dropzone ${stateClass}`}>
      <input {...getInputProps()} />
      {file ? (
        <SelectedFile file={file} onRemove={() => onFileChange(null)} />
      ) : (
        <EmptyUploadState isDragActive={isDragActive} onChooseFile={open} />
      )}
    </div>
  );
}

function SelectedFile({ file, onRemove }) {
  return (
    <>
      <div className="file-icon"><FileText size={22} /></div>
      <div className="file-details">
        <strong>{file.name}</strong>
        <span>{(file.size / 1024 / 1024).toFixed(2)} MB · PDF document</span>
      </div>
      <button
        type="button"
        className="icon-button remove-file"
        onClick={(event) => { event.stopPropagation(); onRemove(); }}
        aria-label="Remove file"
      >
        <X size={16} />
      </button>
    </>
  );
}

function EmptyUploadState({ isDragActive, onChooseFile }) {
  return (
    <>
      <div className="upload-illustration">
        <FileUp size={22} /><span className="upload-plus"><Plus size={12} /></span>
      </div>
      <strong>{isDragActive ? 'Drop it right here' : 'Drop your resume here'}</strong>
      <span className="drop-hint">PDF format · up to 5 MB</span>
      <button type="button" className="button button-outline choose-button" onClick={onChooseFile}>
        Choose a file <ArrowUpRight size={14} />
      </button>
    </>
  );
}
