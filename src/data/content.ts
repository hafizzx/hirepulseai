import { FooterDoc, PricingPlan, TestimonialItem } from '../types';

export const BRAND_NAME = 'HirePulse AI';

export const CONTACT_INFO = {
  phoneDisplay: '+92 325 4135128',
  phoneHref: 'tel:+923254135128',
  email: 'karnalhafizabdullah@gmail.com',
  emailHref: 'mailto:karnalhafizabdullah@gmail.com',
  address: 'DHA Y Block, Lahore Cantt',
};

export const STEPS = [
  {
    number: '01',
    title: 'Add Job Description',
    description:
      'Enter the job role, requirements, and key skills. Our system understands exactly what you are looking for.',
  },
  {
    number: '02',
    title: 'Upload CVs',
    description:
      'Drop in all the CVs you have received. Our AI reads and analyzes every single one in minutes.',
  },
  {
    number: '03',
    title: 'Get Instant Results',
    description:
      'See a ranked list of candidates with a match percentage and AI reasoning explaining each score. Your shortlist is ready.',
  },
];

export const IMPACT_METRICS = [
  {
    number: '01',
    value: '95%',
    title: 'Reduction in Recruiter Cost',
    description: 'Cut screening effort and operational cost by automating shortlisting.',
  },
  {
    number: '02',
    value: '10X',
    title: 'Recruiter Productivity',
    description: 'Recruiters spend time interviewing — not manually reading CVs.',
  },
  {
    number: '03',
    value: '95%',
    title: 'More CVs Screened',
    description: 'Handle larger applicant pools without slowing down your hiring.',
  },
];

export const COMPARISON_ROWS = [
  {
    metric: 'Time / CV Screened',
    shortlister: '~20-30 Sec',
    human: '8-10 Min',
  },
  {
    metric: 'Cost / CV Screened',
    shortlister: '~Rs. 10',
    human: '~Rs. 75',
  },
  {
    metric: 'Scalability',
    shortlister: 'Unlimited',
    human: 'Limited',
  },
  {
    metric: 'Consistency',
    shortlister: '100%',
    human: 'Variable',
  },
];

export const AUDIENCE_SEGMENTS = [
  {
    title: 'Large Enterprises',
    description: 'Bring AI precision into high-volume hiring pipelines while maintaining compliance.',
    outcome: 'Fill roles in days, not weeks',
    span: 'lg:col-span-2',
  },
  {
    title: 'Recruitment Agencies',
    description: 'Handle more clients simultaneously without hiring additional recruiters.',
    outcome: 'More client capacity',
    span: 'lg:col-span-1',
  },
  {
    title: 'BPOs & Call Centers',
    description: 'Screen hundreds of candidates daily and instantly fill your positions.',
    outcome: 'High-volume screening',
    span: 'lg:col-span-1',
  },
  {
    title: 'HR Teams',
    description: 'Free up your schedule and fill roles faster with automated screening.',
    outcome: 'Fill more positions per month',
    span: 'lg:col-span-2',
  },
  {
    title: 'Freelance Recruiters',
    description: 'Work smarter, not longer. Shortlist in seconds and grow client capacity without burnout.',
    outcome: 'Multiply your income',
    span: 'lg:col-span-1',
  },
  {
    title: 'Startups',
    description: 'Scale hiring efficiency even with limited resources and tight deadlines.',
    outcome: 'Launch in minutes',
    span: 'lg:col-span-2',
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free-trial',
    name: 'Free Trial',
    monthlyPricePkr: 0,
    cvsLimit: 'Screen 25 CVs',
    cvNumeric: 25,
    jobsLimit: '2 Active Jobs',
    validity: '7 Days Validity',
    ctaLabel: 'Start Free',
    perCvCostLabel: 'Free evaluation',
  },
  {
    id: 'starter',
    name: 'Starter',
    monthlyPricePkr: 2499,
    cvsLimit: 'Screen 1,000 CVs',
    cvNumeric: 1000,
    jobsLimit: 'Unlimited Jobs',
    validity: '30 Days Validity',
    ctaLabel: 'Get Started',
    perCvCostLabel: 'Rs. 2.50 / CV',
  },
  {
    id: 'agency',
    name: 'Agency',
    monthlyPricePkr: 9999,
    cvsLimit: 'Screen 5,000 CVs',
    cvNumeric: 5000,
    jobsLimit: 'Unlimited Jobs',
    validity: '30 Days Validity',
    ctaLabel: 'Get Started',
    featured: true,
    highlightNote: 'Most Popular',
    perCvCostLabel: 'Rs. 2.00 / CV',
  },
  {
    id: 'agency-pro',
    name: 'Agency Pro',
    monthlyPricePkr: 19999,
    cvsLimit: 'Screen 10,000 CVs',
    cvNumeric: 10000,
    jobsLimit: 'Unlimited Jobs',
    validity: '30 Days Validity',
    ctaLabel: 'Get Started',
    perCvCostLabel: 'Rs. 2.00 / CV',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    name: 'Ahsan Akbar',
    role: 'Technical Project Manager @ Ezdhr',
    language: 'Roman Urdu',
    quote:
      'Sach bolun toh HirePulse AI ki performance ne kaafi impress kiya hai. Evaluations bilkul accurate aur to-the-point hoti hain, aur manual screening mein jo ghante zaya hote thay woh ab minutes mein ho jata hai.',
    avatar: '/src/assets/images/avatar_ahsan_1798374083645.jpg',
    initials: 'AA',
  },
  {
    name: 'Aamin Bin Ameen',
    role: 'Talent Acquisition Specialist',
    language: 'English',
    quote:
      'After 4.5 years in technical and non-technical hiring, this CV shortlisting tool genuinely impressed me. Been using it for a month now, and the accuracy of shortlisted candidates is consistently on point. It cuts down a huge amount of manual screening effort.',
    avatar: '/src/assets/images/avatar_aamin_1798374084133.jpg',
    initials: 'AB',
  },
  {
    name: 'Ghania',
    role: 'HR & Technical Recruiter, Big Byte Insights',
    language: 'Roman Urdu',
    quote:
      'Mujhe HirePulse AI use karke bohat acha laga. Har candidate ka match score aur reason bilkul clear milta hai, main zaroor baqi recruiters ko bhi recommend karungi.',
    avatar: '/src/assets/images/avatar_ghania_1798374084545.jpg',
    initials: 'GH',
  },
  {
    name: 'Iftikhar Mirza',
    role: 'Owner, Mirza Manpower Services',
    language: 'English',
    quote:
      "After 17 years in the recruitment industry, I know firsthand how time-consuming manual shortlisting can be. I tested HirePulse AI across multiple job categories and the results were consistently impressive. I strongly recommend it to HR teams, agencies, and freelance recruiters.",
    avatar: '/src/assets/images/avatar_iftikhar_1798374083794.jpg',
    initials: 'IM',
  },
];

