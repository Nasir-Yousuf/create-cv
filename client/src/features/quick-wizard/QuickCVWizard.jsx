import React, { useState, useEffect, useRef, useMemo } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  setCVData,
  updatePersonalInfo,
  updatePersonalDetails,
  setTemplateId,
  addEducation,
  updateEducation,
  removeEducation,
  addExperience,
  updateExperience,
  removeExperience,
  addSkill,
  removeSkill,
  setProfileType,
  hideSection,
  restoreSection,
} from "../../store/cvSlice";
import {
  TEMPLATES_REGISTRY,
  TEMPLATE_CATEGORIES,
  INITIAL_CV_DATA,
  BLANK_CV_DATA,
  FRESHER_ONE_PAGE_CV,
  TAHMIDUR_RAHMAN_CV,
  DANIEL_CARTER_CV,
  resolveTemplateId,
  templateMatchesCategory,
} from "@shared/constants/cvDefaults.js";
import {
  PERSONA_PRESETS,
  QUICK_SKILLS_BY_PERSONA,
  getPersonaById,
  resolvePersonaForTemplate,
  isSectionSuggestedForPersona,
} from "@shared/constants/personaPresets.js";
import { RenderCVTemplate } from "../../templates";
import { showToast } from "../../store/uiSlice";
import templateService from "../../services/templateService";
import exportService from "../../services/exportService";
import aiService from "../../services/aiService";
import WizardSectionCard from "./components/WizardSectionCard";
import { runProtectedExport } from "../../utils/runProtectedExport";
import { analyzeOnePageFit } from "../../utils/onePageFit";
import { stripTransientCvMeta } from "@shared/utils/cvNormalize.js";
import { compressImageSourceToDataUrl } from "../../utils/imageOptimize";
import PaymentExportModal from "../../components/common/PaymentExportModal";
import {
  generateSmartBio,
  enhanceBulletPoint,
  PRESET_ROLES,
} from "../../utils/aiGenerator";
import {
  Sparkles,
  Camera,
  Download,
  Printer,
  FileText,
  Sliders,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Eye,
  X,
  Upload,
  RefreshCw,
  Award,
  Layers,
  ArrowRight,
  ArrowDown,
  Edit3,
  GraduationCap,
  Code,
  Briefcase,
  Landmark,
  Stethoscope,
  BookOpen,
  Wrench,
  Star,
  Lightbulb,
} from "lucide-react";
import Button from "../../components/common/Button";

const FRESHER_SAMPLE = {
  ...FRESHER_ONE_PAGE_CV,
  title: "Management Trainee Resume",
  templateId: "onepage-fresher-clean",
  personalInfo: {
    fullName: "Nusrat Jahan",
    jobTitle: "Management Trainee / Business Analyst",
    email: "nusrat.jahan@email.com",
    phone: "+880 1819-234567",
    location: "Dhanmondi, Dhaka, Bangladesh",
    website: "https://nusratjahan.me",
    linkedin: "linkedin.com/in/nusratjahan",
    github: "",
    photo: null,
    photoStyle: "portrait",
    summary:
      "High-achieving BBA graduate from IBA, University of Dhaka, with strong analytical acumen, team leadership experience in national business competitions, and excellent communication skills. Eager to contribute strategic problem-solving to corporate operations and marketing strategy.",
  },
  personalDetails: {
    fatherName: "Kazi Anwar Hossain",
    motherName: "Syeda Yasmin",
    dob: "12/04/2001",
    gender: "Female",
    maritalStatus: "Single",
    nationality: "Bangladeshi",
    nid: "20012692518000456",
    religion: "Islam",
    bloodGroup: "O+",
    permanentAddress:
      "House 18, Road 5, Sector 4, Uttara, Dhaka-1230, Bangladesh",
    presentAddress: "House 45, Road 8/A, Dhanmondi, Dhaka-1209, Bangladesh",
  },
  education: [
    {
      id: "edu-f1",
      institution:
        "Institute of Business Administration (IBA), University of Dhaka",
      degree: "Bachelor of Business Administration (BBA)",
      fieldOfStudy: "Finance & Marketing",
      startDate: "2020",
      endDate: "2024",
      grade: "CGPA 3.86 out of 4.00",
      description:
        "Dean's Honor List for 6 consecutive semesters. Champion at Battle of Minds 2023.",
    },
    {
      id: "edu-f2",
      institution: "Holy Cross College, Dhaka",
      degree: "Higher Secondary Certificate (HSC)",
      fieldOfStudy: "Business Studies",
      startDate: "2018",
      endDate: "2020",
      grade: "GPA 5.00 out of 5.00",
      description: "Dhaka Board. General Board Scholarship.",
    },
    {
      id: "edu-f3",
      institution: "Viqarunnisa Noon School & College, Dhaka",
      degree: "Secondary School Certificate (SSC)",
      fieldOfStudy: "Science",
      startDate: "2016",
      endDate: "2018",
      grade: "GPA 5.00 out of 5.00",
      description: "Dhaka Board. Golden GPA-5.",
    },
  ],
  experience: [
    {
      id: "exp-f1",
      jobTitle: "Business Strategy Intern",
      company: "Unilever Bangladesh Ltd.",
      location: "Gulshan, Dhaka",
      startDate: "2023-06",
      endDate: "2023-09",
      current: false,
      description:
        "Conducted retail channel market research across 12 distributor points in Dhaka metro.",
      highlights: [
        "Analyzed FMCG consumer purchasing patterns using SPSS and advanced Excel pivot models.",
        "Delivered executive presentation on digital distributor restocking to brand director.",
      ],
    },
  ],
  skills: [
    {
      id: "s-f1",
      name: "Financial Modeling & Valuation",
      level: "Advanced",
      category: "Finance",
    },
    {
      id: "s-f2",
      name: "MS Excel (VLOOKUP, Macros, Pivots)",
      level: "Expert",
      category: "Office",
    },
    {
      id: "s-f3",
      name: "PowerPoint & Executive Pitching",
      level: "Expert",
      category: "Communication",
    },
    {
      id: "s-f4",
      name: "Market Research & SPSS",
      level: "Advanced",
      category: "Analytics",
    },
    {
      id: "s-f5",
      name: "English (IELTS 8.0)",
      level: "Expert",
      category: "Language",
    },
  ],
};

const BLANK_SAMPLE = {
  ...BLANK_CV_DATA,
  title: "My Professional Resume",
  personalInfo: {
    ...BLANK_CV_DATA.personalInfo,
    phone: "+880 ",
    location: "Dhaka, Bangladesh",
  },
};

