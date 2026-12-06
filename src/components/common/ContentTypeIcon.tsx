import React from 'react';
import {
  FileSpreadsheet,
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
} from 'lucide-react';
import { ContentType } from '../../types/domain';

export const CONTENT_TYPE_META: Record<
  ContentType,
  {
    label: string;
    shortLabel: string;
    colorClass: string;
    bgClass: string;
  }
> = {
  pdf: {
    label: 'PDF Document',
    shortLabel: 'PDF',
    colorClass: 'text-[#123B75]',
    bgClass: 'bg-[#DCEBFF]',
  },
  image: {
    label: 'Image',
    shortLabel: 'Image',
    colorClass: 'text-[#2675E8]',
    bgClass: 'bg-[#F4F8FF]',
  },
  video: {
    label: 'Video',
    shortLabel: 'Video',
    colorClass: 'text-[#123B75]',
    bgClass: 'bg-[#DCEBFF]',
  },
  document: {
    label: 'Document / Sheet',
    shortLabel: 'Doc',
    colorClass: 'text-[#2675E8]',
    bgClass: 'bg-[#F4F8FF]',
  },
  link: {
    label: 'Shared Link',
    shortLabel: 'Link',
    colorClass: 'text-[#123B75]',
    bgClass: 'bg-[#DCEBFF]',
  },
};

export const ContentTypeIcon: React.FC<{
  type: ContentType;
  className?: string;
}> = ({ type, className = 'w-4 h-4' }) => {
  switch (type) {
    case 'pdf':
      return <FileText className={className} aria-hidden="true" />;
    case 'image':
      return <ImageIcon className={className} aria-hidden="true" />;
    case 'video':
      return <Film className={className} aria-hidden="true" />;
    case 'document':
      return <FileSpreadsheet className={className} aria-hidden="true" />;
    case 'link':
      return <Link2 className={className} aria-hidden="true" />;
  }
};
