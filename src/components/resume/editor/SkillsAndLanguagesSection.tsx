import React, { useState } from 'react';
import { useResumeStore } from '../../../lib/resume/store';
import { PROFICIENCY_LEVELS, LanguageProficiency } from '../../../lib/resume/types';
import {
  JOB_CATEGORIES,
  JobCategory,
  detectJobCategory,
  getSuggestedSkills,
} from '../../../lib/resume/writing-assistant';
import { Plus, X, Wand2, Trash2, Globe2 } from 'lucide-react';

export const SkillsAndLanguagesSection: React.FC = () => {
  const skills = useResumeStore((s) => s.resume.skills);
  const languages = useResumeStore((s) => s.resume.languages);
  const jobTitle = useResumeStore((s) => s.resume.personal.jobTitle);
  const addSkill = useResumeStore((s) => s.addSkill);
  const addSkillsBatch = useResumeStore((s) => s.addSkillsBatch);
  const removeSkill = useResumeStore((s) => s.removeSkill);
  const addLanguage = useResumeStore((s) => s.addLanguage);
  const updateLanguage = useResumeStore((s) => s.updateLanguage);
  const deleteLanguage = useResumeStore((s) => s.deleteLanguage);
  const addToast = useResumeStore((s) => s.addToast);

  const [skillInput, setSkillInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JobCategory>(() =>
    detectJobCategory(jobTitle)
  );
  const [showSuggestionsPanel, setShowSuggestionsPanel] = useState(false);

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    const added = addSkill(trimmed);
    if (added) {
      setSkillInput('');
    } else {
      addToast({
        type: 'info',
        title: 'Duplicate Skill',
        description: `"${trimmed}" is already in your skills list.`,
      });
    }
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleSuggestSkillsButton = () => {
    const detected = detectJobCategory(jobTitle);
    setSelectedCategory(detected);
    setShowSuggestionsPanel(true);
    const { suggestions } = getSuggestedSkills(detected, skills);
    const toAdd = suggestions.slice(0, 4);
    if (toAdd.length > 0) {
      const count = addSkillsBatch(toAdd);
      addToast({
        type: 'success',
        title: `Added ${count} Suggested Skills`,
        description: `Recommended for ${detected}.`,
      });
    } else {
      addToast({
        type: 'info',
        title: 'Skill Suggestions Open',
        description: 'Select any category below to add more skills.',
      });
    }
  };

  const { suggestions: categorySuggestions } = getSuggestedSkills(
    selectedCategory,
    skills
  );

  return (
    <div className="space-y-5">
      {/* SKILLS EDITOR */}
      <section
        id="editor-skills"
        className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#243049] pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
                Skills
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {skills.length}
              </span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
              Include 5 or more core skills. Press Enter or click Add.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSuggestSkillsButton}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200/80 dark:hover:bg-[#243049] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#3B5BDB] dark:text-[#748FFC]" />
            <span>Suggest Skills</span>
          </button>
        </div>

        {/* Add Skill Input */}
        <div className="flex items-center gap-2">
          <input
            id="input-add-skill"
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleSkillKeyDown}
            placeholder="Enter a skill (e.g. Marketing Automation, SQL, Figma)..."
            aria-label="Enter a skill"
            className="flex-1 px-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Add
          </button>
        </div>

        {/* Active Skill Tags */}
        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#FAFAF7] dark:bg-[#18223A] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E5E7EB] dark:border-[#243049] transition-colors"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove skill ${skill}`}
                  className="text-slate-400 hover:text-[#E03131] dark:hover:text-[#FF6B6B] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] italic">
            No skills added yet. Enter a skill above or click &ldquo;Suggest Skills&rdquo;.
          </p>
        )}

        {/* Role-Based Skill Suggestions Drawer */}
        <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#243049] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="select-skill-category"
              className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
            >
              Browse Suggestions by Profession:
            </label>
            <select
              id="select-skill-category"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value as JobCategory);
                setShowSuggestionsPanel(true);
              }}
              className="px-2.5 py-1.5 text-xs font-medium bg-[#FAFAF7] dark:bg-[#0B1020] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#3B5BDB] dark:focus:border-[#748FFC] cursor-pointer"
            >
              {JOB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {(showSuggestionsPanel || categorySuggestions.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {categorySuggestions.map((suggested) => (
                <button
                  key={suggested}
                  type="button"
                  onClick={() => addSkill(suggested)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#121A2E] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] border border-dashed border-[#E5E7EB] dark:border-[#243049] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3 h-3 text-[#475569] dark:text-[#CBD5E1]" />
                  <span>{suggested}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* LANGUAGES EDITOR */}
      <section
        id="editor-languages"
        className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#243049] pb-3.5">
          <div>
            <h2 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
              Languages
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
              Add spoken and written languages with standard proficiency levels.
            </p>
          </div>

          <button
            type="button"
            onClick={() => addLanguage('', 'Fluent')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Language</span>
          </button>
        </div>

        {languages.length === 0 ? (
          <div className="py-6 text-center border border-dashed border-[#E5E7EB] dark:border-[#243049] rounded-xl space-y-2">
            <Globe2 className="w-5 h-5 text-slate-400 mx-auto" />
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">No languages listed yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049]">
            {languages.map((lang, idx) => (
              <div
                key={lang.id}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="relative flex-1">
                  <label htmlFor={`lang-name-${lang.id}`} className="sr-only">
                    Language Name {idx + 1}
                  </label>
                  <input
                    id={`lang-name-${lang.id}`}
                    type="text"
                    value={lang.name}
                    onChange={(e) =>
                      updateLanguage(lang.id, { name: e.target.value })
                    }
                    placeholder="e.g. English, Arabic, Urdu, French..."
                    className="w-full px-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors"
                  />
                </div>

                <div className="relative sm:w-44">
                  <label htmlFor={`lang-prof-${lang.id}`} className="sr-only">
                    Proficiency Level {idx + 1}
                  </label>
                  <select
                    id={`lang-prof-${lang.id}`}
                    value={lang.proficiency}
                    onChange={(e) =>
                      updateLanguage(lang.id, {
                        proficiency: e.target.value as LanguageProficiency,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 focus:border-[#3B5BDB] cursor-pointer transition-colors"
                  >
                    {PROFICIENCY_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => deleteLanguage(lang.id)}
                  aria-label={`Delete Language ${lang.name || idx + 1}`}
                  className="p-2 text-slate-400 hover:text-[#E03131] dark:hover:text-[#FF6B6B] hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer self-end sm:self-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