export const QuickCVWizard = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const navigate = useNavigate();
  const cvData = useSelector(
    (state) => state.cv.currentCV || state.cv.present || {},
  );

  const [templatesList, setTemplatesList] = useState(TEMPLATES_REGISTRY);
  const [categoriesList, setCategoriesList] = useState(TEMPLATE_CATEGORIES);
  const [activeCategory, setActiveCategory] = useState("One-Page CVs");
  const [wizardVisibleCount, setWizardVisibleCount] = useState(18);
  const [downloadingTemplateId, setDownloadingTemplateId] = useState(null);
  const [downloadType, setDownloadType] = useState(null); // 'pdf' | 'docx'
  const [wizardCvIds, setWizardCvIds] = useState({});
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [showBDDetails, setShowBDDetails] = useState(true);
  const [removedSections, setRemovedSections] = useState({});
  const bioHistoryRef = useRef([]);
  const [fullscreenPreview, setFullscreenPreview] = useState(null);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [paymentModalState, setPaymentModalState] = useState({
    isOpen: false,
    exportType: "pdf",
    cvId: null,
    cvTitle: "",
    retryExport: null,
  });
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200,
  );
  const [showSampleInInputs, setShowSampleInInputs] = useState(false);
  const activePersonaId = cvData.profileType || "student";
  const currentPersona = getPersonaById(activePersonaId);
  const personaIconsMap = {
    GraduationCap,
    Code,
    Briefcase,
    Landmark,
    Stethoscope,
    BookOpen,
    Wrench,
  };
  const fileInputRef = useRef(null);
  const generatedSectionRef = useRef(null);

  useEffect(() => {
    templateService
      .getTemplatesCatalog()
      .then(({ templates, categories }) => {
        if (Array.isArray(templates) && templates.length > 0) {
          setTemplatesList(templates);
        }
        if (Array.isArray(categories) && categories.length > 0) {
          setCategoriesList(categories);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getEducationPlaceholders = (degree = "") => {
    const d = (degree || "").toLowerCase();
    if (d.includes("ssc") || d.includes("secondary") || d.includes("dakhil") || d.includes("o-level") || d.includes("o level")) {
      return {
        degree: "Exam / Degree (e.g. SSC / Dakhil / O-Level)",
        institution: "School / Board (e.g. Dhaka Collegiate School)",
        fieldOfStudy: "Group (e.g. Science / Business Studies / Humanities)",
        grade: "Result (e.g. GPA 5.00)",
      };
    }
    if (d.includes("hsc") || d.includes("higher secondary") || d.includes("alim") || d.includes("a-level") || d.includes("a level")) {
      return {
        degree: "Exam / Degree (e.g. HSC / Alim / A-Level)",
        institution: "College / Board (e.g. Notre Dame College)",
        fieldOfStudy: "Group (e.g. Science / Business Studies / Humanities)",
        grade: "Result (e.g. GPA 5.00)",
      };
    }
    return {
      degree: "Exam / Degree (e.g. B.Sc. / B.A. / BBA / HSC)",
      institution: "University / College / School",
      fieldOfStudy: "Major / Group (e.g. CSE / English / Science)",
      grade: "Result (e.g. CGPA 3.80 / GPA 5.00)",
    };
  };

  const previewScaleFactor = Math.min(
    0.85,
    Math.max(0.25, (windowWidth - 48) / 794),
  );

  // Collect sample strings from default templates so users never have to backspace pre-filled demo text,
  // while excluding common real-world words (e.g. "Science", "Dhaka") so user typing is never erased.
  const SAMPLE_DUMMY_STRINGS = useMemo(() => {
    const COMMON_REAL_WORDS = new Set([
      "Science",
      "Business Studies",
      "Humanities",
      "Arts",
      "Commerce",
      "Computer Science",
      "Dhaka",
      "Bangladesh",
      "Bangladeshi",
      "Male",
      "Female",
      "Single",
      "Married",
      "Islam",
    ]);

    const strings = new Set([
      "Degree / Certificate",
      "University / Board",
      "Field / Major",
      "CGPA 3.80",
      "Job Title",
      "Company Name",
      "Key responsibilities and achievements...",
      "Tahmidur Rahman",
      "https://linkedin.com/in/tahmidrahman",
    ]);

    const addIfDemo = (val) => {
      if (typeof val !== "string") return;
      const trimmed = val.trim();
      if (!trimmed || COMMON_REAL_WORDS.has(trimmed)) return;
      strings.add(trimmed);
    };

    const collectFromCV = (cv) => {
      if (!cv) return;
      Object.values(cv.personalInfo || {}).forEach(addIfDemo);
      Object.values(cv.personalDetails || {}).forEach(addIfDemo);
      (cv.education || []).forEach((edu) => {
        ["degree", "institution", "fieldOfStudy", "grade", "description", "location"].forEach((k) => {
          addIfDemo(edu?.[k]);
        });
      });
      (cv.experience || []).forEach((exp) => {
        ["jobTitle", "company", "location", "description"].forEach((k) => {
          addIfDemo(exp?.[k]);
        });
      });
    };

    collectFromCV(FRESHER_ONE_PAGE_CV);
    collectFromCV(TAHMIDUR_RAHMAN_CV);
    collectFromCV(DANIEL_CARTER_CV);
    collectFromCV(FRESHER_SAMPLE);
    return strings;
  }, []);

  // Clean empty input value for user if it's currently holding a dummy template string
  const getInputValue = (val) => {
    if (showSampleInInputs) return val || "";
    if (!val || SAMPLE_DUMMY_STRINGS.has(val)) return "";
    return val;
  };

  // Get clean CV Data for template preview card or export without injecting ghost sample sections
  const getTemplateCVData = (template, { forPreviewOnly = false } = {}) => {
    if (!template) return cvData;
    const isOnePage = template.isOnePage !== false;
    const isBD =
      template.category === "Bangladesh CVs" ||
      template.categories?.includes("Bangladesh CVs") ||
      template.id?.startsWith("bd-") ||
      template.id === "onepage-bd-compact";

    const userPersonalInfo = { ...cvData.personalInfo };
    const hasUserEnteredData = Boolean(
      (userPersonalInfo.fullName && !SAMPLE_DUMMY_STRINGS.has(userPersonalInfo.fullName)) ||
        (userPersonalInfo.jobTitle && !SAMPLE_DUMMY_STRINGS.has(userPersonalInfo.jobTitle)) ||
        (userPersonalInfo.email && !SAMPLE_DUMMY_STRINGS.has(userPersonalInfo.email)) ||
        (userPersonalInfo.summary && !SAMPLE_DUMMY_STRINGS.has(userPersonalInfo.summary)) ||
        (cvData.experience || []).some(
          (e) =>
            (e.jobTitle && !SAMPLE_DUMMY_STRINGS.has(e.jobTitle)) ||
            (e.company && !SAMPLE_DUMMY_STRINGS.has(e.company)),
        ) ||
        (cvData.education || []).some(
          (e) =>
            (e.degree && !SAMPLE_DUMMY_STRINGS.has(e.degree)) ||
            (e.institution && !SAMPLE_DUMMY_STRINGS.has(e.institution)),
        ) ||
        (cvData.skills || []).length > 0 ||
        (cvData.projects || []).length > 0 ||
        (cvData.certifications || []).length > 0,
    );

    if (hasUserEnteredData || !forPreviewOnly) {
      return stripTransientCvMeta({
        ...cvData,
        templateId: template.id,
        design: {
          ...cvData.design,
          primaryColor:
            template.thumbnailColor ||
            cvData.design?.primaryColor ||
            "#2563eb",
          accentColor:
            template.accentColor ||
            cvData.design?.accentColor ||
            template.thumbnailColor ||
            "#2563eb",
        },
      });
    }

    const fallback = isOnePage
      ? FRESHER_ONE_PAGE_CV
      : isBD
        ? TAHMIDUR_RAHMAN_CV
        : DANIEL_CARTER_CV;

    return stripTransientCvMeta({
      ...fallback,
      templateId: template.id,
      design: {
        ...fallback.design,
        ...cvData.design,
        primaryColor:
          template.thumbnailColor ||
          cvData.design?.primaryColor ||
          fallback.design?.primaryColor,
      },
    });
  };

  const personalInfo = cvData.personalInfo || {};
  const personalDetails = cvData.personalDetails || {};
  const education = cvData.education || [];
  const experience = cvData.experience || [];
  const skills = cvData.skills || [];

  // Filter templates dynamically across curated categories (1-Page collection prioritized)
  const filteredTemplates = templatesList.filter((t) =>
    templateMatchesCategory(t, activeCategory)
  );

  useEffect(() => {
    setWizardVisibleCount(18);
  }, [activeCategory]);

  const displayedTemplates = useMemo(() => {
    return filteredTemplates.slice(0, wizardVisibleCount);
  }, [filteredTemplates, wizardVisibleCount]);
  const onePageFitAnalysis = analyzeOnePageFit({
    ...cvData,
    templateId: "onepage-fresher-clean",
  });

  // Handle Image Upload (resize/compress oversized camera uploads to prevent 413 export failures)
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      dispatch(
        showToast({
          message: "Please choose an image under 5MB.",
          type: "warning",
        })
      );
      return;
    }

    const compressed = await compressImageSourceToDataUrl(file, {
      maxDimension: 720,
      quality: 0.88,
      outputMime: "image/jpeg",
    });

    if (compressed) {
      dispatch(updatePersonalInfo({ photo: compressed }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      dispatch(updatePersonalInfo({ photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // AI Bio Generation (real backend AI with user's actual education, experience, and skills)
  const handleGenerateBio = async (preset = null) => {
    setIsGeneratingBio(true);
    try {
      const cleanEdu = (education || []).filter(
        (e) =>
          (e.degree && !SAMPLE_DUMMY_STRINGS.has(e.degree)) ||
          (e.institution && !SAMPLE_DUMMY_STRINGS.has(e.institution))
      );
      const cleanExp = (experience || []).filter(
        (x) =>
          (x.jobTitle && !SAMPLE_DUMMY_STRINGS.has(x.jobTitle)) ||
          (x.company && !SAMPLE_DUMMY_STRINGS.has(x.company))
      );
      const cleanRole =
        preset?.role ||
        (personalInfo.jobTitle && !SAMPLE_DUMMY_STRINGS.has(personalInfo.jobTitle)
          ? personalInfo.jobTitle
          : "") ||
        cleanExp[0]?.jobTitle ||
        "";
      const cleanSummary =
        personalInfo.summary && !SAMPLE_DUMMY_STRINGS.has(personalInfo.summary)
          ? personalInfo.summary
          : "";

      const res = await aiService.improveSummary({
        text: cleanSummary,
        role: cleanRole,
        tone: "professional",
        cvData: {
          profileType: activePersonaId,
          personalInfo: {
            jobTitle: cleanRole,
            location:
              personalInfo.location && !SAMPLE_DUMMY_STRINGS.has(personalInfo.location)
                ? personalInfo.location
                : "",
            summary: cleanSummary,
          },
          education: cleanEdu,
          experience: cleanExp,
          skills,
        },
      });

      const options = res?.data?.options || [];
      if (options.length > 0) {
        const unused = options.filter(
          (o) => o?.text && !bioHistoryRef.current.includes(o.text)
        );
        const pool = unused.length > 0 ? unused : options;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        if (picked?.text) {
          bioHistoryRef.current = [...bioHistoryRef.current.slice(-8), picked.text];
          dispatch(updatePersonalInfo({ summary: picked.text }));
          setIsGeneratingBio(false);
          return;
        }
      }
      throw new Error("No AI options returned");
    } catch {
      const cleanEdu = (education || []).filter(
        (e) =>
          (e.degree && !SAMPLE_DUMMY_STRINGS.has(e.degree)) ||
          (e.institution && !SAMPLE_DUMMY_STRINGS.has(e.institution))
      );
      const cleanExp = (experience || []).filter(
        (x) =>
          (x.jobTitle && !SAMPLE_DUMMY_STRINGS.has(x.jobTitle)) ||
          (x.company && !SAMPLE_DUMMY_STRINGS.has(x.company))
      );
      const cleanRole =
        personalInfo.jobTitle && !SAMPLE_DUMMY_STRINGS.has(personalInfo.jobTitle)
          ? personalInfo.jobTitle
          : "";
      const generated = generateSmartBio(
        cleanRole,
        cleanEdu,
        cleanExp,
        preset,
        skills
      );
      dispatch(updatePersonalInfo({ summary: generated }));
    } finally {
      setIsGeneratingBio(false);
    }
  };

  // Unified protected PDF / Word download without blocking status overlays or extra post-download previews
  const triggerTemplateExport = async (template, format) => {
    if (!template || downloadingTemplateId) return;
    setDownloadingTemplateId(template.id);
    setDownloadType(format);

    try {
      const targetCVData = getTemplateCVData(template);
      const elementId = `preview-sheet-${template.id}`;

      await runProtectedExport({
        dispatch,
        getState: store.getState,
        cvData: targetCVData,
        cvId: wizardCvIds[template.id] || null,
        format,
        elementId,
        customHtml: '',
        isActiveEditorCV: false,
        onSyncCV: (createdDoc) => {
          if (createdDoc?._id) {
            setWizardCvIds((prev) => ({ ...prev, [template.id]: createdDoc._id }));
          }
        },
        openPaymentModal: ({ cvId, cvTitle, format: payFormat, retryExport }) => {
          setPaymentModalState({
            isOpen: true,
            exportType: payFormat,
            cvId,
            cvTitle,
            retryExport,
          });
        },
      });
    } finally {
      setDownloadingTemplateId(null);
      setDownloadType(null);
    }
  };

  const handleDownloadPDF = (template) => triggerTemplateExport(template, "pdf");

  const handleDownloadDOCX = (template) => triggerTemplateExport(template, "docx");

  // Open full editor with selected template
  const handleCustomize = (templateId) => {
    const canonicalId = resolveTemplateId(templateId);
    const tmpl = templatesList.find((t) => t.id === canonicalId) || { id: canonicalId };
    const cvToLoad = getTemplateCVData(tmpl);
    dispatch(setCVData(cvToLoad));
    dispatch(setTemplateId(canonicalId));
    navigate("/builder");
  };

  // Scroll smoothly to generated CV showcase
  const handleGenerateCV = () => {
    if (generatedSectionRef.current) {
      generatedSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    dispatch(
      showToast({
        message: `Updated ${templatesList.length} curated templates with your details! Browse One-Page or Multi-Page layouts below.`,
        type: "success",
      })
    );
  };

  const handleOpenInEditor = () => {
    navigate("/builder");
  };

  const handlePrintTemplate = async (template) => {
    const targetCVData = getTemplateCVData(template);
    const elementId = `preview-sheet-${template.id}`;
    await exportService.printDocument(targetCVData, "", elementId);
  };

  // Popular quick skill suggestions adapted dynamically to user's selected domain/persona
  const activePersonaKey =
    cvData?.profileType ||
    resolvePersonaForTemplate({ id: cvData?.templateId || "" }) ||
    "general";
  const QUICK_SKILLS =
    QUICK_SKILLS_BY_PERSONA[activePersonaKey] ||
    QUICK_SKILLS_BY_PERSONA.general ||
    [];

  const handleToggleQuickSkill = (skillName) => {
    const exists = skills.some(
      (s) => s.name.toLowerCase() === skillName.toLowerCase(),
    );
    if (exists) {
      const idx = skills.findIndex(
        (s) => s.name.toLowerCase() === skillName.toLowerCase(),
      );
      if (idx !== -1) dispatch(removeSkill(idx));
    } else {
      dispatch(
        addSkill({
          id: `skill-${Date.now()}`,
          name: skillName,
          level: "Expert",
          category: "General",
        }),
      );
    }
  };

  const handleAddCustomSkill = (e) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    dispatch(
      addSkill({
        id: `skill-${Date.now()}`,
        name: newSkillInput.trim(),
        level: "Advanced",
        category: "Custom",
      }),
    );
    setNewSkillInput("");
  };

  const WIZARD_SECTIONS = [
    { id: "personalInfo", label: "Personal Info & Photo", cvSectionId: null },
    { id: "summary", label: "Career Objective / Bio", cvSectionId: "summary" },
    { id: "education", label: "Academic Qualifications", cvSectionId: "education" },
    { id: "experience", label: "Employment History", cvSectionId: "experience" },
    { id: "skills", label: "Key Skills", cvSectionId: "skills" },
    { id: "bdDetails", label: "BD Recruiter Details", cvSectionId: "personalDetails" },
  ];

  const handleRemoveSection = (sectionId) => {
    setRemovedSections((prev) => ({ ...prev, [sectionId]: true }));
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(hideSection(meta.cvSectionId));
    }
    dispatch(
      showToast({
        message: `${meta?.label || "Section"} removed. You can restore it anytime above.`,
        type: "info",
      })
    );
  };

  const handleRestoreSection = (sectionId) => {
    setRemovedSections((prev) => {
      const next = { ...prev };
      delete next[sectionId];
      return next;
    });
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(restoreSection(meta.cvSectionId));
    }
  };

  const removedSectionKeys = Object.keys(removedSections).filter((k) => removedSections[k]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* 1. Header: Sleek ResumeCraft Desktop Aesthetic */}
      <div className="text-center max-w-3xl mx-auto mb-10 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/80 text-xs font-semibold text-blue-700 dark:text-blue-300 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
          <span>
            Effortless Professional CV Builder • Instant Preview & 1-Click
            Export
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Enter Your Details Once. Get{" "}
          <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
            {templatesList.length} Distinct CVs Instantly.
          </span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Fill in your details below or launch our full desktop editor. Built around our crisp{" "}
          <strong className="text-slate-800 dark:text-slate-200">One-Page CV Collection</strong>{" "}
          for students and graduates alongside Bangladesh &amp; international multi-page formats.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/builder")}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>Launch Full macOS Editor</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById("quick-creator-card");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center"
          >
            ⚡ Quick Form Creator
          </button>
        </div>
      </div>

      {/* 2. Primary Feature: Quick Input Form (Apple Native Style) */}
      <div
        id="quick-creator-card"
        className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 shadow-xl rounded-2xl p-4 sm:p-8 mb-10 sm:mb-16"
      >
        <div className="space-y-8">
          {/* Persona / Profession Onboarding Selector */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-50/90 via-indigo-50/40 to-white dark:from-blue-950/40 dark:via-slate-900 dark:to-slate-900 border border-blue-200/80 dark:border-blue-900/60 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                  ★
                </span>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300">
                    Step 1: Choose Your Career Stage & Profile
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    We tailor templates, suggestions, and section highlights for your exact profession.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowSampleInInputs(true);
                  if (activePersonaId === 'student') {
                    dispatch(setCVData({ ...FRESHER_SAMPLE }));
                  } else if (activePersonaId === 'bd_jobs') {
                    dispatch(setCVData({ ...TAHMIDUR_RAHMAN_CV }));
                  } else {
                    dispatch(
                      setCVData({
                        ...DANIEL_CARTER_CV,
                        personalInfo: {
                          ...DANIEL_CARTER_CV.personalInfo,
                          jobTitle: currentPersona.sampleRole,
                          summary: currentPersona.sampleObjective,
                        },
                      })
                    );
                  }
                  dispatch(
                    showToast({
                      message: `Loaded ${currentPersona.title} sample profile!`,
                      type: 'success',
                    })
                  );
                }}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                title={`Prefill realistic sample data for ${currentPersona.title}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Fill {currentPersona.shortTitle} Sample</span>
              </button>
            </div>

            {/* Persona Chips */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2 pt-1">
              {PERSONA_PRESETS.map((p) => {
                const IconComponent = personaIconsMap[p.iconName] || GraduationCap;
                const isSelected = activePersonaId === p.id;
                const WIZARD_SECTIONS = [
    { id: "personalInfo", label: "Personal Info & Photo", cvSectionId: null },
    { id: "summary", label: "Career Objective / Bio", cvSectionId: "summary" },
    { id: "education", label: "Academic Qualifications", cvSectionId: "education" },
    { id: "experience", label: "Employment History", cvSectionId: "experience" },
    { id: "skills", label: "Key Skills", cvSectionId: "skills" },
    { id: "bdDetails", label: "BD Recruiter Details", cvSectionId: "personalDetails" },
  ];

  const handleRemoveSection = (sectionId) => {
    setRemovedSections((prev) => ({ ...prev, [sectionId]: true }));
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(hideSection(meta.cvSectionId));
    }
    dispatch(
      showToast({
        message: `${meta?.label || "Section"} removed. You can restore it anytime above.`,
        type: "info",
      })
    );
  };

  const handleRestoreSection = (sectionId) => {
    setRemovedSections((prev) => {
      const next = { ...prev };
      delete next[sectionId];
      return next;
    });
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(restoreSection(meta.cvSectionId));
    }
  };

  const removedSectionKeys = Object.keys(removedSections).filter((k) => removedSections[k]);

  return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      dispatch(setProfileType(p.id));
                      if (p.id === 'bd_jobs') {
                        setShowBDDetails(true);
                      }
                      if (!personalInfo.jobTitle || SAMPLE_DUMMY_STRINGS.has(personalInfo.jobTitle)) {
                        dispatch(updatePersonalInfo({ jobTitle: p.sampleRole }));
                      }
                    }}
                    className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all flex flex-col items-start gap-1 cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-white dark:bg-slate-800 shadow-md ring-2 ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 hover:border-blue-300 dark:hover:border-blue-700'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        {p.badge}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-bold leading-tight line-clamp-1 ${
                        isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {p.shortTitle}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tailored Profile Advice Banner */}
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-blue-100 dark:border-blue-900/40 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start sm:items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 sm:mt-0" />
                <span className="text-[11.5px] text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white font-semibold mr-1">
                    Recruiter Tip for {currentPersona.title}:
                  </strong>
                  {currentPersona.highlightAdvice}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0 text-[10px] text-blue-600 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-md">
                <span>Key Sections: {currentPersona.suggestedSections.slice(1, 4).join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Removed Sections Restore Bar */}
          {removedSectionKeys.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-amber-900 dark:text-amber-200">
                Removed sections ({removedSectionKeys.length}):
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {removedSectionKeys.map((secId) => {
                  const meta = WIZARD_SECTIONS.find((s) => s.id === secId);
                  return (
                    <button
                      key={secId}
                      type="button"
                      onClick={() => handleRestoreSection(secId)}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Restore {meta?.label || secId}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section A: Photo & Key Personal Details */}
          {!removedSections.personalInfo && (
          <WizardSectionCard
            id="personalInfo"
            stepNumber={2}
            title="Personal Information & Portrait Photo"
            onRemove={handleRemoveSection}
            className="pt-0 border-t-0"
            headerActions={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSampleInInputs(true);
                    dispatch(setCVData({ ...TAHMIDUR_RAHMAN_CV }));
                  }}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300 transition-colors cursor-pointer"
                  title="Fill with sample data to preview"
                >
                  Load Sample Data
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSampleInInputs(false);
                    dispatch(setCVData({ ...BLANK_SAMPLE }));
                  }}
                  className="text-xs font-medium px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 text-slate-600 dark:text-slate-400 transition-colors cursor-pointer"
                  title="Clear all fields"
                >
                  Clear Form
                </button>
              </div>
            }
          >

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Portrait Photo Uploader */}
              <div className="lg:col-span-3 flex flex-col items-center">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  accept="image/*"
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative cursor-pointer w-32 h-40 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-400 rounded-xl bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center overflow-hidden shadow-sm transition-all"
                  title="Click to upload portrait photo"
                >
                  {personalInfo.photo ? (
                    <>
                      <img
                        src={personalInfo.photo}
                        alt="Profile Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-xs font-medium transition-opacity">
                        <Upload className="w-5 h-5 mb-1" />
                        <span>Change Photo</span>
                      </div>
                    </>
                  ) : (
                    <div className="p-3 text-center text-slate-400 group-hover:text-emerald-600 transition-colors">
                      <Camera className="w-7 h-7 mx-auto mb-1 text-slate-400 group-hover:text-emerald-500" />
                      <span className="text-[11px] font-semibold block text-slate-700 dark:text-slate-300">
                        Passport Photo
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        35×45mm ratio
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                  >
                    {personalInfo.photo ? "Change" : "Upload Photo"}
                  </button>
                  {personalInfo.photo && (
                    <>
                      <span className="text-slate-300 dark:text-slate-700">
                        •
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(updatePersonalInfo({ photo: null }))
                        }
                        className="text-xs text-rose-500 hover:underline"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Name, Title, Contact Inputs */}
              <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalInfo.fullName)}
                    onChange={(e) =>
                      dispatch(updatePersonalInfo({ fullName: e.target.value }))
                    }
                    placeholder="e.g. Tahmidur Rahman"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Job Title / Target Designation{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalInfo.jobTitle)}
                    onChange={(e) =>
                      dispatch(updatePersonalInfo({ jobTitle: e.target.value }))
                    }
                    placeholder="e.g. Senior Software Engineer / Bank Officer"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={getInputValue(personalInfo.email)}
                    onChange={(e) =>
                      dispatch(updatePersonalInfo({ email: e.target.value }))
                    }
                    placeholder="e.g. tahmid.rahman@email.com"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number (BD / International)
                  </label>
                  <input
                    type="tel"
                    value={getInputValue(personalInfo.phone)}
                    onChange={(e) =>
                      dispatch(updatePersonalInfo({ phone: e.target.value }))
                    }
                    placeholder="e.g. +880 1712-345678"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Present Address / City
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalInfo.location)}
                    onChange={(e) =>
                      dispatch(updatePersonalInfo({ location: e.target.value }))
                    }
                    placeholder="e.g. Banani, Dhaka, Bangladesh"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    LinkedIn / Portfolio (Optional)
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalInfo.linkedin)}
                    onChange={(e) =>
                      dispatch(updatePersonalInfo({ linkedin: e.target.value }))
                    }
                    placeholder="e.g. linkedin.com/in/tahmidrahman"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>
            </div>
          </WizardSectionCard>
          )}

          {/* Section B: Bio & Career Objective with AI Generation */}
          {!removedSections.summary && (
          <WizardSectionCard
            id="summary"
            stepNumber={2}
            title="Career Objective / Professional Summary"
            onRemove={handleRemoveSection}
            headerActions={
              <button
                type="button"
                onClick={() => handleGenerateBio()}
                disabled={isGeneratingBio}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white text-xs font-semibold shadow-md shadow-emerald-500/20 hover:opacity-95 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
              >
                <Sparkles
                  className={`w-3.5 h-3.5 ${isGeneratingBio ? "animate-spin" : ""}`}
                />
                <span>
                  {isGeneratingBio
                    ? "Crafting Bio..."
                    : "✨ Generate Bio with AI"}
                </span>
              </button>
            }
          >

            {/* Quick 1-click Preset Selector */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] font-medium text-slate-500">
                Quick Bio Presets:
              </span>
              {PRESET_ROLES.slice(0, 4).map((preset) => (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => handleGenerateBio(preset)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 hover:text-emerald-600 text-[11px] font-medium text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700 transition-colors"
                >
                  + {preset.role.split("/")[0]}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={getInputValue(personalInfo.summary)}
              onChange={(e) =>
                dispatch(updatePersonalInfo({ summary: e.target.value }))
              }
              placeholder="Click 'Generate Bio with AI' or type your career objective here..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all leading-relaxed"
            />
          </WizardSectionCard>
          )}

          {/* Section C: Education (BD Table / Academic Format) */}
          {!removedSections.education && (
          <WizardSectionCard
            id="education"
            stepNumber={3}
            title="Academic Qualifications (SSC, HSC, Degree)"
            onRemove={handleRemoveSection}
            headerActions={
              <button
                type="button"
                onClick={() =>
                  dispatch(
                    addEducation({
                      id: `edu-${Date.now()}`,
                      degree: "",
                      institution: "",
                      fieldOfStudy: "",
                      startDate: "",
                      endDate: "",
                      grade: "",
                    }),
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Degree / Exam
              </button>
            }
          >

            <div className="space-y-3">
              {education.map((edu, idx) => {
                const eduPlaceholders = getEducationPlaceholders(getInputValue(edu.degree));
                return (
                <div
                  key={edu.id || idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 items-center"
                >
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      value={getInputValue(edu.degree)}
                      onChange={(e) =>
                        dispatch(
                          updateEducation({
                            index: idx,
                            data: { degree: e.target.value },
                          }),
                        )
                      }
                      placeholder={eduPlaceholders.degree}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={getInputValue(edu.institution)}
                      onChange={(e) =>
                        dispatch(
                          updateEducation({
                            index: idx,
                            data: { institution: e.target.value },
                          }),
                        )
                      }
                      placeholder={eduPlaceholders.institution}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={getInputValue(edu.fieldOfStudy)}
                      onChange={(e) =>
                        dispatch(
                          updateEducation({
                            index: idx,
                            data: { fieldOfStudy: e.target.value },
                          }),
                        )
                      }
                      placeholder={eduPlaceholders.fieldOfStudy}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={getInputValue(edu.grade)}
                      onChange={(e) =>
                        dispatch(
                          updateEducation({
                            index: idx,
                            data: { grade: e.target.value },
                          }),
                        )
                      }
                      placeholder={eduPlaceholders.grade}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => dispatch(removeEducation(idx))}
                      className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                      title="Remove Degree"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </WizardSectionCard>
          )}

          {/* Section D: Work Experience */}
          {!removedSections.experience && (
          <WizardSectionCard
            id="experience"
            stepNumber={4}
            title="Employment History"
            onRemove={handleRemoveSection}
            headerActions={
              <button
                type="button"
                onClick={() =>
                  dispatch(
                    addExperience({
                      id: `exp-${Date.now()}`,
                      jobTitle: "",
                      company: "",
                      location: "",
                      startDate: "",
                      endDate: "",
                      current: false,
                      description: "",
                    }),
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            }
          >

            <div className="space-y-3">
              {experience.map((exp, idx) => (
                <div
                  key={exp.id || idx}
                  className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={getInputValue(exp.jobTitle)}
                        onChange={(e) =>
                          dispatch(
                            updateExperience({
                              index: idx,
                              data: { jobTitle: e.target.value },
                            }),
                          )
                        }
                        placeholder="Job Title"
                        className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={getInputValue(exp.company)}
                        onChange={(e) =>
                          dispatch(
                            updateExperience({
                              index: idx,
                              data: { company: e.target.value },
                            }),
                          )
                        }
                        placeholder="Company Name"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={
                          getInputValue(exp.jobTitle) ||
                          getInputValue(exp.company) ||
                          (exp.startDate && !SAMPLE_DUMMY_STRINGS.has(exp.startDate)) ||
                          (exp.endDate && !SAMPLE_DUMMY_STRINGS.has(exp.endDate))
                            ? exp.startDate || exp.endDate || exp.current
                              ? `${exp.startDate || ""}${exp.startDate || exp.endDate || exp.current ? " – " : ""}${exp.current ? "Present" : exp.endDate || ""}`
                              : ""
                            : ""
                        }
                        onChange={(e) => {
                          const raw = e.target.value;
                          const parts = raw.split(/[–-]/);
                          const start = parts[0]?.trim() || "";
                          const end = parts[1]?.trim() || "";
                          dispatch(
                            updateExperience({
                              index: idx,
                              data: {
                                startDate: start,
                                endDate: end,
                                current: end.toLowerCase() === "present",
                              },
                            }),
                          );
                        }}
                        placeholder="2021 – Present"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => dispatch(removeExperience(idx))}
                        className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                        title="Remove Job"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={getInputValue(exp.description)}
                      onChange={(e) =>
                        dispatch(
                          updateExperience({
                            index: idx,
                            data: { description: e.target.value },
                          }),
                        )
                      }
                      placeholder="Brief description of your daily responsibilities..."
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const enhanced = enhanceBulletPoint(
                          exp.description,
                          exp.jobTitle,
                        );
                        dispatch(
                          updateExperience({
                            index: idx,
                            data: { description: enhanced },
                          }),
                        );
                      }}
                      className="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold hover:bg-emerald-100 transition-colors flex items-center gap-1"
                      title="AI Polish description"
                    >
                      <Sparkles className="w-3 h-3" /> Enhance
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </WizardSectionCard>
          )}

          {/* Section E: Skills & Competencies */}
          {!removedSections.skills && (
          <WizardSectionCard
            id="skills"
            stepNumber={5}
            title="Key Skills & Competencies"
            onRemove={handleRemoveSection}
          >

            {/* Quick 1-click toggle chips */}
            <div className="flex flex-wrap gap-2 mb-3">
              {QUICK_SKILLS.map((qs) => {
                const isSelected = skills.some(
                  (s) => s.name.toLowerCase() === qs.toLowerCase(),
                );
                const WIZARD_SECTIONS = [
    { id: "personalInfo", label: "Personal Info & Photo", cvSectionId: null },
    { id: "summary", label: "Career Objective / Bio", cvSectionId: "summary" },
    { id: "education", label: "Academic Qualifications", cvSectionId: "education" },
    { id: "experience", label: "Employment History", cvSectionId: "experience" },
    { id: "skills", label: "Key Skills", cvSectionId: "skills" },
    { id: "bdDetails", label: "BD Recruiter Details", cvSectionId: "personalDetails" },
  ];

  const handleRemoveSection = (sectionId) => {
    setRemovedSections((prev) => ({ ...prev, [sectionId]: true }));
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(hideSection(meta.cvSectionId));
    }
    dispatch(
      showToast({
        message: `${meta?.label || "Section"} removed. You can restore it anytime above.`,
        type: "info",
      })
    );
  };

  const handleRestoreSection = (sectionId) => {
    setRemovedSections((prev) => {
      const next = { ...prev };
      delete next[sectionId];
      return next;
    });
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(restoreSection(meta.cvSectionId));
    }
  };

  const removedSectionKeys = Object.keys(removedSections).filter((k) => removedSections[k]);

  return (
                  <button
                    key={qs}
                    type="button"
                    onClick={() => handleToggleQuickSkill(qs)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                    <span>{qs}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom skill input */}
            <form
              onSubmit={handleAddCustomSkill}
              className="flex gap-2 max-w-md"
            >
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                placeholder="Type custom skill (e.g. AutoCAD, Docker)..."
                className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                Add Skill
              </button>
            </form>
          </WizardSectionCard>
          )}

          {/* Section F: Optional BD Recruiter Details Accordion */}
          {!removedSections.bdDetails && (
          <WizardSectionCard
            id="bdDetails"
            badge="🇧🇩"
            title="Bangladeshi Recruiter Details (BDJobs / Bank Standard)"
            subtitle="Father/Mother's name, DOB, NID, Blood Group, Permanent Address & References"
            onRemove={handleRemoveSection}
            isMinimized={!showBDDetails}
            onToggleMinimize={() => setShowBDDetails((prev) => !prev)}
          >
            <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fade-in">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Father's Name
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalDetails.fatherName)}
                    onChange={(e) =>
                      dispatch(
                        updatePersonalDetails({ fatherName: e.target.value }),
                      )
                    }
                    placeholder="e.g. Md. Abdur Rahman"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mother's Name
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalDetails.motherName)}
                    onChange={(e) =>
                      dispatch(
                        updatePersonalDetails({ motherName: e.target.value }),
                      )
                    }
                    placeholder="e.g. Begum Rokeya Sultana"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Date of Birth (DD/MM/YYYY)
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalDetails.dob)}
                    onChange={(e) =>
                      dispatch(updatePersonalDetails({ dob: e.target.value }))
                    }
                    placeholder="e.g. 15/10/1996"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    National ID (NID)
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalDetails.nid)}
                    onChange={(e) =>
                      dispatch(updatePersonalDetails({ nid: e.target.value }))
                    }
                    placeholder="e.g. 19962692518000123"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Blood Group
                  </label>
                  <select
                    value={personalDetails.bloodGroup || ""}
                    onChange={(e) =>
                      dispatch(
                        updatePersonalDetails({ bloodGroup: e.target.value }),
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
                  >
                    <option value="">Select Blood Group</option>
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(
                      (bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Religion
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalDetails.religion)}
                    onChange={(e) =>
                      dispatch(
                        updatePersonalDetails({ religion: e.target.value }),
                      )
                    }
                    placeholder="e.g. Islam / Hinduism / Christianity"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Permanent Address
                  </label>
                  <input
                    type="text"
                    value={getInputValue(personalDetails.permanentAddress)}
                    onChange={(e) =>
                      dispatch(
                        updatePersonalDetails({
                          permanentAddress: e.target.value,
                        }),
                      )
                    }
                    placeholder="e.g. Vill: Shantinagar, P.O: Mirpur, Dist: Kushtia, Bangladesh"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>
          </WizardSectionCard>
          )}

          {/* Bottom Call-to-Action Bar: Generate CV & Preview / Open Editor */}
          <div className="pt-6 sm:pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  Done filling in your information?
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Click below to preview your CV live across {templatesList.length} templates, or jump straight to the interactive editor.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleGenerateCV}
                className="group px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 active:scale-95 text-white font-extrabold text-xs sm:text-sm shadow-xl shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '3s' }} />
                <span>Generate & Preview CVs Below</span>
                <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={handleOpenInEditor}
                className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Open in Full Editor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Real-Time Multi-Template Showcase: "Your Generated CVs" */}
      <div
        id="generated-cvs-showcase"
        ref={generatedSectionRef}
        className="space-y-6 scroll-mt-20"
      >
        <div className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Your Generated CVs
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                  {filteredTemplates.length} Styles Live
                </span>
                {activeCategory === "One-Page CVs" && (
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[11px] font-bold">
                    Default Student &amp; Fresher Collection
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                One-Page templates fit crisp A4 layouts by default. Switch to Multiple-Page CVs anytime if you have extensive career history.
              </p>

              {/* Paper Size, Printer Margins & Page Mode Controls */}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        setCVData({
                          ...cvData,
                          design: { ...cvData.design, pageSize: "A4" },
                        }),
                      )
                    }
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      (cvData.design?.pageSize || "A4") === "A4"
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                    }`}
                  >
                    A4 (210×297mm)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        setCVData({
                          ...cvData,
                          design: { ...cvData.design, pageSize: "Letter" },
                        }),
                      )
                    }
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      cvData.design?.pageSize === "Letter"
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                    }`}
                  >
                    US Letter
                  </button>
                </div>

                <select
                  value={cvData.design?.margins || "normal"}
                  onChange={(e) =>
                    dispatch(
                      setCVData({
                        ...cvData,
                        design: { ...cvData.design, margins: e.target.value },
                      }),
                    )
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                  title="Printer-safe page margins for multi-page PDF/Print"
                >
                  <option value="compact">Margins: Compact (10mm)</option>
                  <option value="normal">Margins: Standard (14mm)</option>
                  <option value="spacious">Margins: Spacious (18mm)</option>
                </select>

                <select
                  value={cvData.design?.pageMode || "auto"}
                  onChange={(e) =>
                    dispatch(
                      setCVData({
                        ...cvData,
                        design: { ...cvData.design, pageMode: e.target.value },
                      }),
                    )
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                  title="Control 1-page auto-fit or multi-page flow"
                >
                  <option value="auto">Page Mode: Template Default</option>
                  <option value="multipage">Page Mode: Allow Multi-Page</option>
                </select>
              </div>
            </div>

            {activeCategory !== "Multiple-Page CVs" &&
              (onePageFitAnalysis.status === "overflow" || onePageFitAnalysis.status === "tight") && (
                <div className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-[11px] text-amber-800 dark:text-amber-200 flex items-center justify-between gap-3 max-w-md">
                  <span>
                    {onePageFitAnalysis.status === "overflow"
                      ? `Your content (~${onePageFitAnalysis.wordCount} words) may extend past 1 page. Nothing is trimmed—consider Multiple-Page CVs.`
                      : `One-page density is near capacity (~${onePageFitAnalysis.wordCount} words).`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveCategory("Multiple-Page CVs")}
                    className="shrink-0 font-bold text-amber-900 dark:text-amber-100 underline cursor-pointer"
                  >
                    Multi-Page
                  </button>
                </div>
              )}
          </div>

          {/* Dynamic Category Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {categoriesList.map((category) => {
              const isSelected = activeCategory === category;
              const isOnePageCat = category === "One-Page CVs";
              const isMultiPageCat = category === "Multiple-Page CVs";
              const WIZARD_SECTIONS = [
    { id: "personalInfo", label: "Personal Info & Photo", cvSectionId: null },
    { id: "summary", label: "Career Objective / Bio", cvSectionId: "summary" },
    { id: "education", label: "Academic Qualifications", cvSectionId: "education" },
    { id: "experience", label: "Employment History", cvSectionId: "experience" },
    { id: "skills", label: "Key Skills", cvSectionId: "skills" },
    { id: "bdDetails", label: "BD Recruiter Details", cvSectionId: "personalDetails" },
  ];

  const handleRemoveSection = (sectionId) => {
    setRemovedSections((prev) => ({ ...prev, [sectionId]: true }));
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(hideSection(meta.cvSectionId));
    }
    dispatch(
      showToast({
        message: `${meta?.label || "Section"} removed. You can restore it anytime above.`,
        type: "info",
      })
    );
  };

  const handleRestoreSection = (sectionId) => {
    setRemovedSections((prev) => {
      const next = { ...prev };
      delete next[sectionId];
      return next;
    });
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(restoreSection(meta.cvSectionId));
    }
  };

  const removedSectionKeys = Object.keys(removedSections).filter((k) => removedSections[k]);

  return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? isOnePageCat
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                        : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md"
                      : isMultiPageCat
                        ? "bg-purple-50 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800/70 text-purple-700 dark:text-purple-300 hover:bg-purple-100"
                        : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {category === "Bangladesh CVs"
                    ? "🇧🇩 Bangladesh CVs"
                    : category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Grid of Live Rendered CV Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayedTemplates.map((template) => {
            const isDownloadingThis = downloadingTemplateId === template.id;
            const templateCVData = getTemplateCVData(template, { forPreviewOnly: true });

            const WIZARD_SECTIONS = [
    { id: "personalInfo", label: "Personal Info & Photo", cvSectionId: null },
    { id: "summary", label: "Career Objective / Bio", cvSectionId: "summary" },
    { id: "education", label: "Academic Qualifications", cvSectionId: "education" },
    { id: "experience", label: "Employment History", cvSectionId: "experience" },
    { id: "skills", label: "Key Skills", cvSectionId: "skills" },
    { id: "bdDetails", label: "BD Recruiter Details", cvSectionId: "personalDetails" },
  ];

  const handleRemoveSection = (sectionId) => {
    setRemovedSections((prev) => ({ ...prev, [sectionId]: true }));
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(hideSection(meta.cvSectionId));
    }
    dispatch(
      showToast({
        message: `${meta?.label || "Section"} removed. You can restore it anytime above.`,
        type: "info",
      })
    );
  };

  const handleRestoreSection = (sectionId) => {
    setRemovedSections((prev) => {
      const next = { ...prev };
      delete next[sectionId];
      return next;
    });
    const meta = WIZARD_SECTIONS.find((s) => s.id === sectionId);
    if (meta?.cvSectionId) {
      dispatch(restoreSection(meta.cvSectionId));
    }
  };

  const removedSectionKeys = Object.keys(removedSections).filter((k) => removedSections[k]);

  return (
              <div
                key={template.id}
                className="group bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all flex flex-col"
              >
                {/* Header bar with Template Name & Badges */}
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: template.thumbnailColor }}
                    />
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {template.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                        template.isOnePage !== false
                          ? "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200/60 dark:border-blue-800"
                          : "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200/60 dark:border-purple-800"
                      }`}
                    >
                      {template.isOnePage !== false ? "1-Page" : "Multi-Page"}
                    </span>
                    {template.badge && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200/60 dark:border-emerald-800">
                        {template.badge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Scaled Live Sheet Preview Container */}
                <div
                  className="relative h-[380px] bg-slate-100 dark:bg-slate-950 overflow-hidden flex items-start justify-center pt-3 cursor-pointer group"
                  onClick={() => setFullscreenPreview(template)}
                  title="Click to view full preview"
                >
                  <div
                    id={`preview-sheet-${template.id}`}
                    className="w-[794px] origin-top pointer-events-none select-none transition-transform group-hover:scale-[0.37]"
                    style={{ transform: "scale(0.35)" }}
                  >
                    <RenderCVTemplate cvData={templateCVData} scale={1} />
                  </div>

                  {/* Hover Overlay with Preview Icon */}
                  <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <span className="px-3 py-1.5 rounded-full bg-white/95 text-slate-900 text-xs font-bold shadow-lg flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" /> Preview Fullscreen
                    </span>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 space-y-2 mt-auto">
                  <div className="grid grid-cols-3 gap-1.5">
                    {/* Instant PDF Download */}
                    <button
                      type="button"
                      disabled={isDownloadingThis}
                      onClick={() => handleDownloadPDF(template)}
                      className="w-full flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shadow hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        {isDownloadingThis && downloadType === "pdf"
                          ? "Saving..."
                          : "PDF"}
                      </span>
                    </button>

                    {/* Instant Print A4 */}
                    <button
                      type="button"
                      onClick={() => handlePrintTemplate(template)}
                      className="w-full flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 active:scale-95 transition-all"
                      title="Print hard copy on A4/Letter"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>

                    {/* Instant DOCX Download */}
                    <button
                      type="button"
                      disabled={isDownloadingThis}
                      onClick={() => handleDownloadDOCX(template)}
                      className="w-full flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all disabled:opacity-50"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>
                        {isDownloadingThis && downloadType === "docx"
                          ? "Saving..."
                          : "Word"}
                      </span>
                    </button>
                  </div>

                  {/* Customize in Full Editor */}
                  <button
                    type="button"
                    onClick={() => handleCustomize(template.id)}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition-colors"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Customize & Drag-and-Drop Edit</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Load More Pagination */}
        {wizardVisibleCount < filteredTemplates.length && (
          <div className="flex justify-center pt-6 pb-2">
            <button
              type="button"
              onClick={() => setWizardVisibleCount((prev) => prev + 18)}
              className="px-6 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <span>Show More Templates</span>
              <span className="text-[11px] text-slate-500 font-normal">
                ({displayedTemplates.length} of {filteredTemplates.length} shown)
              </span>
            </button>
          </div>
        )}
      </div>

      {/* 4. Fullscreen Preview Modal */}
      {fullscreenPreview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-fade-in select-none">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[96vh] sm:max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800">
            {/* Header: Title + Close */}
            <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="min-w-0 pr-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">
                  {fullscreenPreview.name}
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {fullscreenPreview.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFullscreenPreview(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Canvas Body: Responsive Scaled A4 Document */}
            <div className="flex-1 overflow-auto p-2 sm:p-6 bg-slate-100 dark:bg-slate-950 flex justify-center items-start">
              <div
                className="shrink-0 origin-top shadow-2xl rounded bg-white my-2"
                style={{
                  width: `${Math.round(794 * previewScaleFactor)}px`,
                  minHeight: `${Math.round(1123 * previewScaleFactor)}px`,
                }}
              >
                <div
                  id="modal-preview-sheet"
                  style={{
                    width: "794px",
                    minHeight: "1123px",
                    transform: `scale(${previewScaleFactor})`,
                    transformOrigin: "top left",
                  }}
                >
                  <RenderCVTemplate
                    cvData={getTemplateCVData(fullscreenPreview, { forPreviewOnly: true })}
                    scale={1}
                  />
                </div>
              </div>
            </div>

            {/* Mobile-Friendly Sticky Bottom Action Bar */}
            <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 shrink-0">
              <button
                type="button"
                disabled={Boolean(downloadingTemplateId)}
                onClick={() => handleDownloadPDF(fullscreenPreview)}
                className="px-3.5 py-2.5 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed active:scale-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {downloadingTemplateId === fullscreenPreview.id && downloadType === "pdf"
                    ? "Generating..."
                    : "Download PDF"}
                </span>
              </button>
              <button
                type="button"
                disabled={Boolean(downloadingTemplateId)}
                onClick={() => handleDownloadDOCX(fullscreenPreview)}
                className="px-3.5 py-2.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-60 disabled:cursor-not-allowed active:scale-95 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {downloadingTemplateId === fullscreenPreview.id && downloadType === "docx"
                    ? "Generating..."
                    : "Download Word"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleCustomize(fullscreenPreview.id)}
                className="col-span-2 sm:col-span-1 px-4 py-2.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" /> <span>Open in Editor</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment & Export Authorization Modal */}
      <PaymentExportModal
        isOpen={paymentModalState.isOpen}
        onClose={() =>
          setPaymentModalState((prev) => ({ ...prev, isOpen: false }))
        }
        exportType={paymentModalState.exportType}
        cvId={paymentModalState.cvId}
        cvTitle={paymentModalState.cvTitle}
        onSuccess={() => {
          const retry = paymentModalState.retryExport;
          setPaymentModalState((prev) => ({ ...prev, isOpen: false }));
          if (typeof retry === "function") {
            retry();
          }
        }}
      />
    </div>
  );
};

export default QuickCVWizard;
