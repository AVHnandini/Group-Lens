import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  FileText,
  Pause,
  Play,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SharedItem } from '../../types/domain';
import { formatTimestamp } from '../../utils/formatters';
import { CONTENT_TYPE_META, ContentTypeIcon } from '../common/ContentTypeIcon';

interface ContentPreviewModalProps {
  item: SharedItem | null;
  onClose: () => void;
  onSelectSender?: (groupId: string, memberId: string) => void;
}

export const ContentPreviewModal: React.FC<ContentPreviewModalProps> = ({
  item,
  onClose,
  onSelectSender,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(28);

  useEffect(() => {
    setImageFailed(false);
    setIsPlaying(false);
    setProgress(28);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 300);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  if (!item) return null;

  const meta = CONTENT_TYPE_META[item.type];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#123B75]/45 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#DCEBFF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#DCEBFF] bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52647B] mb-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#2675E8]">
                <ContentTypeIcon type={item.type} className="w-3.5 h-3.5" />
                {meta.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{item.groupName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{item.fileSizeLabel}</span>
            </div>
            <h2
              id="preview-modal-title"
              className="text-lg sm:text-xl font-bold text-[#172B4D] truncate"
            >
              {item.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCEBFF] text-[#52647B] hover:bg-[#F4F8FF] hover:text-[#172B4D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Attribution & Context Bar */}
        <div className="bg-[#F4F8FF] px-6 py-4 border-b border-[#DCEBFF]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2675E8] text-xs font-bold text-white">
                {item.memberInitials}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#172B4D]">
                  Shared by {item.memberName}
                </p>
                <p className="text-xs text-[#52647B] tabular-nums">
                  {formatTimestamp(item.timestamp)} · {item.filename}
                </p>
              </div>
            </div>
            {onSelectSender && (
              <button
                type="button"
                onClick={() => {
                  onSelectSender(item.groupId, item.memberId);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEBFF] bg-white px-3 py-1.5 text-xs font-semibold text-[#123B75] hover:border-[#2675E8] hover:text-[#2675E8] transition-colors whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5" />
                View all from {item.memberName.split(' ')[0]}
              </button>
            )}
          </div>
          <p className="text-sm text-[#172B4D] leading-relaxed bg-white rounded-xl border border-[#DCEBFF] px-4 py-3">
            “{item.messageContext}”
          </p>
        </div>

        {/* Body Preview */}
        <div className="p-6 space-y-5">
          {item.type === 'image' && (
            <div className="overflow-hidden rounded-xl border border-[#DCEBFF] bg-[#F4F8FF]">
              {item.thumbnailUrl && !imageFailed ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full max-h-[420px] object-cover"
                />
              ) : (
                <div className="flex h-64 flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-br from-[#F4F8FF] to-[#DCEBFF]">
                  <ContentTypeIcon
                    type="image"
                    className="w-10 h-10 text-[#2675E8]"
                  />
                  <p className="text-sm font-semibold text-[#172B4D]">
                    {item.filename}
                  </p>
                  <p className="text-xs text-[#52647B]">
                    Preview thumbnail unavailable
                  </p>
                </div>
              )}
            </div>
          )}

          {item.type === 'video' && (
            <div className="overflow-hidden rounded-xl border border-[#DCEBFF] bg-[#123B75]">
              <div className="relative aspect-video bg-[#123B75]">
                {item.thumbnailUrl && !imageFailed ? (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover opacity-85"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-white/80">
                    <ContentTypeIcon type="video" className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#123B75]/90 via-transparent to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((v) => !v)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#2675E8] text-white hover:bg-[#65B5FF] hover:text-[#123B75] transition-colors"
                      aria-label={isPlaying ? 'Pause video preview' : 'Play video preview'}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </button>
                    <div className="flex-1">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={progress}
                        onChange={(e) => setProgress(Number(e.target.value))}
                        aria-label="Video playback progress"
                        className="w-full accent-[#65B5FF] cursor-pointer"
                      />
                    </div>
                    <span className="text-xs font-semibold text-white tabular-nums">
                      {item.durationLabel ?? '05:00'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25 transition-colors"
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="px-4 py-2.5 bg-[#123B75] text-xs text-[#DCEBFF]">
                Simulated video preview player · Original MP4 attachment in WhatsApp export
              </div>
            </div>
          )}

          {(item.type === 'pdf' || item.type === 'document') && (
            <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#DCEBFF] pb-3">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-[#2675E8]" />
                  <span className="text-sm font-semibold text-[#172B4D]">
                    {item.filename}
                  </span>
                </div>
                <span className="text-xs font-medium text-[#52647B] tabular-nums">
                  {item.pageCount ? `${item.pageCount} pages` : item.fileSizeLabel}
                </span>
              </div>
              <p className="text-sm text-[#172B4D] leading-relaxed">
                {item.previewSummary}
              </p>
              {item.previewParagraphs && item.previewParagraphs.length > 0 && (
                <div className="space-y-2.5 rounded-xl bg-white border border-[#DCEBFF] p-4">
                  <p className="text-xs font-semibold text-[#52647B]">
                    Extracted Excerpt Preview
                  </p>
                  {item.previewParagraphs.map((para, index) => (
                    <p
                      key={index}
                      className="text-sm text-[#172B4D] leading-relaxed"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {item.type === 'link' && (
            <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#2675E8]">
                    {item.domain ?? 'External Resource'}
                  </p>
                  <p className="text-sm font-semibold text-[#172B4D] break-all">
                    {item.url ?? item.filename}
                  </p>
                </div>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2675E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B75] transition-colors whitespace-nowrap shrink-0"
                  >
                    Visit Link
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <p className="text-sm text-[#52647B] leading-relaxed">
                {item.previewSummary}
              </p>
            </div>
          )}

          {item.type !== 'pdf' && item.type !== 'document' && item.type !== 'link' && (
            <p className="text-sm text-[#52647B] leading-relaxed">
              {item.previewSummary}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
