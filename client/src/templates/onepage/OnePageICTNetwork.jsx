import React from 'react';
import { Mail, Phone, MapPin, Globe, Linkedin, ShieldCheck, Server } from 'lucide-react';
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
 * OnePageICTNetwork:
 * Clean, ATS-safe single-page A4 CV built for ICT Officers, Network Engineers,
 * Systems Administrators, and Cybersecurity Specialists.
 */
export const OnePageICTNetwork = ({ cvData }) => {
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
    primaryColor: '#0f766e',
    accentColor: '#0284c7',
  });
  const isVisible = (key) => getSectionVisibility(key, cvData);

  const groupedSkills = skills.reduce((acc, s) => {
    const cat = s.category?.trim() || 'Infrastructure & Systems';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(s.name);
    return acc;
  }, {});

  return (
    <div className="px-7 py-6 bg-white leading-snug min-h-full">
      {/* 1. Clean Top Header */}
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
              placeholder="ICT Systems & Network Engineer"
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
            <CompactSectionTitle title="ICT & Infrastructure Profile" color={tokens.primaryColor} />
            <EditableElement
              value={personalInfo.summary}
              multiline={true}
              onSave={editors.savePersonal('summary')}
              placeholder="Systems and network engineer experienced in enterprise routing/switching, Linux & Windows Server administration, cloud security, and SLA operations..."
              className="text-[11px] text-slate-700 leading-relaxed block"
              elementKey="summary-text"
              cvData={cvData}
            />
          </section>
        )}

        {isVisible('skills') && skills.length > 0 && (
          <section className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Server className="w-3.5 h-3.5 shrink-0" style={{ color: tokens.primaryColor }} />
              <h2
                className="text-[10.5px] font-extrabold uppercase tracking-wider"
                style={{ color: tokens.primaryColor }}
              >
                Core Infrastructure &amp; Network Stack
              </h2>
            </div>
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
            <CompactSectionTitle title="ICT & Systems Experience" color={tokens.primaryColor} />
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
            <CompactSectionTitle title="Key Infrastructure Deployments" color={tokens.primaryColor} />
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
              <CompactSectionTitle title="Vendor Certifications" color={tokens.primaryColor} />
              <div className="space-y-1.5 text-[10.5px]">
                {certifications.slice(0, 5).map((cert, idx) => (
                  <div key={cert.id || idx} className="flex items-start gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: tokens.primaryColor }} />
                    <div>
                      <p className="font-bold text-slate-900 leading-tight">{cert.name}</p>
                      {(cert.issuer || cert.date) && (
                        <p className="text-[9.5px] text-slate-500">
                          {[cert.issuer, cert.date].filter(Boolean).join(' • ')}
                        </p>
                      )}
                    </div>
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

export default OnePageICTNetwork;
