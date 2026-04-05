import { useCallback, useState } from 'react'
import { Upload, X, ImageIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

interface UploadZoneProps {
  onFileSelected: (file: File) => void
  previewUrl?: string
  onClear?: () => void
  disabled?: boolean
}

export function UploadZone({ onFileSelected, previewUrl, onClear, disabled }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      if (disabled) return
      const file = e.dataTransfer.files[0]
      if (file && file.type.startsWith('image/')) {
        onFileSelected(file)
      }
    },
    [onFileSelected, disabled]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) onFileSelected(file)
    },
    [onFileSelected]
  )

  if (previewUrl) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
        <img
          src={previewUrl}
          alt="Design preview"
          className="max-h-64 w-full object-contain"
        />
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-slate-900/70 text-white transition hover:bg-slate-900"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <label
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 transition-colors',
        dragging
          ? 'border-violet-400 bg-violet-50 dark:border-violet-500 dark:bg-violet-900/10'
          : 'border-slate-300 bg-slate-50 hover:border-violet-400 hover:bg-violet-50 dark:border-slate-600 dark:bg-slate-800/50 dark:hover:border-violet-500',
        disabled && 'pointer-events-none opacity-50'
      )}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-900/40">
        {dragging ? (
          <Upload className="size-6 text-violet-600 dark:text-violet-400" />
        ) : (
          <ImageIcon className="size-6 text-violet-600 dark:text-violet-400" />
        )}
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Drop your image here, or <span className="text-violet-600 dark:text-violet-400">browse</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">PNG, JPG, WebP, GIF up to 10MB</p>
      </div>
      <input
        type="file"
        className="sr-only"
        accept="image/*"
        onChange={handleChange}
        disabled={disabled}
      />
    </label>
  )
}
