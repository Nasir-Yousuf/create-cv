import React from 'react';
import { Mail, Phone, MapPin, Globe, Github, Linkedin } from 'lucide-react';
import EditableElement from '../../features/cv-editor/components/EditableElement';
import {
  useOnePageEditors,
  CompactSectionTitle,
  OnePageExperienceList,
  OnePageEducationList,
  OnePageProjectsGrid,
  resolveDesignTokens,
  getSectionVisibility,
  CVCustomSections,
  CVDeclaration,
  CVPersonalDetailsTable,
} from './onePageShared';

/**
 * OnePageWebDev:
 * Clean, ATS-safe single-page A4 CV for Frontend, Backend, and Full-Stack Web Developers.
 * Emphasizes categorized tech stack, production engineering experience, and live projects.
 */
export const OnePageWebDev = ({ cvData }) => {
  const editors = useOnePageEditors();
  const {
    personalInfo = {},
    personalDetails = {},
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    declaration = {},
    customSections = [],
  } = cvData || {};

  const tokens = resolveDesignTokens(cvData, {
    primaryColor: '#2563eb',
    accentColor: '#4f46e5',
  });
  const isVisible = (key) => getSectionVisibility(key, cvData);

  const groupedSkills = skills.reduce((acc, s) => {
    const cat = s.category?.trim() || 'Technical Stack';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(s.name);
    return acc;
  }, {});

  return (
    <div className="px-7 py-6 bg-white leading-snug min-h-full">
      {/* 1. Clean Developer Header */}
      <header className="pb-3 mb-3 border-b-2" style={{ borderColor: tokens.primaryColor }}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <EditableElement
            value={personalInfo.fullName}
            onSave={editors.savePersonal('fullName')}
            placeholder="Your Full Name"
            className="text-2xl font-extrabold tracking-tight text-slate-900"
            elementKey="header-fullName"
            cvData={cvData}
          />
          {personalInfo.jobTitle && (
            <EditableElement
              value={personalInfo.jobTitle}
              onSave={editors.savePersonal('jobTitle')}
              placeholder="Full-Stack Web Developer"
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: tokens.primaryColor }}
              elementKey="header-jobTitle"
              cvData={cvData}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[10.5px] text-slate-700">
          {personalInfo.email && (
            <span className="inline-flex items-center gap-1">
              <Mail className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
              <span>{personalInfo.email}</span>
            </span>
          )}
          {personalInfo.phone && (
            <span className="inline-flex items-center gap-1">
              <Phone className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
              <span>{personalInfo.phone}</span>
            </span>
          )}
          {personalInfo.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
              <span>{personalInfo.location}</span>
            </span>
          )}
          {personalInfo.github && (
            <span className="inline-flex items-center gap-1">
              <Github className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
              <span>{personalInfo.github}</span>
            </span>
          )}
          {personalInfo.linkedin && (
            <span className="inline-flex items-center gap-1">
              <Linkedin className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
              <span>{personalInfo.linkedin}</span>
            </span>
          )}
          {personalInfo.website && (
            <span className="inline-flex items-center gap-1">
              <Globe className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
              <span>{personalInfo.website}</span>
            </span>
          )}
        </div>
      </header>

      <div className="space-y-3">
        {isVisible('summary') && personalInfo.summary && (
          <section>
            <CompactSectionTitle title="Developer Summary" color={tokens.primaryColor} />
            <EditableElement
              value={personalInfo.summary}
              multiline={true}
              onSave={editors.savePersonal('summary')}
              placeholder="Full-stack web developer building responsive, accessible, high-throughput web applications with modern JavaScript, APIs, and cloud databases..."
              className="text-[11px] text-slate-700 leading-relaxed block"
              elementKey="summary-text"
              cvData={cvData}
            />
          </section>
        )}

        {isVisible('skills') && skills.length > 0 && (
          <section className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2">
            <h2
              className="text-[10.5px] font-extrabold uppercase tracking-wider mb-1.5"
              style={{ color: tokens.primaryColor }}
            >
              Technical Skills
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[10.5px]">
              {Object.entries(groupedSkills).map(([cat, names]) => (
                <div key={cat}>
                  <span className="font-bold text-slate-900">{cat}: </span>
                  <span className="text-slate-700">{names.join(', ')}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('experience') && experience.length > 0 && (
          <section>
            <CompactSectionTitle title="Software & Web Experience" color={tokens.primaryColor} />
            <OnePageExperienceList
              experience={experience}
              tokens={tokens}
              editors={editors}
              cvData={cvData}
            />
          </section>
        )}

        {isVisible('projects') && projects.length > 0 && (
          <section>
            <CompactSectionTitle title="Selected Web Projects" color={tokens.primaryColor} />
            <OnePageProjectsGrid
              projects={projects}
              tokens={tokens}
              editors={editors}
              cvData={cvData}
            />
          </section>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {isVisible('education') && education.length > 0 && (
            <section>
              <CompactSectionTitle title="Education" color={tokens.primaryColor} />
              <OnePageEducationList
                education={education}
                tokens={tokens}
                editors={editors}
                cvData={cvData}
              />
            </section>
          )}

          {isVisible('certifications') && certifications.length > 0 && (
            <section>
              <CompactSectionTitle title="Certifications" color={tokens.primaryColor} />
              <div className="space-y-1 text-[10.5px]">
                {certifications.slice(0, 4).map((cert, idx) => (
                  <div key={cert.id || idx}>
                    <p className="font-bold text-slate-900 leading-tight">{cert.name}</p>
                    {(cert.issuer || cert.date) && (
                      <p className="text-[9.5px] text-slate-500">
                        {[cert.issuer, cert.date].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {isVisible('languages') && languages.length > 0 && (
          <section>
            <CompactSectionTitle title="Languages" color={tokens.primaryColor} />
            <p className="text-[10.5px] text-slate-700">
              {languages.map((l) => `${l.name}${l.proficiency ? ` (${l.proficiency})` : ''}`).join('  •  ')}
            </p>
          </section>
        )}

        {isVisible('personalDetails') && (
          <CVPersonalDetailsTable personalDetails={personalDetails} tokens={tokens} compact={true} />
        )}

        {customSections.length > 0 && (
          <CVCustomSections sections={customSections} tokens={tokens} compact={true} />
        )}

        {declaration?.enabled && <CVDeclaration declaration={declaration} tokens={tokens} />}
      </div>
    </div>
  );
};

export default OnePageWebDev;
