import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Application } from '../models/Application.js';
import { Company } from '../models/Company.js';
import { Interview } from '../models/Interview.js';
import { Notification } from '../models/Notification.js';
import { Opportunity } from '../models/Opportunity.js';
import { SavedOpportunity } from '../models/SavedOpportunity.js';
import { User } from '../models/User.js';
import { uploadResumeBufferToGridFS } from '../services/gridfsService.js';
import { buildSampleResumePdfBuffer } from './pdfHelper.js';

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

const DEMO_COMPANIES = [
  {
    name: 'CloudPulse Labs (Demo)',
    slug: 'cloudpulse-labs',
    industry: 'Cloud Infrastructure & DevOps',
    location: 'Bengaluru',
    website: 'https://cloudpulse-demo.example.com',
    description: 'Fictional cloud observability platform building distributed telemetry tools and developer dashboards.',
    companySize: '120-250 employees',
    foundedYear: 2021,
    logoInitials: 'CP',
    logoColor: '#2563EB',
  },
  {
    name: 'FinBridge Systems (Demo)',
    slug: 'finbridge-systems',
    industry: 'FinTech & Digital Payments',
    location: 'Gurugram',
    website: 'https://finbridge-demo.example.com',
    description: 'Fictional payments orchestration company creating UPI settlement APIs and fraud analytics workflows.',
    companySize: '200-500 employees',
    foundedYear: 2019,
    logoInitials: 'FB',
    logoColor: '#4F46E5',
  },
  {
    name: 'AetherAI Research (Demo)',
    slug: 'aetherai-research',
    industry: 'Artificial Intelligence',
    location: 'Hyderabad',
    website: 'https://aetherai-demo.example.com',
    description: 'Fictional applied ML studio focused on document extraction, vector search, and NLP systems.',
    companySize: '50-120 employees',
    foundedYear: 2022,
    logoInitials: 'AA',
    logoColor: '#06B6D4',
  },
  {
    name: 'PixelCraft Studio (Demo)',
    slug: 'pixelcraft-studio',
    industry: 'Product Design & SaaS',
    location: 'Pune',
    website: 'https://pixelcraft-demo.example.com',
    description: 'Fictional product design agency crafting accessible enterprise design systems and React portals.',
    companySize: '40-90 employees',
    foundedYear: 2020,
    logoInitials: 'PC',
    logoColor: '#7C3AED',
  },
  {
    name: 'ShieldNet Security (Demo)',
    slug: 'shieldnet-security',
    industry: 'Cybersecurity',
    location: 'Noida',
    website: 'https://shieldnet-demo.example.com',
    description: 'Fictional application security company offering automated API vulnerability scanning and SOC tooling.',
    companySize: '80-150 employees',
    foundedYear: 2020,
    logoInitials: 'SN',
    logoColor: '#0F172A',
  },
  {
    name: 'DataWeave Analytics (Demo)',
    slug: 'dataweave-analytics',
    industry: 'Data Engineering & BI',
    location: 'Mumbai',
    website: 'https://dataweave-demo.example.com',
    description: 'Fictional retail analytics startup building real-time demand forecasting and warehouse pipelines.',
    companySize: '100-200 employees',
    foundedYear: 2018,
    logoInitials: 'DW',
    logoColor: '#059669',
  },
  {
    name: 'SwiftCart Mobility (Demo)',
    slug: 'swiftcart-mobility',
    industry: 'Logistics & Mobility Tech',
    location: 'Delhi NCR',
    website: 'https://swiftcart-demo.example.com',
    description: 'Fictional urban delivery routing platform built with Node.js microservices and Flutter apps.',
    companySize: '250-500 employees',
    foundedYear: 2019,
    logoInitials: 'SC',
    logoColor: '#EA580C',
  },
  {
    name: 'EduSphere Digital (Demo)',
    slug: 'edusphere-digital',
    industry: 'EdTech',
    location: 'Remote',
    website: 'https://edusphere-demo.example.com',
    description: 'Fictional interactive coding platform helping university learners practice full-stack engineering.',
    companySize: '60-120 employees',
    foundedYear: 2021,
    logoInitials: 'ED',
    logoColor: '#2563EB',
  },
  {
    name: 'KubeScale Networks (Demo)',
    slug: 'kubescale-networks',
    industry: 'Cloud Networking',
    location: 'Chennai',
    website: 'https://kubescale-demo.example.com',
    description: 'Fictional edge computing startup automating container orchestration and zero-downtime deployments.',
    companySize: '75-150 employees',
    foundedYear: 2021,
    logoInitials: 'KS',
    logoColor: '#0284C7',
  },
  {
    name: 'AppForge Mobile (Demo)',
    slug: 'appforge-mobile',
    industry: 'Mobile Applications',
    location: 'Bengaluru',
    website: 'https://appforge-demo.example.com',
    description: 'Fictional consumer mobile studio shipping high-performance React Native and Kotlin apps.',
    companySize: '50-100 employees',
    foundedYear: 2022,
    logoInitials: 'AF',
    logoColor: '#DB2777',
  },
  {
    name: 'GrowthMint Media (Demo)',
    slug: 'growthmint-media',
    industry: 'Digital Growth & MarTech',
    location: 'Jaipur',
    website: 'https://growthmint-demo.example.com',
    description: 'Fictional B2B SaaS growth consultancy combining funnel analytics and product marketing.',
    companySize: '30-70 employees',
    foundedYear: 2021,
    logoInitials: 'GM',
    logoColor: '#D97706',
  },
  {
    name: 'NexusCore Enterprise (Demo)',
    slug: 'nexuscore-enterprise',
    industry: 'Enterprise Software',
    location: 'Hyderabad',
    website: 'https://nexuscore-demo.example.com',
    description: 'Fictional ERP & campus workflow software builder supporting academic institutions across India.',
    companySize: '300-600 employees',
    foundedYear: 2017,
    logoInitials: 'NC',
    logoColor: '#4F46E5',
  },
];

