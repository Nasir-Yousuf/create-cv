/**
 * Client-side Heuristic Helpers & Fallback Generators
 * Note: All real AI transformations run strictly server-side via /api/ai endpoints.
 * These client helpers provide instant local fallbacks and 0ms validation for UI badges.
 */

export const PRESET_ROLES = [
  {
    role: "Software Engineer / IT Professional",
    category: "Tech & Engineering",
    keywords: ["Full Stack", "React", "Node.js", "Python", "Cloud Architecture", "Agile"],
    bios: [
      "Results-driven Software Engineer with proven experience developing high-performance web applications and scalable microservices. Passionate about clean code architecture, database optimization, and cross-functional team collaboration to deliver resilient digital products.",
      "Dedicated Full-Stack Developer proficient in modern frontend frameworks and distributed backend systems. Track record of improving system uptime and reducing API response latency while adhering to agile sprint deadlines.",
      "Detail-oriented IT Professional with strong problem-solving skills and a solid academic background in Computer Science. Experienced in architecting RESTful APIs, cloud containerization, and modern CI/CD delivery pipelines."
    ]
  },
  {
    role: "Banking & Financial Analyst",
    category: "Banking & Finance",
    keywords: ["Credit Analysis", "Commercial Banking", "Risk Assessment", "Financial Modeling", "MS Excel"],
    bios: [
      "Ambitious Banking and Finance professional with a strong foundation in credit risk analysis, financial reporting, and portfolio evaluation. Committed to ensuring rigorous compliance with Bangladesh Bank guidelines while optimizing client relationship growth.",
      "Detail-oriented Financial Analyst with expertise in quantitative data analysis, commercial loan underwriting, and variance analysis. Proven ability to synthesize complex fiscal statements into actionable executive insights.",
      "Energetic Banking Officer with solid experience in retail operations, customer portfolio management, and automated ledger balancing. Dedicated to maintaining high accuracy, integrity, and client satisfaction."
    ]
  },
  {
    role: "Fresh University Graduate / Entry Level",
    category: "Freshers / Entry",
    keywords: ["Academic Excellence", "Leadership", "Extracurriculars", "Quick Learner", "Problem Solving"],
    bios: [
      "Motivated and academically distinguished graduate seeking an entry-level position to apply solid theoretical foundations, strong analytical problem-solving skills, and a proactive work ethic within a forward-thinking organization.",
      "Energetic and detail-oriented fresher with demonstrated leadership through student organizations, project coordination, and internships. Eager to contribute fresh perspectives, continuous learning agility, and dependable team support.",
      "Goal-driven university graduate with a solid academic track record and passion for professional excellence. Ready to leverage strong communication, digital literacy, and collaborative abilities to achieve organizational objectives."
    ]
  },
  {
    role: "Corporate Executive & Management",
    category: "Executive",
    keywords: ["Strategic Planning", "P&L Management", "Operational Excellence", "Team Leadership"],
    bios: [
      "Strategic Senior Executive with 8+ years of cross-industry leadership driving revenue growth, operational efficiency, and organizational transformation. Adept at navigating complex market dynamics and scaling high-performing teams.",
      "Accomplished Business Manager with a demonstrated history of optimizing corporate supply chains, stakeholder relationships, and profitability. Combines analytical rigor with visionary human capital management.",
      "Versatile Operations Director experienced in multi-million project governance, resource allocation, and change management. Committed to long-term sustainable enterprise value and client satisfaction."
    ]
  },
  {
    role: "Sales & Marketing Specialist",
    category: "Commercial & Marketing",
    keywords: ["B2B Sales", "Brand Strategy", "Digital Marketing", "Client Acquisition", "CRM"],
    bios: [
      "Dynamic Marketing & Sales Specialist with extensive experience in campaign strategy, lead generation, and B2B client relationship management. Track record of consistently outperforming quarterly revenue targets.",
      "Results-focused Growth Marketer proficient in digital advertising, social media analytics, and customer retention funnels. Skilled at translating market research into compelling brand positioning and measurable ROI.",
      "High-energy Business Development Executive skilled in negotiation, consultative sales, and strategic partnerships. Proven ability to expand market share and drive repeat corporate business."
    ]
  },
  {
    role: "Hotel & Hospitality Management",
    category: "Hospitality & Tourism",
    keywords: ["Front Office", "Guest Relations", "F&B Operations", "Opera PMS", "Revenue Management"],
    bios: [
      "Service-driven Hospitality Management professional with hands-on experience in front office operations, guest satisfaction recovery, and F&B service coordination. Committed to delivering 5-star guest experiences while optimizing occupancy and team efficiency.",
      "Dedicated Hotel Operations Supervisor skilled in reservations, Opera PMS, VIP guest relations, and cross-departmental shift leadership. Proven ability to maintain high service standards and strong TripAdvisor/guest feedback scores.",
      "Hospitality graduate with practical training in hotel front desk, housekeeping standards, and banquet coordination. Eager to contribute warm professionalism, cultural fluency, and operational reliability to a leading hotel brand."
    ]
  },
  {
    role: "ICT Systems & Network Engineer",
    category: "ICT & Infrastructure",
    keywords: ["Cisco / MikroTik", "Windows Server", "Linux", "Active Directory", "Network Security", "SLA"],
    bios: [
      "Reliable ICT Systems & Network Engineer experienced in enterprise LAN/WAN administration, firewall configuration, and server uptime management. Skilled in troubleshooting multi-site connectivity and supporting end-user IT operations.",
      "Detail-oriented ICT Officer with practical expertise in Linux/Windows Server administration, Active Directory, MikroTik/Cisco routing, and backup disaster recovery. Focused on maintaining secure, high-availability infrastructure.",
      "Systems and Network Specialist adept at hardware provisioning, VPN deployment, and IT service desk escalation. Committed to minimizing downtime and enforcing organizational cybersecurity standards."
    ]
  },
  {
    role: "Full-Stack Web Developer",
    category: "Web Development",
    keywords: ["React", "Next.js", "Node.js", "TypeScript", "PostgreSQL", "REST APIs"],
    bios: [
      "Full-Stack Web Developer experienced in building responsive, accessible web applications with React, Node.js, and SQL/NoSQL databases. Focused on clean component architecture, fast page loads, and reliable API integrations.",
      "Frontend-focused Web Developer skilled in modern JavaScript, TypeScript, Tailwind CSS, and state management. Track record of translating product designs into production-ready, cross-browser user interfaces.",
      "Web Application Developer proficient in REST API design, authentication, and cloud deployment workflows. Passionate about writing maintainable code and shipping user-centered web products."
    ]
  },
  {
    role: "Medical & Healthcare Professional",
    category: "Healthcare",
    keywords: ["Patient Care", "Clinical Rotations", "BMDC Registered", "Emergency Medicine", "Diagnostics"],
    bios: [
      "Compassionate, BMDC-registered Medical Officer with robust clinical training across inpatient, emergency, and outpatient departments. Dedicated to evidence-based healthcare delivery, thorough diagnostic assessment, and patient-first care.",
      "Diligent Healthcare Professional committed to high standards of clinical excellence, medical ethics, and empathetic bedside manner. Experienced in interdisciplinary medical team coordination and emergency triage.",
      "Analytical and caring physician with proven capability in patient diagnosis, surgical assistance, and preventive healthcare counseling. Eager to contribute to a premier clinical healthcare institution."
    ]
  }
];

