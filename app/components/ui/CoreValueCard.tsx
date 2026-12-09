'use client';

import ValueIcon from './ValueIcon';

interface CoreValueCardProps {
  index: number;
  title: string;
  description: string;
}

export default function CoreValueCard({ index, title, description }: CoreValueCardProps) {
  return (
    <div className="group bg-white border border-gray-200 border-t-2 border-t-transparent hover:border-t-nyati-orange p-6 transition-colors h-full">
      <div className="flex items-center justify-between mb-5">
        <span className="w-11 h-11 bg-nyati-navy text-white flex items-center justify-center group-hover:bg-nyati-orange transition-colors">
          <ValueIcon index={index} />
        </span>
        <span className="text-xs font-semibold tracking-[0.2em] text-gray-400">{String(index + 1).padStart(2, '0')}</span>
      </div>
      <h3 className="text-lg font-bold text-nyati-navy mb-2">{title}</h3>
      <p className="text-gray-600 text-sm leading-relaxed mb-0">{description}</p>
    </div>
  );
}
