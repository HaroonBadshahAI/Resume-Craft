import React, { useState } from 'react';
import { useResumeStore } from '../../../lib/resume/store';
import { formatDateRange } from '../../../lib/resume/sample-data';
import { ResumeDateInput } from './ResumeDateInput';
import {
  Plus,
  Trash2,
  GraduationCap,
  GripVertical,
  ArrowUp,
  ArrowDown,
  ChevronDown,
} from 'lucide-react';

const STUDIO_INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors';

export const EducationSection: React.FC = () => {
  const education = useResumeStore((s) => s.resume.education);
  const addEducation = useResumeStore((s) => s.addEducation);
  const updateEducation = useResumeStore((s) => s.updateEducation);
  const deleteEducation = useResumeStore((s) => s.deleteEducation);
  const reorderEducation = useResumeStore((s) => s.reorderEducation);

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.stopPropagation();
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    const sourceIndex =
      draggedIndex !== null
        ? draggedIndex
        : parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (!Number.isNaN(sourceIndex) && sourceIndex !== targetIndex) {
      reorderEducation(sourceIndex, targetIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <section
      id="editor-education"
      className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#243049] pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
              Education
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {education.length}
            </span>
          </div>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
            Academic degrees, universities, and graduation dates. Drag to reorder.
          </p>
        </div>

        <button
          type="button"
          onClick={addEducation}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Education</span>
        </button>
      </div>

      {education.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-[#E5E7EB] dark:border-[#243049] rounded-xl space-y-2">
          <GraduationCap className="w-6 h-6 text-slate-400 mx-auto" />
          <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">No education entries added</p>
          <button
            type="button"
            onClick={addEducation}
            className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200 dark:hover:bg-[#243049] rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Education</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049]">
          {education.map((edu, idx) => {
            const formattedRange = formatDateRange(edu.startDate, edu.endDate, false);
            const isDragging = draggedIndex === idx;
            const isDragOver = dragOverIndex === idx && draggedIndex !== idx;
            const isCollapsed = Boolean(collapsedIds[edu.id]);

            return (
              <div
                key={edu.id}
                data-testid={`education-card-${idx}`}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={handleDragEnd}
                className={`py-5 first:pt-1 last:pb-1 transition-all space-y-4 ${
                  isDragging
                    ? 'opacity-50 bg-slate-50 rounded-xl px-2'
                    : isDragOver
                      ? 'ring-2 ring-indigo-600/30 bg-indigo-50/20 rounded-xl px-2'
                      : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      data-testid={`education-drag-handle-${idx}`}
                      title="Drag to reorder education entry"
                      className="p-1 -ml-1 text-slate-400 hover:text-slate-700 cursor-grab active:cursor-grabbing rounded shrink-0"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCollapse(edu.id)}
                      aria-expanded={!isCollapsed}
                      className="flex items-center gap-1.5 min-w-0 text-left group cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-transform duration-150 shrink-0 ${
                          isCollapsed ? '-rotate-90' : ''
                        }`}
                      />
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {edu.degree || `Education #${idx + 1}`}
                        {edu.institution ? ` · ${edu.institution}` : ''}
                      </span>
                      {formattedRange && (
                        <span className="hidden sm:inline text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                          · {formattedRange}
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {education.length > 1 && (
                      <div className="flex items-center gap-0.5 mr-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          data-testid={`move-education-up-${idx}`}
                          onClick={() => reorderEducation(idx, idx - 1)}
                          aria-label={`Move education ${idx + 1} up`}
                          title="Move up"
                          className="p-1 text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] disabled:opacity-30 rounded transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === education.length - 1}
                          data-testid={`move-education-down-${idx}`}
                          onClick={() => reorderEducation(idx, idx + 1)}
                          aria-label={`Move education ${idx + 1} down`}
                          title="Move down"
                          className="p-1 text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] disabled:opacity-30 rounded transition-colors cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteEducation(edu.id)}
                      aria-label={`Delete Education ${edu.degree || idx + 1}`}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#475569] dark:text-[#CBD5E1] hover:text-[#E03131] dark:hover:text-[#FF6B6B] hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Delete Education</span>
                    </button>
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label
                        htmlFor={`edu-degree-${edu.id}`}
                        className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                      >
                        Degree / Qualification
                      </label>
                      <input
                        id={`edu-degree-${edu.id}`}
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          updateEducation(edu.id, { degree: e.target.value })
                        }
                        placeholder="e.g. Bachelor of Business Administration"
                        className={STUDIO_INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`edu-school-${edu.id}`}
                        className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                      >
                        School / University
                      </label>
                      <input
                        id={`edu-school-${edu.id}`}
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          updateEducation(edu.id, { institution: e.target.value })
                        }
                        placeholder="e.g. University of Dubai"
                        className={STUDIO_INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label
                        htmlFor={`edu-location-${edu.id}`}
                        className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                      >
                        Location
                      </label>
                      <input
                        id={`edu-location-${edu.id}`}
                        type="text"
                        value={edu.location}
                        onChange={(e) =>
                          updateEducation(edu.id, { location: e.target.value })
                        }
                        placeholder="e.g. Dubai, UAE"
                        className={STUDIO_INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`edu-start-${edu.id}`}
                        className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                      >
                        Start Month / Year
                      </label>
                      <ResumeDateInput
                        id={`edu-start-${edu.id}`}
                        value={edu.startDate}
                        onChange={(val) =>
                          updateEducation(edu.id, { startDate: val })
                        }
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`edu-end-${edu.id}`}
                        className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                      >
                        End Month / Year
                      </label>
                      <ResumeDateInput
                        id={`edu-end-${edu.id}`}
                        min={edu.startDate || undefined}
                        value={edu.endDate}
                        onChange={(val) =>
                          updateEducation(edu.id, { endDate: val })
                        }
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label
                        htmlFor={`edu-desc-${edu.id}`}
                        className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                      >
                        Description / Honors (Optional)
                      </label>
                      <textarea
                        id={`edu-desc-${edu.id}`}
                        rows={2}
                        value={edu.description}
                        onChange={(e) =>
                          updateEducation(edu.id, { description: e.target.value })
                        }
                        placeholder="e.g. Concentration in Marketing Strategy. Graduated with Honors."
                        className={STUDIO_INPUT_CLASS}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
