import { create } from 'zustand';
import {
  ResumeData,
  PersonalInfo,
  CustomLinkItem,
  PhotoSettings,
  ExperienceItem,
  EducationItem,
  LanguageItem,
  ProjectItem,
  CertificationItem,
  TemplateId,
  AccentColorHex,
  TEMPLATE_DEFINITIONS,
  DEFAULT_SECTION_ORDER,
} from './types';
import {
  SAMPLE_RESUME_DATA,
  createBlankResume,
  READY_TO_USE_STARTER_RESUMES,
} from './sample-data';
import { loadResumeFromStorage, saveResumeToStorage } from './storage';
import {
  generateProfessionalSummary,
  improveAllBullets,
  improveAchievementBullet,
} from './writing-assistant';
import {
  applyMergeResume,
  applyReplaceResume,
  ImportMode,
  MergeOptions,
} from './import/resume-merger';
import { isEndBeforeStart } from './import/date-normalizer';
import { normalizeHexColor } from './color-utils';
import type { AutosaveStatus } from './autosave';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface ResumeStoreState {
  resume: ResumeData;
  hydrated: boolean;
  storageWarning: string | null;
  saveStatus: AutosaveStatus;
  lastSavedAt: number | null;
  editSequence: number;
  toasts: ToastMessage[];
  recentlyImportedHighlight: boolean;

  // Lifecycle & Global actions
  hydrate: () => void;
  setAutosaveMeta: (
    status: AutosaveStatus,
    savedAt?: number,
    warning?: string | null
  ) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  loadSampleResume: () => void;
  loadStarterPreset: (presetId: string) => void;
  resetToBlankResume: () => void;
  importResumeData: (
    imported: ResumeData,
    mode: ImportMode,
    options?: MergeOptions
  ) => void;
  setTemplate: (template: TemplateId) => void;
  setAccentColor: (color: AccentColorHex) => void;

  // Personal, Custom Links & Photo
  updatePersonal: (fields: Partial<PersonalInfo>) => void;
  addCustomLink: (label?: string, url?: string) => void;
  updateCustomLink: (id: string, fields: Partial<CustomLinkItem>) => void;
  removeCustomLink: (id: string) => void;
  updatePhotoSettings: (settings: Partial<PhotoSettings>) => void;
  removePhoto: () => void;

  // Summary
  setSummary: (summary: string) => void;
  writeSummaryForMe: () => void;

  // Section Order
  reorderSections: (fromIndex: number, toIndex: number) => void;

  // Experience
  addExperience: () => void;
  updateExperience: (id: string, fields: Partial<ExperienceItem>) => void;
  deleteExperience: (id: string) => void;
  reorderExperience: (fromIndex: number, toIndex: number) => void;
  addExperienceBullet: (expId: string) => void;
  updateExperienceBullet: (expId: string, index: number, value: string) => void;
  removeExperienceBullet: (expId: string, index: number) => void;
  improveExperienceBullets: (expId: string) => void;
  improveSingleExperienceBullet: (expId: string, index: number) => void;
  improveAllExperienceBullets: () => void;

  // Education
  addEducation: () => void;
  updateEducation: (id: string, fields: Partial<EducationItem>) => void;
  deleteEducation: (id: string) => void;
  reorderEducation: (fromIndex: number, toIndex: number) => void;

  // Skills
  addSkill: (skill: string) => boolean;
  addSkillsBatch: (skills: string[]) => number;
  removeSkill: (skill: string) => void;

  // Languages
  addLanguage: (name?: string, proficiency?: LanguageItem['proficiency']) => void;
  updateLanguage: (id: string, fields: Partial<LanguageItem>) => void;
  deleteLanguage: (id: string) => void;

  // Projects
  addProject: () => void;
  updateProject: (id: string, fields: Partial<ProjectItem>) => void;
  deleteProject: (id: string) => void;
  reorderProjects: (fromIndex: number, toIndex: number) => void;

  // Certifications
  addCertification: () => void;
  updateCertification: (id: string, fields: Partial<CertificationItem>) => void;
  deleteCertification: (id: string) => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const useResumeStore = create<ResumeStoreState>((set, get) => {
  const persistAndSet = (updater: (prev: ResumeData) => ResumeData) => {
    const next = updater(get().resume);
    const saveResult = saveResumeToStorage(next);
    set((state) => ({
      resume: next,
      editSequence: state.editSequence + 1,
      saveStatus: saveResult.ok ? 'saved' : 'error',
      lastSavedAt: saveResult.ok ? Date.now() : state.lastSavedAt,
      storageWarning: saveResult.ok ? null : saveResult.error || null,
    }));
  };

  const queueAutosaveSet = (updater: (prev: ResumeData) => ResumeData) => {
    const next = updater(get().resume);
    set((state) => ({
      resume: next,
      editSequence: state.editSequence + 1,
      saveStatus: 'saving',
    }));
  };

  return {
    resume: structuredClone(SAMPLE_RESUME_DATA),
    hydrated: false,
    storageWarning: null,
    saveStatus: 'saved',
    lastSavedAt: null,
    editSequence: 0,
    toasts: [],
    recentlyImportedHighlight: false,

    hydrate: () => {
      if (get().hydrated) return;
      const loaded = loadResumeFromStorage();
      set({
        resume: loaded,
        hydrated: true,
        saveStatus: 'saved',
        lastSavedAt: Date.now(),
      });
    },

    setAutosaveMeta: (status, savedAt, warning) => {
      set((state) => ({
        saveStatus: status,
        lastSavedAt: savedAt !== undefined ? savedAt : state.lastSavedAt,
        storageWarning: warning !== undefined ? warning : state.storageWarning,
      }));
    },

    addToast: (toast) => {
      const id = makeId('toast');
      set((state) => ({
        toasts: [...state.toasts, { ...toast, id }],
      }));
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, 4200);
    },

    dismissToast: (id) => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    },

    loadSampleResume: () => {
      const currentTemplate = get().resume.selectedTemplate;
      const currentAccent = get().resume.accentColor;
      const sample = structuredClone(SAMPLE_RESUME_DATA);
      sample.selectedTemplate = currentTemplate;
      sample.accentColor = currentAccent;
      const saveResult = saveResumeToStorage(sample);
      set((state) => ({
        resume: sample,
        editSequence: state.editSequence + 1,
        saveStatus: saveResult.ok ? 'saved' : 'error',
        lastSavedAt: saveResult.ok ? Date.now() : state.lastSavedAt,
        storageWarning: saveResult.ok ? null : saveResult.error || null,
      }));
      get().addToast({
        type: 'success',
        title: 'Sample Resume Loaded',
        description: "Restored Ayesha Khan's sample profile.",
      });
    },

    loadStarterPreset: (presetId) => {
      const preset = READY_TO_USE_STARTER_RESUMES.find((p) => p.id === presetId);
      if (!preset) return;
      const currentPhoto = get().resume.personal.photo;
      const nextResume = structuredClone(preset.data);
      if (currentPhoto && !nextResume.personal.photo) {
        nextResume.personal.photo = currentPhoto;
      }
      const saveResult = saveResumeToStorage(nextResume);
      set((state) => ({
        resume: nextResume,
        editSequence: state.editSequence + 1,
        saveStatus: saveResult.ok ? 'saved' : 'error',
        lastSavedAt: saveResult.ok ? Date.now() : state.lastSavedAt,
        storageWarning: saveResult.ok ? null : saveResult.error || null,
      }));
      get().addToast({
        type: 'success',
        title: `Loaded ${preset.roleTitle}`,
        description: `Applied ready-to-use resume content with the ${preset.recommendedTemplateName} template.`,
      });
    },

    resetToBlankResume: () => {
      const { selectedTemplate, accentColor } = get().resume;
      const blank = createBlankResume(selectedTemplate, accentColor);
      const saveResult = saveResumeToStorage(blank);
      set((state) => ({
        resume: blank,
        editSequence: state.editSequence + 1,
        saveStatus: saveResult.ok ? 'saved' : 'error',
        lastSavedAt: saveResult.ok ? Date.now() : state.lastSavedAt,
        storageWarning: saveResult.ok ? null : saveResult.error || null,
      }));
      get().addToast({
        type: 'info',
        title: 'Started New Resume',
        description: 'All fields have been cleared for a fresh start.',
      });
    },

    importResumeData: (imported, mode, options) => {
      const current = get().resume;
      const nextResume =
        mode === 'merge'
          ? applyMergeResume(current, imported, options)
          : applyReplaceResume(current, imported);

      const saveResult = saveResumeToStorage(nextResume);
      set((state) => ({
        resume: nextResume,
        editSequence: state.editSequence + 1,
        saveStatus: saveResult.ok ? 'saved' : 'error',
        lastSavedAt: saveResult.ok ? Date.now() : state.lastSavedAt,
        storageWarning: saveResult.ok ? null : saveResult.error || null,
        recentlyImportedHighlight: true,
      }));

      setTimeout(() => {
        set({ recentlyImportedHighlight: false });
      }, 2800);

      get().addToast({
        type: 'success',
        title: 'Resume Imported Successfully',
        description:
          'Resume imported successfully. Review your information and choose a template.',
      });
    },

    setTemplate: (template) => {
      const meta = TEMPLATE_DEFINITIONS.find((t) => t.id === template);
      persistAndSet((prev) => ({
        ...prev,
        selectedTemplate: template,
        photoSettings: {
          ...prev.photoSettings,
          shape: meta ? meta.recommendedShape : prev.photoSettings.shape,
        },
      }));
    },

    setAccentColor: (color) => {
      persistAndSet((prev) => ({
        ...prev,
        accentColor: normalizeHexColor(color, prev.accentColor),
      }));
    },

    updatePersonal: (fields) => {
      queueAutosaveSet((prev) => ({
        ...prev,
        personal: {
          ...prev.personal,
          ...fields,
        },
      }));
    },

    addCustomLink: (label = 'GitHub', url = '') => {
      const newLink: CustomLinkItem = {
        id: makeId('link'),
        label,
        url,
      };
      persistAndSet((prev) => ({
        ...prev,
        personal: {
          ...prev.personal,
          customLinks: [...(prev.personal.customLinks || []), newLink],
        },
      }));
    },

    updateCustomLink: (id, fields) => {
      persistAndSet((prev) => ({
        ...prev,
        personal: {
          ...prev.personal,
          customLinks: (prev.personal.customLinks || []).map((link) =>
            link.id === id ? { ...link, ...fields } : link
          ),
        },
      }));
    },

    removeCustomLink: (id) => {
      persistAndSet((prev) => ({
        ...prev,
        personal: {
          ...prev.personal,
          customLinks: (prev.personal.customLinks || []).filter(
            (link) => link.id !== id
          ),
        },
      }));
    },

    reorderSections: (fromIndex, toIndex) => {
      persistAndSet((prev) => {
        const currentOrder = prev.sectionOrder?.length
          ? [...prev.sectionOrder]
          : [...DEFAULT_SECTION_ORDER];
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= currentOrder.length ||
          toIndex >= currentOrder.length ||
          fromIndex === toIndex
        ) {
          return prev;
        }
        const [moved] = currentOrder.splice(fromIndex, 1);
        currentOrder.splice(toIndex, 0, moved);
        return {
          ...prev,
          sectionOrder: currentOrder,
        };
      });
    },

    updatePhotoSettings: (settings) => {
      persistAndSet((prev) => ({
        ...prev,
        photoSettings: {
          ...prev.photoSettings,
          ...settings,
        },
      }));
    },

    removePhoto: () => {
      persistAndSet((prev) => ({
        ...prev,
        personal: {
          ...prev.personal,
          photo: '',
        },
        photoSettings: {
          ...prev.photoSettings,
          zoom: 1,
          offsetX: 0,
          offsetY: 0,
        },
      }));
      get().addToast({
        type: 'info',
        title: 'Photo Removed',
        description: 'Profile photo has been removed from your resume.',
      });
    },

    setSummary: (summary) => {
      queueAutosaveSet((prev) => ({
        ...prev,
        summary,
      }));
    },

    writeSummaryForMe: () => {
      const current = get().resume;
      const generated = generateProfessionalSummary(current);
      persistAndSet((prev) => ({
        ...prev,
        summary: generated,
      }));
      get().addToast({
        type: 'success',
        title: 'Professional Summary Generated',
        description: 'Tailored to your job title, skills, and experience.',
      });
    },

    addExperience: () => {
      const newEntry: ExperienceItem = {
        id: makeId('exp'),
        jobTitle: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        achievements: [''],
      };
      persistAndSet((prev) => ({
        ...prev,
        experience: [...prev.experience, newEntry],
      }));
    },

    updateExperience: (id, fields) => {
      queueAutosaveSet((prev) => ({
        ...prev,
        experience: prev.experience.map((item) => {
          if (item.id !== id) return item;
          const updated: ExperienceItem = { ...item, ...fields };
          if (updated.isCurrent) {
            updated.endDate = '';
          } else if (
            updated.startDate &&
            updated.endDate &&
            isEndBeforeStart(updated.startDate, updated.endDate)
          ) {
            // Prevent end dates earlier than start dates
            updated.endDate = updated.startDate;
          }
          return updated;
        }),
      }));
    },

    deleteExperience: (id) => {
      persistAndSet((prev) => ({
        ...prev,
        experience: prev.experience.filter((item) => item.id !== id),
      }));
    },

    reorderExperience: (fromIndex, toIndex) => {
      persistAndSet((prev) => {
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= prev.experience.length ||
          toIndex >= prev.experience.length ||
          fromIndex === toIndex
        ) {
          return prev;
        }
        const next = [...prev.experience];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return {
          ...prev,
          experience: next,
        };
      });
    },

    addExperienceBullet: (expId) => {
      persistAndSet((prev) => ({
        ...prev,
        experience: prev.experience.map((item) =>
          item.id === expId
            ? { ...item, achievements: [...item.achievements, ''] }
            : item
        ),
      }));
    },

    updateExperienceBullet: (expId, index, value) => {
      queueAutosaveSet((prev) => ({
        ...prev,
        experience: prev.experience.map((item) => {
          if (item.id !== expId) return item;
          const nextBullets = [...item.achievements];
          nextBullets[index] = value;
          return { ...item, achievements: nextBullets };
        }),
      }));
    },

    removeExperienceBullet: (expId, index) => {
      persistAndSet((prev) => ({
        ...prev,
        experience: prev.experience.map((item) => {
          if (item.id !== expId) return item;
          const filtered = item.achievements.filter((_, i) => i !== index);
          return {
            ...item,
            achievements: filtered.length > 0 ? filtered : [''],
          };
        }),
      }));
    },

    improveExperienceBullets: (expId) => {
      persistAndSet((prev) => ({
        ...prev,
        experience: prev.experience.map((item) => {
          if (item.id !== expId) return item;
          return {
            ...item,
            achievements: improveAllBullets(item.achievements),
          };
        }),
      }));
      get().addToast({
        type: 'success',
        title: 'Bullets Strengthened',
        description: 'Updated achievement bullets with strong action verbs.',
      });
    },

    improveSingleExperienceBullet: (expId, index) => {
      persistAndSet((prev) => ({
        ...prev,
        experience: prev.experience.map((item) => {
          if (item.id !== expId) return item;
          const nextBullets = [...item.achievements];
          if (nextBullets[index]?.trim()) {
            nextBullets[index] = improveAchievementBullet(nextBullets[index]);
          }
          return { ...item, achievements: nextBullets };
        }),
      }));
    },

    improveAllExperienceBullets: () => {
      persistAndSet((prev) => ({
        ...prev,
        experience: prev.experience.map((item) => ({
          ...item,
          achievements: improveAllBullets(item.achievements),
        })),
      }));
      get().addToast({
        type: 'success',
        title: 'Action Verbs Upgraded',
        description: 'All experience bullets now lead with strong ATS action verbs.',
      });
    },

    addEducation: () => {
      const newEdu: EducationItem = {
        id: makeId('edu'),
        degree: '',
        institution: '',
        location: '',
        startDate: '',
        endDate: '',
        description: '',
      };
      persistAndSet((prev) => ({
        ...prev,
        education: [...prev.education, newEdu],
      }));
    },

    updateEducation: (id, fields) => {
      queueAutosaveSet((prev) => ({
        ...prev,
        education: prev.education.map((item) => {
          if (item.id !== id) return item;
          const updated = { ...item, ...fields };
          if (
            updated.startDate &&
            updated.endDate &&
            isEndBeforeStart(updated.startDate, updated.endDate)
          ) {
            updated.endDate = updated.startDate;
          }
          return updated;
        }),
      }));
    },

    deleteEducation: (id) => {
      persistAndSet((prev) => ({
        ...prev,
        education: prev.education.filter((item) => item.id !== id),
      }));
    },

    reorderEducation: (fromIndex, toIndex) => {
      persistAndSet((prev) => {
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= prev.education.length ||
          toIndex >= prev.education.length ||
          fromIndex === toIndex
        ) {
          return prev;
        }
        const next = [...prev.education];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return {
          ...prev,
          education: next,
        };
      });
    },

    addSkill: (rawSkill) => {
      const trimmed = rawSkill.trim();
      if (!trimmed) return false;
      const existing = get().resume.skills;
      const isDuplicate = existing.some(
        (s) => s.toLowerCase() === trimmed.toLowerCase()
      );
      if (isDuplicate) return false;

      persistAndSet((prev) => ({
        ...prev,
        skills: [...prev.skills, trimmed],
      }));
      return true;
    },

    addSkillsBatch: (newSkills) => {
      const current = get().resume.skills;
      const existingSet = new Set(current.map((s) => s.toLowerCase()));
      const toAdd: string[] = [];

      for (const raw of newSkills) {
        const trimmed = raw.trim();
        if (trimmed && !existingSet.has(trimmed.toLowerCase())) {
          existingSet.add(trimmed.toLowerCase());
          toAdd.push(trimmed);
        }
      }

      if (toAdd.length > 0) {
        persistAndSet((prev) => ({
          ...prev,
          skills: [...prev.skills, ...toAdd],
        }));
      }
      return toAdd.length;
    },

    removeSkill: (skillToRemove) => {
      persistAndSet((prev) => ({
        ...prev,
        skills: prev.skills.filter((s) => s !== skillToRemove),
      }));
    },

    addLanguage: (name = '', proficiency = 'Fluent') => {
      const newLang: LanguageItem = {
        id: makeId('lang'),
        name: name.trim(),
        proficiency,
      };
      persistAndSet((prev) => ({
        ...prev,
        languages: [...prev.languages, newLang],
      }));
    },

    updateLanguage: (id, fields) => {
      persistAndSet((prev) => ({
        ...prev,
        languages: prev.languages.map((lang) =>
          lang.id === id ? { ...lang, ...fields } : lang
        ),
      }));
    },

    deleteLanguage: (id) => {
      persistAndSet((prev) => ({
        ...prev,
        languages: prev.languages.filter((lang) => lang.id !== id),
      }));
    },

    addProject: () => {
      const newProj: ProjectItem = {
        id: makeId('proj'),
        title: '',
        description: '',
        technologies: '',
        url: '',
      };
      persistAndSet((prev) => ({
        ...prev,
        projects: [...prev.projects, newProj],
      }));
    },

    updateProject: (id, fields) => {
      persistAndSet((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === id ? { ...p, ...fields } : p
        ),
      }));
    },

    deleteProject: (id) => {
      persistAndSet((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
      }));
    },

    reorderProjects: (fromIndex, toIndex) => {
      persistAndSet((prev) => {
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= prev.projects.length ||
          toIndex >= prev.projects.length ||
          fromIndex === toIndex
        ) {
          return prev;
        }
        const next = [...prev.projects];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return {
          ...prev,
          projects: next,
        };
      });
    },

    addCertification: () => {
      const newCert: CertificationItem = {
        id: makeId('cert'),
        name: '',
        issuer: '',
        issueDate: '',
      };
      persistAndSet((prev) => ({
        ...prev,
        certifications: [...prev.certifications, newCert],
      }));
    },

    updateCertification: (id, fields) => {
      persistAndSet((prev) => ({
        ...prev,
        certifications: prev.certifications.map((c) =>
          c.id === id ? { ...c, ...fields } : c
        ),
      }));
    },

    deleteCertification: (id) => {
      persistAndSet((prev) => ({
        ...prev,
        certifications: prev.certifications.filter((c) => c.id !== id),
      }));
    },
  };
});
