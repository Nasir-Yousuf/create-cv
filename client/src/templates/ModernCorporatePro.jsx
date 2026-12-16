import React from 'react';
import { useDispatch } from 'react-redux';
import { Mail, Phone, MapPin, Linkedin, Globe } from 'lucide-react';
import {
  updatePersonalInfo,
  updateExperience,
  updateEducation,
} from '../store/cvSlice';
import EditableElement from '../features/cv-editor/components/EditableElement';
import {
  CVPhoto,
  CVSection,
  CVPersonalDetailsTable,
  CVCustomSections,
  CVDeclaration,
  resolveDesignTokens,
  getSectionVisibility,
} from './shared/cvElements';

/**
 * ModernCorporatePro:
 * Multi-page printer-ready A4 CV for senior corporate, management, finance,
 * operations, and business professionals. Uses break-inside-avoid blocks
 * so roles and education entries never split mid-paragraph across pages.
 */
export const ModernCorporatePro = ({ cvData, onOpenPhotoModal }) => {
  let dispatch = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    dispatch = useDispatch();
  } catch {
    dispatch = null;
  }

  const {
    personalInfo = {},
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    references = [],
    customSections = [],
    personalDetails = {},
    declaration = {},
  } = cvData || {};

  const tokens = resolveDesignTokens(cvData, {
    primaryColor: '#1e3a8a',
    accentColor: '#3b82f6',
  });
  const isVisible = (key) => getSectionVisibility(key, cvData);

  const savePersonal = (field) => (val) => {
    dispatch?.(updatePersonalInfo({ [field]: val }));
  };

  const saveExp = (idx, field, val) => {
    const target = experience[idx];
    if (target) {
      dispatch?.(updateExperience({ id: target.id || idx, data: { [field]: val } }));
    }
  };

  const saveEdu = (idx, field, val) => {
    const target = education[idx];
    if (target) {
      dispatch?.(updateEducation({ id: target.id || idx, data: { [field]: val } }));
    }
  };

  return (
    <div className="px-9 py-8 bg-white text-slate-800 leading-relaxed">
      {/* Executive Corporate Header */}
      <header
        className="flex items-start justify-between gap-6 pb-5 mb-6 border-b-2"
        style={{ borderColor: tokens.primaryColor }}
      >
        <div className="flex-1 min-w-0">
          <EditableElement
            value={personalInfo.fullName}
            onSave={savePersonal('fullName')}
            placeholder="Full Name"
            className="text-3xl font-extrabold tracking-tight text-slate-900 block"
            elementKey="header-fullName"
            cvData={cvData}
          />
          {personalInfo.jobTitle && (
            <EditableElement
              value={personalInfo.jobTitle}
              onSave={savePersonal('jobTitle')}
              placeholder="Senior Corporate / Operations Leader"
              className="text-sm font-bold uppercase tracking-wider mt-1 block"
              style={{ color: tokens.primaryColor }}
              elementKey="header-jobTitle"
              cvData={cvData}
            />
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3 text-xs text-slate-600">
            {personalInfo.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: tokens.primaryColor }} />
                <span>{personalInfo.email}</span>
              </span>
            )}
            {personalInfo.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: tokens.primaryColor }} />
                <span>{personalInfo.phone}</span>
              </span>
            )}
            {personalInfo.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: tokens.primaryColor }} />
                <span>{personalInfo.location}</span>
              </span>
            )}
            {personalInfo.linkedin && (
              <span className="inline-flex items-center gap-1.5">
                <Linkedin className="w-3.5 h-3.5 shrink-0" style={{ color: tokens.primaryColor }} />
                <span>{personalInfo.linkedin}</span>
              </span>
            )}
            {personalInfo.website && (
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 shrink-0" style={{ color: tokens.primaryColor }} />
                <span>{personalInfo.website}</span>
              </span>
            )}
          </div>
        </div>

        {(personalInfo.photo || onOpenPhotoModal) && (
          <CVPhoto
            photo={personalInfo.photo}
            fullName={personalInfo.fullName}
            photoStyle={personalInfo.photoStyle || 'square'}
            photoConfig={personalInfo.photoConfig}
            showPhoto={cvData?.design?.showPhoto}
            borderColor={`${tokens.primaryColor}40`}
            onOpenPhotoModal={onOpenPhotoModal}
          />
        )}
      </header>

      <div className="space-y-5">
        {isVisible('summary') && personalInfo.summary && (
          <CVSection title="Executive Summary" tokens={tokens}>
            <EditableElement
              value={personalInfo.summary}
              multiline={true}
              onSave={savePersonal('summary')}
              placeholder="Results-driven corporate professional with proven leadership in strategy, operations, cross-functional teams, and P&L accountability..."
              className="text-xs text-slate-700 leading-relaxed block"
              elementKey="summary-text"
              cvData={cvData}
            />
          </CVSection>
        )}

        {isVisible('skills') && skills.length > 0 && (
          <CVSection title="Core Competencies" tokens={tokens}>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-xs text-slate-700">
              {skills.map((s, idx) => (
                <div key={s.id || idx} className="flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: tokens.primaryColor }}
                  />
                  <span className="font-medium text-slate-800">{s.name}</span>
                </div>
              ))}
            </div>
          </CVSection>
        )}

        {isVisible('experience') && experience.length > 0 && (
          <CVSection title="Professional Experience" tokens={tokens}>
            <div className="space-y-4">
              {experience.map((exp, idx) => (
                <div key={exp.id || idx} className="cv-experience-item break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <EditableElement
                        value={exp.jobTitle}
                        onSave={(val) => saveExp(idx, 'jobTitle', val)}
                        className="text-sm font-bold text-slate-900"
                        elementKey={`exp-title-${idx}`}
                        cvData={cvData}
                      />
                      <span className="text-xs font-semibold text-slate-600 block">
                        {[exp.company, exp.location].filter(Boolean).join(' • ')}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                      {exp.startDate}
                      {exp.current ? ' – Present' : exp.endDate ? ` – ${exp.endDate}` : ''}
                    </span>
                  </div>
                  {exp.description && (
                    <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{exp.description}</p>
                  )}
                  {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                    <ul className="list-disc list-outside ml-4 mt-1.5 space-y-1 text-xs text-slate-700">
                      {exp.highlights.filter(Boolean).map((h, hIdx) => (
                        <li key={hIdx}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </CVSection>
        )}

        {isVisible('education') && education.length > 0 && (
          <CVSection title="Education" tokens={tokens}>
            <div className="space-y-2.5">
              {education.map((edu, idx) => (
                <div
                  key={edu.id || idx}
                  className="cv-education-item break-inside-avoid flex flex-wrap items-baseline justify-between gap-2"
                >
                  <div>
                    <EditableElement
                      value={edu.degree}
                      onSave={(val) => saveEdu(idx, 'degree', val)}
                      className="text-xs font-bold text-slate-900"
                      elementKey={`edu-degree-${idx}`}
                      cvData={cvData}
                    />
                    <p className="text-xs text-slate-600">
                      {[edu.institution, edu.location, edu.grade ? `Result: ${edu.grade}` : '']
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </CVSection>
        )}

        {isVisible('projects') && projects.length > 0 && (
          <CVSection title="Key Initiatives & Projects" tokens={tokens}>
            <div className="space-y-2">
              {projects.map((proj, idx) => (
                <div key={proj.id || idx} className="cv-project-item break-inside-avoid">
                  <p className="text-xs font-bold text-slate-900">{proj.name}</p>
                  {proj.description && (
                    <p className="text-xs text-slate-700 mt-0.5">{proj.description}</p>
                  )}
                </div>
              ))}
            </div>
          </CVSection>
        )}

        {((isVisible('certifications') && certifications.length > 0) ||
          (isVisible('languages') && languages.length > 0)) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {isVisible('certifications') && certifications.length > 0 && (
              <CVSection title="Certifications" tokens={tokens}>
                <div className="space-y-1.5 text-xs">
                  {certifications.map((cert, idx) => (
                    <div key={cert.id || idx} className="cv-certification-item break-inside-avoid">
                      <p className="font-bold text-slate-900">{cert.name}</p>
                      {(cert.issuer || cert.date) && (
                        <p className="text-slate-500">
                          {[cert.issuer, cert.date].filter(Boolean).join(' • ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CVSection>
            )}

            {isVisible('languages') && languages.length > 0 && (
              <CVSection title="Languages" tokens={tokens}>
                <div className="space-y-1 text-xs">
                  {languages.map((lang, idx) => (
                    <div key={lang.id || idx} className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="font-semibold text-slate-800">{lang.name}</span>
                      <span className="text-slate-500">{lang.proficiency}</span>
                    </div>
                  ))}
                </div>
              </CVSection>
            )}
          </div>
        )}

        {isVisible('references') && references.length > 0 && (
          <CVSection title="References" tokens={tokens}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {references.map((ref, idx) => (
                <div
                  key={ref.id || idx}
                  className="cv-reference-item break-inside-avoid p-3 rounded border border-slate-200 bg-slate-50/50"
                >
                  <p className="font-bold text-slate-900">{ref.name}</p>
                  <p className="text-slate-600">{[ref.title, ref.company].filter(Boolean).join(', ')}</p>
                  <p className="text-slate-500 mt-1">{[ref.phone, ref.email].filter(Boolean).join(' • ')}</p>
                </div>
              ))}
            </div>
          </CVSection>
        )}

        {isVisible('personalDetails') && (
          <CVPersonalDetailsTable personalDetails={personalDetails} tokens={tokens} />
        )}

        {customSections.length > 0 && (
          <CVCustomSections sections={customSections} tokens={tokens} />
        )}

        {declaration?.enabled && <CVDeclaration declaration={declaration} tokens={tokens} />}
      </div>
    </div>
  );
};

export default ModernCorporatePro;
