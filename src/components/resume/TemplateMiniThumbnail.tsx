import React from 'react';
import { AccentColorHex, TemplateId } from '../../lib/resume/types';
import { getAccentPalette } from '../../lib/resume/sample-data';

interface TemplateMiniThumbnailProps {
  id: TemplateId;
  accentColor: AccentColorHex;
  compact?: boolean;
}

/**
 * Miniature architectural diagram of each template's genuine layout
 */
export const TemplateMiniThumbnail: React.FC<TemplateMiniThumbnailProps> = ({
  id,
  accentColor,
  compact = false,
}) => {
  const palette = getAccentPalette(accentColor);
  const heightClass = compact ? 'h-32' : 'h-44';

  if (id === 'modern') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden flex`}
      >
        <div
          className="w-[34%] h-full p-2.5 flex flex-col items-center gap-2"
          style={{ backgroundColor: palette.sidebarBg }}
        >
          <div className="w-7 h-7 rounded-full bg-white/25 border border-white/40" />
          <div className="w-12 h-1.5 rounded bg-white/80" />
          <div className="w-9 h-1 rounded bg-white/40" />
          <div className="w-full border-t border-white/15 my-0.5" />
          <div className="w-full space-y-1">
            <div className="w-8 h-1 rounded bg-white/50" />
            <div className="flex flex-wrap gap-1">
              <span className="w-5 h-2 rounded-xs bg-white/20" />
              <span className="w-6 h-2 rounded-xs bg-white/20" />
              <span className="w-5 h-2 rounded-xs bg-white/20" />
            </div>
          </div>
        </div>
        <div className="flex-1 p-3 space-y-2.5">
          <div className="space-y-1">
            <div
              className="w-14 h-1.5 rounded"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-full h-1 rounded bg-slate-200" />
            <div className="w-5/6 h-1 rounded bg-slate-200" />
          </div>
          <div className="space-y-1.5 pt-1">
            <div
              className="w-16 h-1.5 rounded"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-3/4 h-1.5 rounded bg-slate-700" />
            <div className="w-full h-1 rounded bg-slate-200" />
            <div className="w-11/12 h-1 rounded bg-slate-200" />
            <div className="w-2/3 h-1.5 rounded bg-slate-700 pt-1" />
            <div className="w-full h-1 rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (id === 'classic') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden p-3.5 flex flex-col gap-2`}
      >
        <div
          className="pb-2 border-b-2 flex flex-col items-center gap-1"
          style={{ borderColor: accentColor }}
        >
          <div className="w-20 h-2 rounded bg-slate-900" />
          <div
            className="w-14 h-1.5 rounded"
            style={{ backgroundColor: accentColor }}
          />
          <div className="w-28 h-1 rounded bg-slate-300" />
        </div>
        <div className="space-y-1">
          <div
            className="w-16 h-1.5 rounded"
            style={{ backgroundColor: accentColor }}
          />
          <div className="w-full h-1 rounded bg-slate-200" />
          <div className="w-4/5 h-1 rounded bg-slate-200" />
        </div>
        <div className="space-y-1 pt-0.5">
          <div
            className="w-20 h-1.5 rounded"
            style={{ backgroundColor: accentColor }}
          />
          <div className="flex justify-between">
            <div className="w-16 h-1.5 rounded bg-slate-800" />
            <div className="w-8 h-1 rounded bg-slate-400" />
          </div>
          <div className="w-full h-1 rounded bg-slate-200" />
          <div className="w-5/6 h-1 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (id === 'harvard') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden p-3.5 flex flex-col gap-2`}
      >
        <div
          className="pb-1.5 border-b-2 flex flex-col items-center gap-1"
          style={{ borderColor: accentColor }}
        >
          <div className="w-24 h-2 rounded bg-slate-950" />
          <div className="w-32 h-1 rounded bg-slate-400" />
        </div>
        <div className="space-y-1">
          <div className="w-full pb-0.5 border-b border-slate-300 flex items-center">
            <div
              className="w-16 h-1 rounded"
              style={{ backgroundColor: accentColor }}
            />
          </div>
          <div className="flex justify-between items-center pt-0.5">
            <div className="w-20 h-1.5 rounded bg-slate-900" />
            <div className="w-10 h-1 rounded bg-slate-500" />
          </div>
          <div className="flex justify-between items-center">
            <div className="w-16 h-1 rounded bg-slate-500" />
            <div className="w-12 h-1 rounded bg-slate-400" />
          </div>
          <div className="w-full h-1 rounded bg-slate-200" />
          <div className="w-11/12 h-1 rounded bg-slate-200" />
        </div>
        <div className="space-y-1 pt-0.5">
          <div className="w-full pb-0.5 border-b border-slate-300">
            <div
              className="w-14 h-1 rounded"
              style={{ backgroundColor: accentColor }}
            />
          </div>
          <div className="flex justify-between items-center">
            <div className="w-20 h-1.5 rounded bg-slate-900" />
            <div className="w-10 h-1 rounded bg-slate-400" />
          </div>
        </div>
      </div>
    );
  }

  if (id === 'minimal') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden p-3.5 flex flex-col gap-2.5`}
      >
        <div className="pb-2 border-b border-slate-200 space-y-1">
          <div className="w-20 h-2 rounded bg-slate-900" />
          <div
            className="w-14 h-1 rounded"
            style={{ backgroundColor: accentColor }}
          />
          <div className="w-28 h-1 rounded bg-slate-300" />
        </div>
        <div className="space-y-1">
          <div
            className="w-10 h-1 rounded"
            style={{ backgroundColor: accentColor }}
          />
          <div className="w-full h-1 rounded bg-slate-200" />
          <div className="w-11/12 h-1 rounded bg-slate-200" />
        </div>
        <div className="space-y-1">
          <div
            className="w-12 h-1 rounded"
            style={{ backgroundColor: accentColor }}
          />
          <div className="w-3/4 h-1.5 rounded bg-slate-800" />
          <div className="w-full h-1 rounded bg-slate-200" />
          <div className="w-5/6 h-1 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (id === 'tech') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden p-3 flex flex-col gap-2`}
      >
        <div className="pb-2 border-b-2 border-slate-900 flex justify-between items-start">
          <div className="space-y-1">
            <div
              className="w-8 h-1.5 rounded-xs"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-20 h-2 rounded bg-slate-950" />
            <div className="w-24 h-1 rounded bg-slate-400" />
          </div>
          <div className="w-10 h-3 rounded-xs bg-slate-100 border border-slate-300" />
        </div>
        <div className="p-1.5 rounded bg-slate-50 border border-slate-200 flex flex-wrap gap-1">
          <span
            className="w-7 h-2 rounded-xs border bg-white"
            style={{ borderColor: accentColor }}
          />
          <span className="w-9 h-2 rounded-xs border border-slate-300 bg-white" />
          <span className="w-6 h-2 rounded-xs border border-slate-300 bg-white" />
          <span className="w-8 h-2 rounded-xs border border-slate-300 bg-white" />
        </div>
        <div
          className="pl-2 border-l-2 space-y-1"
          style={{ borderColor: accentColor }}
        >
          <div className="flex justify-between">
            <div className="w-16 h-1.5 rounded bg-slate-900" />
            <div className="w-10 h-1 rounded bg-slate-400" />
          </div>
          <div className="w-full h-1 rounded bg-slate-200" />
          <div className="w-5/6 h-1 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (id === 'nordic') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden flex`}
      >
        <div className="flex-1 p-3 space-y-2.5">
          <div className="space-y-1 pb-1.5 border-b border-slate-200">
            <div
              className="w-10 h-1.5 rounded-xs"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-20 h-2 rounded bg-slate-900" />
          </div>
          <div className="pl-2.5 border-l-2 border-slate-200 space-y-1.5 relative">
            <div
              className="w-2 h-2 rounded-full absolute -left-[5px] top-0"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-16 h-1.5 rounded bg-slate-800" />
            <div className="w-full h-1 rounded bg-slate-200" />
            <div className="w-4/5 h-1 rounded bg-slate-200" />
          </div>
        </div>
        <div
          className="w-[34%] h-full p-2.5 border-l flex flex-col items-center gap-2"
          style={{
            backgroundColor: palette.lightBg,
            borderColor: palette.borderHex,
          }}
        >
          <div
            className="w-7 h-7 rounded-full bg-white border-2"
            style={{ borderColor: accentColor }}
          />
          <div className="w-full space-y-1">
            <div
              className="w-10 h-1 rounded"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-full h-1.5 rounded bg-white border border-slate-200" />
            <div className="w-4/5 h-1.5 rounded bg-white border border-slate-200" />
          </div>
          <div className="w-full space-y-1 pt-1">
            <div className="w-full h-1 rounded-full bg-white overflow-hidden">
              <div
                className="w-4/5 h-full"
                style={{ backgroundColor: accentColor }}
              />
            </div>
            <div className="w-full h-1 rounded-full bg-white overflow-hidden">
              <div
                className="w-3/5 h-full"
                style={{ backgroundColor: accentColor }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'creative') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col`}
      >
        <div
          className="px-3.5 py-2.5 flex items-center justify-between"
          style={{ backgroundColor: accentColor }}
        >
          <div className="space-y-1">
            <div className="w-10 h-1 rounded bg-white/60" />
            <div className="w-20 h-2 rounded bg-white" />
            <div className="w-24 h-1 rounded bg-white/75" />
          </div>
          <div className="w-7 h-7 rounded-lg bg-white/25 border border-white/50" />
        </div>
        <div className="flex-1 p-3 grid grid-cols-12 gap-2.5">
          <div className="col-span-8 space-y-1.5">
            <div className="w-12 h-1.5 rounded bg-slate-900" />
            <div className="p-1.5 rounded bg-slate-50 border border-slate-200 space-y-1">
              <div className="w-14 h-1.5 rounded bg-slate-700" />
              <div className="w-full h-1 rounded bg-slate-200" />
              <div className="w-4/5 h-1 rounded bg-slate-200" />
            </div>
          </div>
          <div className="col-span-4 space-y-1.5">
            <div
              className="p-1.5 rounded space-y-1"
              style={{ backgroundColor: palette.lightBg }}
            >
              <div
                className="w-8 h-1 rounded"
                style={{ backgroundColor: palette.textHex }}
              />
              <div className="w-full h-1.5 rounded bg-white" />
              <div className="w-4/5 h-1.5 rounded bg-white" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'swiss') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden p-3 flex flex-col`}
      >
        <div
          className="border-t-4 border-b border-slate-900 py-2 grid grid-cols-12 gap-2"
          style={{ borderTopColor: accentColor }}
        >
          <div className="col-span-8 space-y-1">
            <div
              className="w-8 h-1 rounded-xs"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-20 h-2.5 rounded-xs bg-slate-950" />
          </div>
          <div className="col-span-4 border-l border-slate-200 pl-2 space-y-1">
            <div className="w-full h-1 rounded bg-slate-300" />
            <div className="w-4/5 h-1 rounded bg-slate-300" />
          </div>
        </div>
        <div className="py-2 border-b border-slate-200 grid grid-cols-12 gap-2">
          <div className="col-span-3 space-y-0.5">
            <div
              className="w-3 h-1 rounded-xs"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-8 h-1 rounded bg-slate-800" />
          </div>
          <div className="col-span-9 space-y-1">
            <div className="w-full h-1 rounded bg-slate-200" />
            <div className="w-5/6 h-1 rounded bg-slate-200" />
          </div>
        </div>
        <div className="py-2 grid grid-cols-12 gap-2 flex-1">
          <div className="col-span-3 space-y-0.5">
            <div
              className="w-3 h-1 rounded-xs"
              style={{ backgroundColor: accentColor }}
            />
            <div className="w-10 h-1 rounded bg-slate-800" />
          </div>
          <div className="col-span-9 space-y-1">
            <div className="w-16 h-1.5 rounded bg-slate-900" />
            <div className="w-full h-1 rounded bg-slate-200" />
            <div className="w-4/5 h-1 rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (id === 'metro') {
    return (
      <div
        className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col`}
      >
        <div className="grid grid-cols-12">
          <div className="col-span-8 bg-slate-950 p-2.5 flex items-center gap-2">
            <div
              className="w-6 h-6 rounded bg-white/15 border"
              style={{ borderColor: accentColor }}
            />
            <div className="space-y-1">
              <div
                className="w-10 h-1 rounded-xs"
                style={{ backgroundColor: accentColor }}
              />
              <div className="w-16 h-2 rounded bg-white" />
            </div>
          </div>
          <div
            className="col-span-4 p-2 flex flex-col justify-center gap-1"
            style={{ backgroundColor: accentColor }}
          >
            <div className="w-full h-1 rounded bg-white/80" />
            <div className="w-3/4 h-1 rounded bg-white/60" />
          </div>
        </div>
        <div className="p-2.5 grid grid-cols-12 gap-2 flex-1">
          <div className="col-span-8 space-y-1.5">
            <div
              className="p-1.5 rounded border border-slate-200 border-l-4 space-y-1"
              style={{ borderLeftColor: accentColor }}
            >
              <div className="w-14 h-1.5 rounded bg-slate-900" />
              <div className="w-full h-1 rounded bg-slate-200" />
              <div className="w-4/5 h-1 rounded bg-slate-200" />
            </div>
          </div>
          <div className="col-span-4 space-y-1">
            <div className="w-8 h-1 rounded bg-slate-800" />
            <div className="flex flex-wrap gap-1">
              <span
                className="w-6 h-2 rounded-xs"
                style={{ backgroundColor: accentColor }}
              />
              <span
                className="w-5 h-2 rounded-xs"
                style={{ backgroundColor: accentColor }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Executive
  return (
    <div
      className={`w-full ${heightClass} bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col`}
    >
      <div
        className="px-3.5 py-2.5 flex items-center justify-between border-b-2"
        style={{ backgroundColor: palette.sidebarBg, borderColor: accentColor }}
      >
        <div className="space-y-1">
          <div className="w-20 h-2 rounded bg-white" />
          <div
            className="w-14 h-1 rounded"
            style={{ backgroundColor: palette.borderHex }}
          />
        </div>
        <div
          className="w-7 h-7 rounded-xs bg-white/15 border"
          style={{ borderColor: accentColor }}
        />
      </div>
      <div className="p-3 space-y-2 flex-1">
        <div className="flex items-center gap-1.5">
          <div
            className="w-14 h-1.5 rounded"
            style={{ backgroundColor: palette.textHex }}
          />
          <div
            className="flex-1 h-[1px]"
            style={{ backgroundColor: palette.borderHex }}
          />
        </div>
        <div className="w-full h-1 rounded bg-slate-200" />
        <div className="w-5/6 h-1 rounded bg-slate-200" />
        <div className="flex items-center gap-1.5 pt-1">
          <div
            className="w-16 h-1.5 rounded"
            style={{ backgroundColor: palette.textHex }}
          />
          <div
            className="flex-1 h-[1px]"
            style={{ backgroundColor: palette.borderHex }}
          />
        </div>
        <div className="w-3/4 h-1.5 rounded bg-slate-800" />
        <div className="w-full h-1 rounded bg-slate-200" />
      </div>
    </div>
  );
};
