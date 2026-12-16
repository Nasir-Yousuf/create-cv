import React from 'react';
import { Mail, Phone, MapPin, Globe, Linkedin, Award, Languages } from 'lucide-react';
import EditableElement from '../../features/cv-editor/components/EditableElement';
import {
  useOnePageEditors,
  OnePageAvatar,
  CompactSectionTitle,
  OnePageExperienceList,
  OnePageEducationList,
  resolveDesignTokens,
  getSectionVisibility,
  CVCustomSections,
  CVDeclaration,
  CVPersonalDetailsTable,
} from './onePageShared';

/**
 * OnePageHospitalityPro:
 * Tailored for Hotel General Managers, Front Office Supervisors, F&B Directors,
 * and Hospitality Management graduates. Clean, warm editorial single-page A4 layout
 * with zero tech/GitHub clutter.
 */
export const OnePageHospitalityPro = ({ cvData, onOpenPhotoModal }) => {
  const editors = useOnePageEditors();
  const {
    personalInfo = {},
    personalDetails = {},
    experience = [],
    education = [],
    skills = [],
    certifications = [],
    languages = [],
    references = [],
    declaration = {},
    customSections = [],
  } = cvData || {};

  const tokens = resolveDesignTokens(cvData, {
    primaryColor: '#92400e',
    accentColor: '#d97706',
  });
  const isVisible = (key) => getSectionVisibility(key, cvData);

  return (
    <div
      style={{ fontFamily: tokens.bodyFont || 'Inter, sans-serif' }}
      className="px-7 py-6 bg-white leading-snug min-h-full"
    >
      {/* 1. Warm Editorial Hospitality Header */}
      <header
        className="flex items-start justify-between gap-4 pb-3.5 mb-3.5 border-b-2"
        style={{ borderColor: tokens.primaryColor }}
      >
        <div className="flex-1 min-w-0">
          <EditableElement
            value={personalInfo.fullName}
            onSave={editors.savePersonal('fullName')}
            placeholder="Your Full Name"
            className="text-2xl font-extrabold tracking-tight text-slate-900 leading-tight block"
            style={{ fontFamily: tokens.headingFont || 'Merriweather, serif' }}
            elementKey="header-fullName"
            cvData={cvData}
          />
          {personalInfo.jobTitle && (
            <EditableElement
              value={personalInfo.jobTitle}
              onSave={editors.savePersonal('jobTitle')}
              placeholder="Hotel Operations & Guest Experience Manager"
              className="text-xs font-bold uppercase tracking-wider mt-1 block"
              style={{ color: tokens.primaryColor }}
              elementKey="header-jobTitle"
              cvData={cvData}
            />
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-[10.5px] text-slate-700">
            {personalInfo.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
                <span>{personalInfo.phone}</span>
              </span>
            )}
            {personalInfo.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
                <span>{personalInfo.email}</span>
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
        </div>

        <OnePageAvatar
          photo={personalInfo.photo}
          fullName={personalInfo.fullName}
          showPhoto={cvData?.design?.showPhoto}
          photoStyle={personalInfo.photoStyle || 'portrait'}
          photoSize={cvData?.design?.photoSize}
          photoConfig={personalInfo.photoConfig}
          borderColor={`${tokens.primaryColor}40`}
          onOpenPhotoModal={onOpenPhotoModal}
        />
      </header>

      {/* 2. Main Single-Page Hospitality Stream */}
      <div className="space-y-3">
        {isVisible('summary') && personalInfo.summary && (
          <section>
            <CompactSectionTitle title="Hospitality Profile" color={tokens.primaryColor} />
            <EditableElement
              value={personalInfo.summary}
              multiline={true}
              onSave={editors.savePersonal('summary')}
              placeholder="Service-focused hospitality professional with experience in front office operations, guest relations, F&B coordination, and team leadership..."
              className="text-[11px] text-slate-700 leading-relaxed block"
              elementKey="summary-text"
              cvData={cvData}
            />
          </section>
        )}

        {isVisible('skills') && skills.length > 0 && (
          <section>
            <CompactSectionTitle title="Core Hospitality Competencies" color={tokens.primaryColor} />
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s, idx) => (
                <span
                  key={s.id || idx}
                  className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border border-amber-200 bg-amber-50/70 text-amber-950"
                >
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {isVisible('experience') && experience.length > 0 && (
          <section>
            <CompactSectionTitle title="Hospitality & Operations Experience" color={tokens.primaryColor} />
            <OnePageExperienceList
              experience={experience}
              tokens={tokens}
              editors={editors}
              cvData={cvData}
            />
          </section>
        )}

        {isVisible('education') && education.length > 0 && (
          <section>
            <CompactSectionTitle title="Education & Hospitality Training" color={tokens.primaryColor} />
            <OnePageEducationList
              education={education}
              tokens={tokens}
              editors={editors}
              cvData={cvData}
            />
          </section>
        )}

        {((isVisible('certifications') && certifications.length > 0) ||
          (isVisible('languages') && languages.length > 0)) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {isVisible('certifications') && certifications.length > 0 && (
              <section>
                <CompactSectionTitle title="Certifications & Food Safety" color={tokens.primaryColor} />
                <div className="space-y-1 text-[10.5px]">
                  {certifications.slice(0, 4).map((cert, idx) => (
                    <div key={cert.id || idx} className="flex items-start gap-1.5">
                      <Award className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: tokens.primaryColor }} />
                      <div>
                        <span className="font-bold text-slate-900">{cert.name}</span>
                        {(cert.issuer || cert.date) && (
                          <span className="text-slate-500">
                            {' '}— {[cert.issuer, cert.date].filter(Boolean).join(' • ')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {isVisible('languages') && languages.length > 0 && (
              <section>
                <CompactSectionTitle title="Languages Spoken" color={tokens.primaryColor} />
                <div className="space-y-1 text-[10.5px]">
                  {languages.map((lang, idx) => (
                    <div
                      key={lang.id || idx}
                      className="flex items-center justify-between border-b border-slate-100 pb-0.5"
                    >
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                        <Languages className="w-3 h-3 shrink-0" style={{ color: tokens.primaryColor }} />
                        {lang.name}
                      </span>
                      <span className="text-slate-500 text-[10px]">{lang.proficiency}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {isVisible('references') && references.length > 0 && (
          <section>
            <CompactSectionTitle title="References" color={tokens.primaryColor} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10.5px]">
              {references.slice(0, 2).map((ref, idx) => (
                <div key={ref.id || idx} className="p-2 rounded border border-slate-200 bg-slate-50/50">
                  <p className="font-bold text-slate-900">{ref.name}</p>
                  <p className="text-slate-600">{[ref.title, ref.company].filter(Boolean).join(', ')}</p>
                  <p className="text-slate-500 text-[9.5px] mt-0.5">
                    {[ref.phone, ref.email].filter(Boolean).join(' • ')}
                  </p>
                </div>
              ))}
            </div>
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

export default OnePageHospitalityPro;