export const FOOTER_SECTIONS: Record<string, FooterDoc[]> = {
  Company: [
    {
      label: 'About Us',
      category: 'Company',
      title: 'About HirePulse AI',
      summary:
        'Based in DHA Y Block, Lahore Cantt, HirePulse AI builds practical AI recruitment software that removes repetitive manual CV triage so HR teams and agencies can focus on real human interviews.',
      highlights: [
        'Trusted by technical hiring managers, HR teams, and recruitment agencies.',
        'Designed for both high-volume hiring surges and specialized technical roles.',
        'Transparent pricing in PKR with instant self-serve onboarding.',
      ],
    },
    {
      label: 'Blog',
      category: 'Company',
      title: 'Hiring Insights & Playbooks',
      summary:
        'Actionable benchmarks, structured interview templates, and high-volume screening guides written for modern talent acquisition teams.',
      highlights: [
        'How to cut time-to-shortlist from 10 days to under 30 minutes.',
        'Designing bias-reduced screening rubrics for technical and BPO roles.',
        'Calculating the true monthly cost of manual CV review.',
      ],
    },
    {
      label: 'Live Screener',
      category: 'Company',
      title: 'Live AI CV Screening Workbench',
      summary:
        'Paste your own job description and candidate CVs directly on this page to get ranked match scores, gap analysis, and interview questions.',
      highlights: [
        'Zero credit card required to start.',
        'Export ranked shortlists to CSV in one click.',
        `Direct support via ${CONTACT_INFO.phoneDisplay}.`,
      ],
    },
    {
      label: 'How It Works',
      category: 'Company',
      title: '3-Step Screening Workflow',
      summary:
        'Move from raw inbox applications to an interview-ready shortlist in three predictable steps: Add Job Description, Upload CVs, and Get Instant Results.',
      highlights: [
        'Automated skill, experience, and domain extraction from every role.',
        'Consistent 0–100% match scoring across hundreds of profiles.',
        'Human-readable rationale accompanying every single candidate score.',
      ],
    },
  ],
  Product: [
    {
      label: 'Applicant Screening',
      category: 'Product',
      title: 'Automated Applicant Screening',
      summary: 'Evaluate every incoming applicant objectively against role criteria without skipping resumes during peak hiring windows.',
      highlights: ['Consistent scoring criteria', 'Eliminates manual fatigue', 'Instant shortlist tiers'],
    },
    {
      label: 'AI Resume Screening',
      category: 'Product',
      title: 'AI Resume Screening',
      summary: 'Context-aware analysis that understands job titles, career progression, and transferable skills — not just rigid keyword matching.',
      highlights: ['Semantic skill matching', 'Detects missing requirements', 'Handles diverse CV layouts'],
    },
    {
      label: 'Candidate Match Score',
      category: 'Product',
      title: 'Candidate Match Score',
      summary: 'Every candidate receives a clear percentage score paired with an explicit recommendation tier and factual justification.',
      highlights: ['Strong Match, Shortlist, Review, or Not Recommended', 'Evidence-backed explanations', 'Easy side-by-side sorting'],
    },
    {
      label: 'Technical CV Screening',
      category: 'Product',
      title: 'Technical CV Screening',
      summary: 'Verify stacks, frameworks, architectures, and project depth for software, DevOps, QA, and data engineering roles.',
      highlights: ['Stack-level gap analysis', 'Seniority verification', 'Tailored technical interview prompts'],
    },
    {
      label: 'Bulk Resume Screening',
      category: 'Product',
      title: 'Bulk Resume Screening',
      summary: 'Upload hundreds or thousands of applications in a single hiring cycle and get ranked shortlists in minutes.',
      highlights: ['Scales up to 10,000 CVs/month on Agency Pro', 'Predictable per-CV economics', 'Zero slowdown under peak load'],
    },
    {
      label: 'Candidate Ranking',
      category: 'Product',
      title: 'Candidate Ranking',
      summary: 'Automatically orders your talent pool from strongest fit to weakest fit so recruiters call top talent first.',
      highlights: ['Fast-tracks top 10% applicants', 'Prevents losing strong candidates to delays', 'One-click shortlist bookmarking'],
    },
    {
      label: 'Job Description Analysis',
      category: 'Product',
      title: 'Job Description Analysis',
      summary: 'Automatically extracts role title, minimum experience, must-have skills, and nice-to-have criteria from raw JD text.',
      highlights: ['One-click JD parser built into our workbench', 'Editable priority skills', 'Cleaner intake calibration'],
    },
    {
      label: 'ATS vs HirePulse AI',
      category: 'Product',
      title: 'ATS vs HirePulse AI',
      summary: 'An ATS stores CVs; HirePulse AI actually reads, evaluates, ranks, and justifies every applicant before your team picks up the phone.',
      highlights: ['Works alongside any existing ATS or email inbox', 'No complex enterprise migration required', 'Immediate ROI from day one'],
    },
  ],
  Solutions: [
    {
      label: 'For Recruitment Agencies',
      category: 'Solutions',
      title: 'For Recruitment Agencies',
      summary: 'Submit stronger shortlists to more clients simultaneously without expanding recruiter headcount.',
      highlights: ['Higher placement velocity', 'Client-ready scoring summaries', 'Agency & Agency Pro tiers available'],
    },
    {
      label: 'For Staffing Agencies',
      category: 'Solutions',
      title: 'For Staffing Agencies',
      summary: 'Rapidly match contract and permanent applicants across multiple client requisitions every single day.',
      highlights: ['Unlimited active jobs on paid plans', 'Rapid turnaround on urgent reqs', 'Consistent multi-recruiter grading'],
    },
    {
      label: 'For BPOs & Call Centres',
      category: 'Solutions',
      title: 'For BPOs & Call Centres',
      summary: 'Screen hundreds of daily inbound applications for shift flexibility, English fluency, campaign fit, and retention history.',
      highlights: ['Built for continuous high-volume hiring', 'Eliminates interview bottlenecks', 'Faster batch onboarding'],
    },
    {
      label: 'For HR Teams',
      category: 'Solutions',
      title: 'For HR Teams',
      summary: 'Free internal HR managers from inbox overload so they can prioritize culture interviews, retention, and hiring manager alignment.',
      highlights: ['Structured audit-friendly rationale', 'Reduces unconscious bias', 'Saves dozens of hours per hire'],
    },
    {
      label: 'High-Volume Hiring',
      category: 'Solutions',
      title: 'High-Volume Hiring',
      summary: 'Engineered for campus drives, retail rollouts, and nationwide expansion campaigns.',
      highlights: ['Consistent evaluation from first CV to last', 'Predictable monthly pricing', 'Direct team onboarding support'],
    },
  ],
  Industries: [
    {
      label: 'All Industries',
      category: 'Industries',
      title: 'Built Across Every Hiring Sector',
      summary: 'From software engineering to corporate finance, HirePulse AI adapts its screening rubric to any job description.',
      highlights: ['Technical & non-technical role support', 'Local and international candidate formats', 'Fast setup per department'],
    },
    {
      label: 'IT & Software Recruitment',
      category: 'Industries',
      title: 'IT & Software Recruitment',
      summary: 'Evaluate frontend, backend, mobile, cloud, QA, and data candidates against exact stack requirements and seniority levels.',
      highlights: ['Framework & architecture recognition', 'Gap detection for core tools', 'Technical interview question prompts'],
    },
    {
      label: 'Healthcare Recruitment',
      category: 'Industries',
      title: 'Healthcare Recruitment',
      summary: 'Screen clinicians, nurses, pharmacists, and healthcare administrators for required certifications, shifts, and clinical experience.',
      highlights: ['License & credential checks', 'Department-specific fit scoring', 'Fast compliance-aware shortlists'],
    },
    {
      label: 'Engineering Recruitment',
      category: 'Industries',
      title: 'Engineering Recruitment',
      summary: 'Shortlist civil, mechanical, electrical, and industrial engineers accurately for local and international projects.',
      highlights: ['Software/CAD tool checks', 'Project scale verification', 'Ideal for contractors and consultants'],
    },
    {
      label: 'Manufacturing Recruitment',
      category: 'Industries',
      title: 'Manufacturing Recruitment',
      summary: 'Fill plant operations, QA/QC, maintenance, and supervisory positions efficiently at multi-site scale.',
      highlights: ['Rapid bulk screening', 'Safety & compliance requirement checks', 'Consistent shift readiness evaluation'],
    },
    {
      label: 'Hospitality & Retail Hiring',
      category: 'Industries',
      title: 'Hospitality & Retail Hiring',
      summary: 'Screen customer-facing associates, store managers, and F&B staff quickly ahead of seasonal peaks and store launches.',
      highlights: ['High-volume batch turnaround', 'Service history & role match', 'Multi-branch readiness'],
    },
    {
      label: 'Logistics & Supply Chain',
      category: 'Industries',
      title: 'Logistics & Supply Chain',
      summary: 'Identify qualified dispatchers, procurement leads, warehouse supervisors, and ERP planners without manual delays.',
      highlights: ['ERP & customs compliance matching', 'Fleet and route experience checks', 'Faster operational staffing'],
    },
  ],
  Legal: [
    {
      label: 'Security',
      category: 'Legal',
      title: 'Security & Data Storage',
      summary: 'Free trial and plan inquiry submissions are stored in a server-side CSV file (data/leads.csv) for follow-up, and screening logs store only summary counts without saving raw CV text.',
      highlights: ['Encrypted HTTPS transport', 'CSV formula-injection protection', 'Raw CV text is evaluated statelessly and never retained on disk'],
    },
    {
      label: 'Privacy Policy',
      category: 'Legal',
      title: 'Privacy Policy',
      summary: `We respect recruiter and applicant privacy. For any data deletion or export request, contact ${CONTACT_INFO.email}.`,
      highlights: ['No resale of candidate resumes', 'Clear data minimization practices', `Office: ${CONTACT_INFO.address}`],
    },
    {
      label: 'Cookie Policy',
      category: 'Legal',
      title: 'Cookie Policy',
      summary: 'Essential local storage is used only to retain your recent screening history and UI preferences inside your own browser.',
      highlights: ['No intrusive cross-site advertising cookies', 'Clear local history anytime', 'Full browser control'],
    },
    {
      label: 'Terms and Conditions',
      category: 'Legal',
      title: 'Terms and Conditions',
      summary: 'HirePulse AI provides decision-support rankings to assist hiring professionals. Final hiring, compliance, and employment decisions remain with the recruiting organization.',
      highlights: ['Transparent monthly subscription tiers', 'Fair-use CV quotas per plan', 'Human-in-the-loop hiring guidance'],
    },
    {
      label: 'Data Processing Agreement',
      category: 'Legal',
      title: 'Data Processing Agreement',
      summary: 'Enterprise and Agency customers may request a signed Data Processing Agreement outlining processor responsibilities and retention safeguards.',
      highlights: [`Request via ${CONTACT_INFO.email}`, 'Clear sub-processor transparency', 'Support for recruitment compliance reviews'],
    },
  ],
};

export const CURRENCY_CONFIG = {
  PKR: { symbol: 'Rs. ', rate: 1, label: 'PKR' },
  USD: { symbol: '$', rate: 1 / 278, label: 'USD' },
  AED: { symbol: 'AED ', rate: 3.67 / 278, label: 'AED' },
} as const;
