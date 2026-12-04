import React, { useState } from 'react';
import { useResumeStore } from '../../../lib/resume/store';
import { formatDateRange } from '../../../lib/resume/sample-data';
import { ResumeDateInput } from './ResumeDateInput';
import {
  Plus,
  Trash2,
  Wand2,
  Briefcase,
  GripVertical,
  ArrowUp,
  ArrowDown,
  ChevronDown,
} from 'lucide-react';

const STUDIO_INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors';

export const ExperienceSection: React.FC = () => {
  const experience = useResumeStore((s) => s.resume.experience);
  const addExperience = useResumeStore((s) => s.addExperience);
  const updateExperience = useResumeStore((s) => s.updateExperience);
  const deleteExperience = useResumeStore((s) => s.deleteExperience);
  const reorderExperience = useResumeStore((s) => s.reorderExperience);
  const addExperienceBullet = useResumeStore((s) => s.addExperienceBullet);
  const updateExperienceBullet = useResumeStore((s) => s.updateExperienceBullet);
  const removeExperienceBullet = useResumeStore((s) => s.removeExperienceBullet);
  const improveExperienceBullets = useResumeStore((s) => s.improveExperienceBullets);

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
      reorderExperience(sourceIndex, targetIndex);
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
      id="editor-experience"
      className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#243049] pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
              Work Experience
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {experience.length}
            </span>
          </div>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
            Drag roles to reorder or collapse entries while editing multi-role resumes.
          </p>
        </div>

        <button
          type="button"
          onClick={addExperience}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Experience</span>
        </button>
      </div>

      {experience.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-[#E5E7EB] dark:border-[#243049] rounded-xl space-y-2">
          <Briefcase className="w-6 h-6 text-slate-400 mx-auto" />
          <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">No work experience entries yet</p>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
            Add your current and past positions to showcase your career progression.
          </p>
          <button
            type="button"
            onClick={addExperience}
            className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200 dark:hover:bg-[#243049] rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add First Role</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049]">
          {experience.map((exp, idx) => {
            const formattedRange = formatDateRange(
              exp.startDate,
              exp.endDate,
              exp.isCurrent
            );
            const isDragging = draggedIndex === idx;
            const isDragOver = dragOverIndex === idx && draggedIndex !== idx;
            const isCollapsed = Boolean(collapsedIds[exp.id]);

            return (
              <div
                key={exp.id}
                data-testid={`experience-card-${idx}`}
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
                {/* Entry Header with Drag Handle, Collapse & Reorder Controls */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      data-testid={`experience-drag-handle-${idx}`}
                      title="Drag to reorder experience entry"
                      className="p-1 -ml-1 text-slate-400 hover:text-slate-700 cursor-grab active:cursor-grabbing rounded shrink-0"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCollapse(exp.id)}
                      aria-expanded={!isCollapsed}
                      className="flex items-center gap-1.5 min-w-0 text-left group cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-transform duration-150 shrink-0 ${
                          isCollapsed ? '-rotate-90' : ''
                        }`}
                      />
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {exp.jobTitle || `Position #${idx + 1}`}
                        {exp.company ? ` · ${exp.company}` : ''}
                      </span>
                      {formattedRange && (
                        <span className="hidden sm:inline text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                          · {formattedRange}
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {experience.length > 1 && (
                      <div className="flex items-center gap-0.5 mr-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          data-testid={`move-experience-up-${idx}`}
                          onClick={() => reorderExperience(idx, idx - 1)}
                          aria-label={`Move experience ${idx + 1} up`}
                          title="Move up"
                          className="p-1 text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] disabled:opacity-30 rounded transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === experience.length - 1}
                          data-testid={`move-experience-down-${idx}`}
                          onClick={() => reorderExperience(idx, idx + 1)}
                          aria-label={`Move experience ${idx + 1} down`}
                          title="Move down"
                          className="p-1 text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] disabled:opacity-30 rounded transition-colors cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteExperience(exp.id)}
                      aria-label={`Delete Experience ${exp.jobTitle || idx + 1}`}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#475569] dark:text-[#CBD5E1] hover:text-[#E03131] dark:hover:text-[#FF6B6B] hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Delete Experience</span>
                    </button>
                  </div>
                </div>

                {!isCollapsed && (
                  <>
                    {/* Role Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label
                          htmlFor={`exp-title-${exp.id}`}
                          className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                        >
                          Job Title
                        </label>
                        <input
                          id={`exp-title-${exp.id}`}
                          type="text"
                          value={exp.jobTitle}
                          onChange={(e) =>
                            updateExperience(exp.id, { jobTitle: e.target.value })
                          }
                          placeholder="e.g. Senior Digital Marketing Manager"
                          className={STUDIO_INPUT_CLASS}
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`exp-company-${exp.id}`}
                          className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                        >
                          Company
                        </label>
                        <input
                          id={`exp-company-${exp.id}`}
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            updateExperience(exp.id, { company: e.target.value })
                          }
                          placeholder="e.g. BrightWave Digital"
                          className={STUDIO_INPUT_CLASS}
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label
                          htmlFor={`exp-location-${exp.id}`}
                          className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                        >
                          Location
                        </label>
                        <input
                          id={`exp-location-${exp.id}`}
                          type="text"
                          value={exp.location}
                          onChange={(e) =>
                            updateExperience(exp.id, { location: e.target.value })
                          }
                          placeholder="e.g. Dubai, UAE"
                          className={STUDIO_INPUT_CLASS}
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`exp-start-${exp.id}`}
                          className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                        >
                          Start Month / Year
                        </label>
                        <ResumeDateInput
                          id={`exp-start-${exp.id}`}
                          value={exp.startDate}
                          onChange={(val) =>
                            updateExperience(exp.id, { startDate: val })
                          }
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`exp-end-${exp.id}`}
                          className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                        >
                          End Month / Year
                        </label>
                        <ResumeDateInput
                          id={`exp-end-${exp.id}`}
                          min={exp.startDate || undefined}
                          disabled={exp.isCurrent}
                          value={exp.isCurrent ? '' : exp.endDate}
                          onChange={(val) =>
                            updateExperience(exp.id, { endDate: val })
                          }
                        />
                      </div>
                    </div>

                    {/* Currently Working Checkbox */}
                    <div className="flex items-center justify-between pt-0.5">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#475569] dark:text-[#CBD5E1] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={exp.isCurrent}
                          onChange={(e) =>
                            updateExperience(exp.id, { isCurrent: e.target.checked })
                          }
                          className="w-4 h-4 rounded border-[#E5E7EB] dark:border-[#243049] text-[#3B5BDB] focus:ring-[#3B5BDB] cursor-pointer"
                        />
                        <span>Currently working here (displays &ldquo;Present&rdquo;)</span>
                      </label>
                    </div>

                    {/* Achievement Bullets */}
                    <div className="space-y-2.5 pt-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
                          Key Achievements &amp; Responsibilities
                        </span>

                        <button
                          type="button"
                          onClick={() => improveExperienceBullets(exp.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200/80 dark:hover:bg-[#243049] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Wand2 className="w-3.5 h-3.5 text-[#3B5BDB] dark:text-[#748FFC]" />
                          <span>Improve Bullets</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {exp.achievements.map((bullet, bIndex) => (
                          <div key={bIndex} className="flex items-start gap-2">
                            <span className="text-slate-300 dark:text-slate-600 font-bold text-sm mt-2 select-none">
                              •
                            </span>
                            <input
                              type="text"
                              aria-label={`Achievement bullet ${bIndex + 1} for ${exp.jobTitle || `role ${idx + 1}`}`}
                              value={bullet}
                              onChange={(e) =>
                                updateExperienceBullet(exp.id, bIndex, e.target.value)
                              }
                              placeholder="e.g. Led integrated marketing campaigns across search and social channels."
                              className="flex-1 px-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => removeExperienceBullet(exp.id, bIndex)}
                              aria-label={`Remove bullet ${bIndex + 1}`}
                              className="p-2 text-slate-400 hover:text-[#E03131] dark:hover:text-[#FF6B6B] hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => addExperienceBullet(exp.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#18223A] hover:bg-[#F3F4F0] dark:hover:bg-[#243049] border border-[#E5E7EB] dark:border-[#243049] rounded-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Bullet</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
