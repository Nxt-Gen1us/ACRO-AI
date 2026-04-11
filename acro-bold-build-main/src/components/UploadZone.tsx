import { useCallback, useRef, useState } from "react";
import { Upload, FileText, X } from "lucide-react";

interface UploadedFile {
  id: string;
  name: string;
  size: string;
}

interface UploadZoneProps {
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const UploadZone = ({ files, onFilesChange }: UploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (fileList: FileList) => {
      const newFiles: UploadedFile[] = Array.from(fileList).map((f) => ({
        id: crypto.randomUUID(),
        name: f.name,
        size: formatSize(f.size),
      }));
      onFilesChange([...files, ...newFiles]);
    },
    [files, onFilesChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removeFile = (id: string) => {
    onFilesChange(files.filter((f) => f.id !== id));
  };

  return (
    <div className="flex flex-col gap-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          flex flex-col items-center justify-center gap-4
          min-h-[280px] border border-dashed cursor-pointer
          bg-surface-elevated transition-colors duration-150
          ${isDragging ? "border-primary" : "border-border hover:border-muted-foreground"}
        `}
      >
        <Upload className="w-8 h-8 text-muted-foreground" strokeWidth={1.5} />
        <div className="text-center">
          <p className="label-caps text-foreground tracking-widest">DROP RESUMES HERE</p>
          <p className="text-muted-foreground text-sm mt-1">PDF or DOCX</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="flex flex-col">
          {files.map((file, i) => (
            <div
              key={file.id}
              className={`flex items-center gap-3 py-3 ${i > 0 ? "border-t border-border" : ""}`}
            >
              <FileText className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
              <span className="text-sm text-foreground truncate flex-1">{file.name}</span>
              <span className="text-xs text-muted-foreground shrink-0">{file.size}</span>
              <button
                onClick={() => removeFile(file.id)}
                className="text-muted-foreground hover:text-foreground transition-colors p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <p className="label-caps text-muted-foreground mt-4">
            {files.length} {files.length === 1 ? "FILE" : "FILES"} UPLOADED
          </p>
        </div>
      )}
    </div>
  );
};

export default UploadZone;