/**
 * Generate fallback bio / summary based on role, education, experience, and skills
 */
export const generateSmartBio = (
  jobTitle = '',
  education = [],
  experience = [],
  rolePreset = null,
  skills = []
) => {
  const title = (jobTitle || '').trim().toLowerCase();

  if (rolePreset && rolePreset.bios) {
    const randomIdx = Math.floor(Math.random() * rolePreset.bios.length);
    return rolePreset.bios[randomIdx];
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const validEdu = (education || []).filter((e) => e?.degree || e?.institution);
  const validExp = (experience || []).filter((x) => x?.jobTitle || x?.company);
  const validSkills = (skills || [])
    .map((s) => (typeof s === 'string' ? s : s?.name))
    .filter(Boolean);

  // If the user has provided real education, experience, or skills, build a personalized bio
  if (validEdu.length > 0 || validExp.length > 0 || validSkills.length > 0) {
    const displayTitle = (jobTitle || '').trim() || validExp[0]?.jobTitle || 'Professional';
    const topEdu = validEdu[0];
    const eduPhrase = topEdu
      ? [topEdu.degree, topEdu.institution ? `from ${topEdu.institution}` : '']
          .filter(Boolean)
          .join(' ')
      : '';
    const topExp = validExp[0];
    const expPhrase = topExp
      ? [topExp.jobTitle, topExp.company ? `at ${topExp.company}` : ''].filter(Boolean).join(' ')
      : '';
    const skillPhrase = validSkills.slice(0, 4).join(', ');

    const templates = [
      [
        `${displayTitle}${eduPhrase ? ` holding ${eduPhrase}` : ''}${expPhrase ? `, with practical experience as ${expPhrase}` : ''}.`,
        skillPhrase ? `Skilled in ${skillPhrase}, with a focus on delivering dependable, high-quality work.` : 'Committed to clear communication, structured problem-solving, and continuous growth.',
      ].join(' '),
      [
        `${expPhrase ? `Experienced ${displayTitle} (${expPhrase})` : `Motivated ${displayTitle}`}${eduPhrase ? ` backed by ${eduPhrase}` : ''}.`,
        skillPhrase ? `Adept at applying ${skillPhrase} to streamline workflows and support team goals.` : 'Focused on operational reliability, teamwork, and measurable results.',
      ].join(' '),
      [
        `Goal-oriented ${displayTitle}${eduPhrase ? ` with a foundation in ${eduPhrase}` : ''}.`,
        expPhrase ? `Brings hands-on background as ${expPhrase}` : 'Ready to contribute fresh energy and disciplined execution',
        skillPhrase ? `alongside core strengths in ${skillPhrase}.` : 'to a collaborative organization.',
      ].join(' '),
    ];

    return pick(templates);
  }

  if (title.includes('hotel') || title.includes('hospitality') || title.includes('front office') || title.includes('concierge') || title.includes('f&b') || title.includes('banquet')) {
    const hosp = PRESET_ROLES.find((r) => r.category === 'Hospitality & Tourism');
    if (hosp) return pick(hosp.bios);
  }

  if (title.includes('ict') || title.includes('network') || title.includes('sysadmin') || title.includes('system admin') || title.includes('cyber')) {
    const ict = PRESET_ROLES.find((r) => r.category === 'ICT & Infrastructure');
    if (ict) return pick(ict.bios);
  }

  if (title.includes('web') || title.includes('frontend') || title.includes('backend') || title.includes('full-stack') || title.includes('full stack')) {
    const web = PRESET_ROLES.find((r) => r.category === 'Web Development');
    if (web) return pick(web.bios);
  }

  if (title.includes('software') || title.includes('developer') || title.includes('engineer') || title.includes('programmer')) {
    return pick(PRESET_ROLES[0].bios);
  }

  if (title.includes('bank') || title.includes('finance') || title.includes('account') || title.includes('audit') || title.includes('credit')) {
    return pick(PRESET_ROLES[1].bios);
  }

  if (title.includes('fresher') || title.includes('graduate') || title.includes('intern') || title.includes('entry')) {
    return pick(PRESET_ROLES[2].bios);
  }

  if (title.includes('director') || title.includes('manager') || title.includes('executive') || title.includes('lead') || title.includes('head')) {
    return pick(PRESET_ROLES[3].bios);
  }

  if (title.includes('market') || title.includes('sales') || title.includes('business development') || title.includes('seo') || title.includes('growth')) {
    return pick(PRESET_ROLES[4].bios);
  }

  if (title.includes('doctor') || title.includes('medical') || title.includes('nurse') || title.includes('clinical') || title.includes('health')) {
    const med = PRESET_ROLES.find((r) => r.category === 'Healthcare');
    if (med) return pick(med.bios);
  }

  const displayTitle = (jobTitle || '').trim() || 'Professional';
  return pick([
    `Adaptable ${displayTitle} focused on delivering dependable results, collaborating effectively across teams, and maintaining high professional standards.`,
    `Proactive ${displayTitle} with strong organizational and problem-solving skills, committed to continuous improvement and quality execution.`,
    `Resourceful ${displayTitle} ready to contribute structured thinking, clear communication, and reliable support to organizational objectives.`,
  ]);
};

/**
 * Enhance single bullet point (rule-based client fallback with [X]% metric placeholder)
 */
export const enhanceBulletPoint = (text, role = '') => {
  if (!text || text.trim().length < 5) {
    return "Coordinated key daily operations and team deliverables, improving service efficiency by [X]% while maintaining high quality standards.";
  }

  const clean = text.trim();
  const prefixes = [
    "Led and coordinated ",
    "Streamlined daily workflows for ",
    "Successfully delivered ",
    "Managed and improved "
  ];

  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  return `${prefix}${clean.charAt(0).toLowerCase() + clean.slice(1)}, achieving measurable improvements in quality and turnaround time.`;
};

/**
 * Instant client-side validation for bullet length and missing info
 */
export const checkBulletLength = (bulletText = '') => {
  const len = (bulletText || '').trim().length;
  if (len === 0) return { status: 'empty', length: 0 };
  if (len > 200) {
    return {
      status: 'too_long',
      length: len,
      warning: `Bullet is ${len} chars. Recruiters prefer concise bullets (<200 chars).`,
    };
  }
  if (len < 25) {
    return {
      status: 'too_short',
      length: len,
      warning: 'Bullet is very short. Consider elaborating with an action verb.',
    };
  }
  return { status: 'optimal', length: len };
};

/**
 * Fast client-side missing info scan
 */
export const detectCVIssuesClient = (cvData = {}) => {
  const issues = [];
  const p = cvData?.personalInfo || {};

  if (!p.email) issues.push({ section: 'Personal Info', message: 'Email address is missing' });
  if (!p.phone) issues.push({ section: 'Personal Info', message: 'Phone number is missing' });
  if (!p.jobTitle) issues.push({ section: 'Personal Info', message: 'Job title / headline is missing' });

  const edu = cvData?.education || [];
  if (edu.length === 0) {
    issues.push({ section: 'Education', message: 'No education entries added' });
  } else {
    edu.forEach((e, idx) => {
      if (!e.degree || !e.institution) {
        issues.push({ section: 'Education', message: `Education #${idx + 1} is missing degree or school name` });
      }
      if (!e.year && !e.graduationYear && !e.startDate && !e.endDate) {
        issues.push({ section: 'Education', message: `Education #${idx + 1} is missing graduation year/dates` });
      }
    });
  }

  const exp = cvData?.experience || [];
  exp.forEach((x, idx) => {
    if (!x.jobTitle) issues.push({ section: 'Experience', message: `Job #${idx + 1} is missing title` });
    if (!x.startDate && !x.year) issues.push({ section: 'Experience', message: `Job #${idx + 1} is missing dates` });

    const bullets = Array.isArray(x.highlights) ? x.highlights : (x.description || '').split('\n').filter(Boolean);
    bullets.forEach((b) => {
      if (b.trim().length > 200) {
        issues.push({
          section: 'Experience',
          type: 'length',
          message: `Bullet in ${x.company || 'Job ' + (idx + 1)} is too long (${b.trim().length} chars > 200)`,
        });
      }
    });
  });

  return issues;
};

export default {
  PRESET_ROLES,
  generateSmartBio,
  enhanceBulletPoint,
  checkBulletLength,
  detectCVIssuesClient,
};