const INTERNSHIP_TEMPLATES = [
  ['Full Stack MERN Intern', 'Web Development', ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript'], 28000, 6, 'Hybrid', 7.0],
  ['Frontend React Developer Intern', 'Web Development', ['React', 'Tailwind CSS', 'TypeScript', 'REST APIs'], 24000, 4, 'Remote', 6.5],
  ['Backend Node.js Engineering Intern', 'Software Development', ['Node.js', 'Express', 'MongoDB', 'Redis', 'JWT'], 32000, 6, 'On-site', 7.2],
  ['Software Engineering Intern (SDE)', 'Software Development', ['JavaScript', 'Data Structures', 'SQL', 'Git', 'Node.js'], 35000, 6, 'Hybrid', 7.5],
  ['Data Science & Modeling Intern', 'Data Science', ['Python', 'Pandas', 'Scikit-Learn', 'SQL', 'Statistics'], 30000, 6, 'Hybrid', 7.5],
  ['Machine Learning Research Intern', 'Machine Learning', ['Python', 'PyTorch', 'NumPy', 'NLP', 'TensorFlow'], 38000, 6, 'On-site', 8.0],
  ['Generative AI & RAG Intern', 'Artificial Intelligence', ['Python', 'APIs', 'Vector DB', 'Prompt Engineering', 'FastAPI'], 40000, 4, 'Remote', 7.5],
  ['Cybersecurity Analyst Intern', 'Cybersecurity', ['OWASP', 'Linux', 'Networking', 'Burp Suite', 'Python'], 26000, 6, 'On-site', 7.0],
  ['Cloud & DevOps Intern', 'Cloud Computing', ['Docker', 'Linux', 'AWS', 'CI/CD', 'Kubernetes'], 30000, 6, 'Hybrid', 7.0],
  ['UI/UX Product Design Intern', 'UI/UX Design', ['Figma', 'Wireframing', 'Design Systems', 'Prototyping'], 22000, 3, 'Remote', 6.0],
  ['React Native Mobile Intern', 'Mobile Development', ['React Native', 'JavaScript', 'REST APIs', 'Firebase'], 27000, 6, 'Hybrid', 6.8],
  ['Business & Data Analytics Intern', 'Data Analytics', ['SQL', 'Excel', 'Power BI', 'Python', 'Tableau'], 23000, 4, 'Remote', 6.5],
  ['Growth & Product Marketing Intern', 'Marketing', ['SEO', 'Content Strategy', 'Google Analytics', 'Copywriting'], 18000, 3, 'Remote', 6.0],
  ['Enterprise Business Development Intern', 'Business Development', ['CRM', 'B2B Outreach', 'Communication', 'Market Research'], 20000, 4, 'Hybrid', 6.0],
  ['API Platform Engineering Intern', 'Software Development', ['Node.js', 'GraphQL', 'MongoDB', 'Docker', 'Testing'], 34000, 6, 'Hybrid', 7.3],
  ['QA & Test Automation Intern', 'Software Development', ['Vitest', 'Playwright', 'JavaScript', 'Postman', 'CI/CD'], 22000, 4, 'Remote', 6.5],
  ['Android Kotlin Developer Intern', 'Mobile Development', ['Kotlin', 'Jetpack Compose', 'REST APIs', 'Git'], 28000, 6, 'On-site', 7.0],
  ['MLOps & Model Serving Intern', 'Machine Learning', ['Python', 'Docker', 'FastAPI', 'Monitoring', 'Linux'], 36000, 6, 'Hybrid', 7.5],
  ['Cloud Security Engineering Intern', 'Cybersecurity', ['AWS IAM', 'Docker', 'Terraform', 'Security Auditing'], 32000, 6, 'Hybrid', 7.2],
  ['Product UI Engineering Intern', 'Web Development', ['React', 'CSS', 'Accessibility', 'Framer Motion', 'Vite'], 25000, 5, 'Remote', 6.5],
];

const PLACEMENT_TEMPLATES = [
  ['Associate Software Engineer', 'Software Development', ['JavaScript', 'Node.js', 'MongoDB', 'DSA', 'System Design'], 9.5, 'On-site', 7.5],
  ['Junior Full Stack Developer (MERN)', 'Web Development', ['React', 'Express', 'MongoDB', 'Tailwind CSS', 'Git'], 8.2, 'Hybrid', 7.0],
  ['Graduate Data Scientist', 'Data Science', ['Python', 'SQL', 'Machine Learning', 'Statistics'], 11.0, 'On-site', 7.8],
  ['Associate AI Engineer', 'Artificial Intelligence', ['Python', 'PyTorch', 'NLP', 'REST APIs'], 12.5, 'Hybrid', 8.0],
  ['Junior Cloud Infrastructure Engineer', 'Cloud Computing', ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD'], 9.0, 'Hybrid', 7.2],
  ['Application Security Engineer', 'Cybersecurity', ['OWASP', 'Node.js', 'Penetration Testing', 'Linux'], 10.5, 'On-site', 7.3],
  ['Associate Product Designer', 'UI/UX Design', ['Figma', 'Design Systems', 'User Research', 'Accessibility'], 7.5, 'Hybrid', 6.5],
  ['Graduate Mobile App Engineer', 'Mobile Development', ['React Native', 'Kotlin', 'TypeScript', 'Firebase'], 8.8, 'On-site', 7.0],
  ['Data Analytics Engineer', 'Data Analytics', ['SQL', 'Python', 'Power BI', 'ETL Pipelines'], 7.8, 'Remote', 6.8],
  ['Graduate Backend Platform Engineer', 'Software Development', ['Node.js', 'GraphQL', 'MongoDB', 'Microservices'], 10.0, 'Hybrid', 7.5],
  ['Machine Learning Engineer I', 'Machine Learning', ['Python', 'TensorFlow', 'Scikit-Learn', 'FastAPI'], 13.0, 'On-site', 8.0],
  ['Frontend Systems Engineer', 'Web Development', ['React', 'TypeScript', 'Vite', 'Performance'], 8.5, 'Remote', 7.0],
  ['Junior Site Reliability Engineer', 'Cloud Computing', ['Docker', 'Monitoring', 'Linux', 'Bash', 'AWS'], 9.2, 'Hybrid', 7.2],
  ['Business Systems Analyst', 'Business Development', ['SQL', 'Product Analytics', 'Communication', 'CRM'], 6.8, 'Hybrid', 6.5],
  ['Growth Technology Specialist', 'Marketing', ['Analytics', 'SEO', 'JavaScript', 'A/B Testing'], 6.5, 'Remote', 6.0],
];

const DEMO_STUDENTS = [
  { name: 'Aarav Sharma', email: 'aarav.demo@interntrack.edu', rollNumber: 'CS2025001', branch: 'CSE', academicYear: '2nd Year', graduationYear: 2027, cgpa: 8.8, skills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'Tailwind CSS'], preferredRoles: ['Web Development', 'Software Development'], preferredLocations: ['Bengaluru', 'Remote', 'Noida'], workModePreference: 'Hybrid' },
  { name: 'Diya Patel', email: 'diya.demo@interntrack.edu', rollNumber: 'CS2025002', branch: 'CSE', academicYear: '3rd Year', graduationYear: 2026, cgpa: 9.1, skills: ['Python', 'PyTorch', 'Scikit-Learn', 'SQL', 'FastAPI'], preferredRoles: ['Machine Learning', 'Artificial Intelligence', 'Data Science'], preferredLocations: ['Hyderabad', 'Bengaluru'], workModePreference: 'On-site' },
  { name: 'Rohan Kulkarni', email: 'rohan.demo@interntrack.edu', rollNumber: 'IT2025003', branch: 'IT', academicYear: '3rd Year', graduationYear: 2026, cgpa: 8.2, skills: ['React', 'TypeScript', 'Node.js', 'Docker', 'AWS'], preferredRoles: ['Software Development', 'Cloud Computing'], preferredLocations: ['Pune', 'Remote'], workModePreference: 'Remote' },
  { name: 'Ananya Verma', email: 'ananya.demo@interntrack.edu', rollNumber: 'CS2025004', branch: 'CSE', academicYear: '2nd Year', graduationYear: 2027, cgpa: 8.5, skills: ['Figma', 'React', 'CSS', 'Design Systems', 'Prototyping'], preferredRoles: ['UI/UX Design', 'Web Development'], preferredLocations: ['Pune', 'Remote'], workModePreference: 'Remote' },
  { name: 'Kabir Mehta', email: 'kabir.demo@interntrack.edu', rollNumber: 'EC2025005', branch: 'ECE', academicYear: '4th Year', graduationYear: 2026, cgpa: 7.9, skills: ['Linux', 'Networking', 'OWASP', 'Python', 'Docker'], preferredRoles: ['Cybersecurity', 'Cloud Computing'], preferredLocations: ['Noida', 'Gurugram'], workModePreference: 'On-site' },
  { name: 'Sneha Nair', email: 'sneha.demo@interntrack.edu', rollNumber: 'AD2025006', branch: 'AI & DS', academicYear: '3rd Year', graduationYear: 2026, cgpa: 8.9, skills: ['Python', 'Pandas', 'SQL', 'Power BI', 'Tableau'], preferredRoles: ['Data Analytics', 'Data Science'], preferredLocations: ['Mumbai', 'Bengaluru'], workModePreference: 'Hybrid' },
  { name: 'Vivaan Gupta', email: 'vivaan.demo@interntrack.edu', rollNumber: 'CS2025007', branch: 'CSE', academicYear: '3rd Year', graduationYear: 2026, cgpa: 7.6, skills: ['React Native', 'JavaScript', 'Firebase', 'REST APIs'], preferredRoles: ['Mobile Development', 'Web Development'], preferredLocations: ['Bengaluru', 'Delhi NCR'], workModePreference: 'Hybrid' },
  { name: 'Meera Iyer', email: 'meera.demo@interntrack.edu', rollNumber: 'IT2025008', branch: 'IT', academicYear: '2nd Year', graduationYear: 2028, cgpa: 8.4, skills: ['JavaScript', 'HTML', 'CSS', 'React', 'Git'], preferredRoles: ['Web Development'], preferredLocations: ['Remote', 'Chennai'], workModePreference: 'Remote' },
  { name: 'Aditya Joshi', email: 'aditya.demo@interntrack.edu', rollNumber: 'CS2025009', branch: 'CSE', academicYear: '4th Year', graduationYear: 2026, cgpa: 9.2, skills: ['Node.js', 'GraphQL', 'MongoDB', 'DSA', 'System Design', 'Redis'], preferredRoles: ['Software Development', 'Web Development'], preferredLocations: ['Bengaluru', 'Hyderabad'], workModePreference: 'Any' },
  { name: 'Ishita Roy', email: 'ishita.demo@interntrack.edu', rollNumber: 'AD2025010', branch: 'AI & DS', academicYear: '3rd Year', graduationYear: 2026, cgpa: 8.1, skills: ['Python', 'NLP', 'TensorFlow', 'APIs', 'Vector DB'], preferredRoles: ['Artificial Intelligence', 'Machine Learning'], preferredLocations: ['Hyderabad', 'Remote'], workModePreference: 'Remote' },
  { name: 'Siddharth Rao', email: 'siddharth.demo@interntrack.edu', rollNumber: 'EC2025011', branch: 'ECE', academicYear: '3rd Year', graduationYear: 2027, cgpa: 7.4, skills: ['Kotlin', 'Jetpack Compose', 'Git', 'REST APIs'], preferredRoles: ['Mobile Development'], preferredLocations: ['Bengaluru', 'Chennai'], workModePreference: 'On-site' },
  { name: 'Neha Bansal', email: 'neha.demo@interntrack.edu', rollNumber: 'IT2025012', branch: 'IT', academicYear: '2nd Year', graduationYear: 2027, cgpa: 7.8, skills: ['SEO', 'Google Analytics', 'CRM', 'Content Strategy'], preferredRoles: ['Marketing', 'Business Development'], preferredLocations: ['Jaipur', 'Remote'], workModePreference: 'Remote' },
  { name: 'Harsh Vardhan', email: 'harsh.demo@interntrack.edu', rollNumber: 'CS2025013', branch: 'CSE', academicYear: '4th Year', graduationYear: 2026, cgpa: 8.0, skills: ['Docker', 'Kubernetes', 'Linux', 'CI/CD', 'AWS'], preferredRoles: ['Cloud Computing', 'Software Development'], preferredLocations: ['Chennai', 'Bengaluru'], workModePreference: 'Hybrid' },
  { name: 'Tanvi Deshmukh', email: 'tanvi.demo@interntrack.edu', rollNumber: 'CS2025014', branch: 'CSE', academicYear: '3rd Year', graduationYear: 2027, cgpa: 8.6, skills: ['Vitest', 'Playwright', 'JavaScript', 'Postman', 'React'], preferredRoles: ['Software Development', 'Web Development'], preferredLocations: ['Pune', 'Remote'], workModePreference: 'Remote' },
  { name: 'Pranav Menon', email: 'pranav.demo@interntrack.edu', rollNumber: 'IT2025015', branch: 'IT', academicYear: '4th Year', graduationYear: 2026, cgpa: 7.2, skills: ['SQL', 'Excel', 'Python', 'CRM', 'Market Research'], preferredRoles: ['Data Analytics', 'Business Development'], preferredLocations: ['Mumbai', 'Gurugram'], workModePreference: 'Hybrid' },
];

export async function runSeed() {
  await connectDatabase();

  // 1. Seed Administrator safely from environment configuration (never hardcode admin password)
  const adminPasswordRaw =
    env.ADMIN_PASSWORD || crypto.randomBytes(14).toString('base64url');
  let adminUser = await User.findOne({ role: 'admin' });
  if (!adminUser) {
    const passwordHash = await bcrypt.hash(adminPasswordRaw, 10);
    adminUser = await User.create({
      name: 'Placement Cell Administrator',
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      role: 'admin',
      isActive: true,
    });
    if (!env.ADMIN_PASSWORD) {
      console.log(
        `[Seed] Provisioned admin (${adminUser.email}). Set ADMIN_PASSWORD in .env to specify a custom password.`
      );
    }
  }

  // 2. Seed 12 Fictional Companies idempotently
  const companies = [];
  for (const companyData of DEMO_COMPANIES) {
    const doc = await Company.findOneAndUpdate(
      { slug: companyData.slug },
      { $setOnInsert: companyData },
      { upsert: true, new: true }
    );
    companies.push(doc);
  }

  // 3. Seed 40 Fictional Internship Opportunities (20 templates x 2 rotating company variations)
  const opportunities = [];
  for (let i = 0; i < 40; i += 1) {
    const template = INTERNSHIP_TEMPLATES[i % INTERNSHIP_TEMPLATES.length];
    const company = companies[(i * 3 + Math.floor(i / 10)) % companies.length];
    const [baseTitle, category, requiredSkills, baseStipend, durationMonths, workMode, minCgpa] = template;
    const title = i >= 20 ? `${baseTitle} — Cohort II` : baseTitle;
    const stipendMonthly = baseStipend + (i % 4) * 2000;

    const existing = await Opportunity.findOne({
      title,
      company: company._id,
      opportunityType: 'Internship',
    });

    if (existing) {
      opportunities.push(existing);
    } else {
      const created = await Opportunity.create({
        title,
        company: company._id,
        companyName: company.name,
        opportunityType: 'Internship',
        category,
        description: `Demonstration listing: Join ${company.name} as a ${title} working closely with product engineering mentors on production-grade modules, code reviews, and sprint demos.`,
        responsibilities: [
          'Collaborate with engineering mentors during agile sprints',
          'Write clean, tested, and well-documented code modules',
          'Participate in code reviews and architecture walkthroughs',
        ],
        requiredSkills,
        location: workMode === 'Remote' ? 'Remote' : company.location === 'Remote' ? 'Bengaluru' : company.location,
        workMode,
        employmentType: i % 5 === 0 ? 'Part-time' : 'Full-time',
        durationMonths,
        stipendMonthly,
        salaryPackageLpa: 0,
        minCgpa,
        eligibleBranches: ['CSE', 'IT', 'ECE', 'AI & DS'],
        eligibleGraduationYears: [2026, 2027, 2028],
        positions: (i % 4) + 2,
        deadline: daysFromNow(14 + ((i * 3) % 45)),
        status: 'Open',
        isFeatured: i < 6,
        createdBy: adminUser._id,
      });
      opportunities.push(created);
    }
  }

  // 4. Seed 15 Fictional Placement Drives
  const placementDrives = [];
  for (let i = 0; i < 15; i += 1) {
    const template = PLACEMENT_TEMPLATES[i % PLACEMENT_TEMPLATES.length];
    const company = companies[(i * 5) % companies.length];
    const [title, category, requiredSkills, salaryPackageLpa, workMode, minCgpa] = template;

    const existing = await Opportunity.findOne({
      title,
      company: company._id,
      opportunityType: 'Placement',
    });

    if (existing) {
      placementDrives.push(existing);
    } else {
      const created = await Opportunity.create({
        title,
        company: company._id,
        companyName: company.name,
        opportunityType: 'Placement',
        category,
        description: `Demonstration campus placement drive by ${company.name} for graduating engineering students seeking full-time ${title} roles.`,
        responsibilities: [
          'Design scalable services and responsive user interfaces',
          'Contribute across the software delivery lifecycle from specs to deployment',
          'Collaborate across QA, DevOps, and product teams',
        ],
        requiredSkills,
        location: workMode === 'Remote' ? 'Remote' : company.location === 'Remote' ? 'Hyderabad' : company.location,
        workMode,
        employmentType: 'Full-time',
        durationMonths: 12,
        stipendMonthly: 0,
        salaryPackageLpa,
        minCgpa,
        eligibleBranches: ['CSE', 'IT', 'ECE', 'AI & DS'],
        eligibleGraduationYears: [2026, 2027],
        positions: (i % 5) + 2,
        deadline: daysFromNow(18 + ((i * 4) % 40)),
        status: 'Open',
        isFeatured: i < 3,
        createdBy: adminUser._id,
      });
      placementDrives.push(created);
    }
  }

  // 5. Seed 15 Fictional Student Profiles + GridFS sample PDF resumes
  const demoStudentPassword = process.env.DEMO_STUDENT_PASSWORD || 'Student@1234';
  const studentPasswordHash = await bcrypt.hash(demoStudentPassword, 10);
  const seededStudents = [];

  for (const s of DEMO_STUDENTS) {
    let student = await User.findOne({ email: s.email });
    if (!student) {
      student = await User.create({
        ...s,
        passwordHash: studentPasswordHash,
        role: 'student',
        bio: 'Demonstration student profile exploring full-stack and placement opportunities.',
        githubUrl: `https://github.com/demo-${s.rollNumber.toLowerCase()}`,
        linkedinUrl: `https://linkedin.com/in/demo-${s.rollNumber.toLowerCase()}`,
        isActive: true,
      });
    }

    if (!student.resumes || student.resumes.length === 0) {
      const pdfBuf = buildSampleResumePdfBuffer({
        studentName: student.name,
        email: student.email,
        rollNumber: student.rollNumber,
        branch: student.branch,
        skills: student.skills,
      });
      const filename = `${student.rollNumber}_Resume.pdf`;
      const stored = await uploadResumeBufferToGridFS({
        buffer: pdfBuf,
        filename,
        metadata: { studentId: String(student._id), demoSeed: true },
      });
      student.resumes.push({
        fileId: stored.fileId,
        filename: stored.filename,
        originalName: filename,
        sizeBytes: stored.sizeBytes,
        isDefault: true,
      });
      await student.save();
    }
    seededStudents.push(student);
  }

  // 6. Seed Sample Applications across all 7 statuses + Interviews + Notifications + Saved items
  const allListings = [...opportunities, ...placementDrives];
  const sampleStatuses = [
    'Applied',
    'Under Review',
    'Shortlisted',
    'Interview Scheduled',
    'Selected',
    'Rejected',
    'Withdrawn',
  ];

  const existingAppsCount = await Application.countDocuments();
  if (existingAppsCount === 0 && seededStudents.length >= 6 && allListings.length >= 12) {
    for (let i = 0; i < 21; i += 1) {
      const student = seededStudents[i % seededStudents.length];
      const opp = allListings[(i * 2) % allListings.length];
      const status = sampleStatuses[i % sampleStatuses.length];
      const resume = student.resumes[0];

      const exists = await Application.findOne({ student: student._id, opportunity: opp._id }).lean();
      if (exists || !resume) continue;

      const history = [
        {
          status: 'Applied',
          note: 'Application submitted via InternTrack.',
          updatedBy: student._id,
          updatedAt: daysFromNow(-6),
        },
      ];
      if (status !== 'Applied') {
        history.push({
          status,
          note: `Demo workflow state: ${status}`,
          updatedBy: adminUser._id,
          updatedAt: daysFromNow(-2),
        });
      }

      const app = await Application.create({
        student: student._id,
        opportunity: opp._id,
        company: opp.company,
        resumeFileId: resume.fileId,
        resumeFilename: resume.filename,
        coverLetter: `I am enthusiastic about applying for the ${opp.title} position at ${opp.companyName}. My background in ${student.skills.slice(0, 3).join(', ')} aligns closely with this opportunity.`,
        status,
        statusHistory: history,
        eligibilitySnapshot: {
          cgpa: student.cgpa,
          branch: student.branch,
          graduationYear: student.graduationYear,
          met: true,
        },
      });

      if (status === 'Interview Scheduled') {
        const interviewDate = daysFromNow(3 + (i % 5));
        await Interview.create({
          application: app._id,
          student: student._id,
          opportunity: opp._id,
          company: opp.company,
          scheduledAt: interviewDate,
          durationMinutes: 45,
          mode: i % 2 === 0 ? 'Online' : 'In-Person',
          meetingLinkOrVenue:
            i % 2 === 0
              ? 'https://meet.example.com/interntrack-demo-room'
              : 'Placement Cell Interview Room 2',
          instructions: 'Keep your project portfolio and academic resume ready for discussion.',
          status: 'Scheduled',
          scheduledBy: adminUser._id,
        });
      }

      await Notification.create({
        recipient: student._id,
        type: status === 'Selected' ? 'application_selected' : status === 'Interview Scheduled' ? 'interview_scheduled' : 'application_submitted',
        title: `${opp.title} — ${status}`,
        message: `Update on your ${opp.companyName} application: current status is "${status}".`,
        link: `/student/applications/${app._id}`,
        dedupeKey: `seed_notif_${app._id}`,
      });
    }

    // Add a couple of saved opportunities for the primary demo student
    for (let j = 0; j < 3; j += 1) {
      await SavedOpportunity.findOneAndUpdate(
        { student: seededStudents[0]._id, opportunity: opportunities[j + 1]._id },
        { student: seededStudents[0]._id, opportunity: opportunities[j + 1]._id },
        { upsert: true }
      );
    }

    await ActivityLog.create({
      actor: adminUser._id,
      actorName: adminUser.name,
      actorRole: 'admin',
      action: 'DEMO_SEED_COMPLETED',
      entityType: 'System',
      details: 'Populated 12 companies, 40 internships, 15 placement drives, and 15 demo students.',
    });
  }

  console.log(
    `[Seed] Complete: ${companies.length} companies, ${opportunities.length} internships, ${placementDrives.length} placement drives, ${seededStudents.length} students.`
  );
}

if (process.argv[1]?.endsWith('seed.js')) {
  runSeed()
    .then(async () => {
      await disconnectDatabase();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[Seed] Failed:', err);
      await disconnectDatabase();
      process.exit(1);
    });
}
