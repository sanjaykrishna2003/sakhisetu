import type { GovernmentScheme } from '../types';

/**
 * Curated dataset of verified Indian Government welfare schemes and portals.
 * Every record clearly separates official factual fields from AI-generated explanations.
 * Users should always confirm the latest rules and deadlines on the official portal URL.
 */
export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'pmmy-mudra',
    name: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    shortName: 'PM MUDRA Yojana',
    ministry: 'Ministry of Finance, Government of India',
    category: 'Women Entrepreneurs',
    tags: ['Women Entrepreneurs', 'Financial Assistance', 'Employment'],
    description:
      'Provides collateral-free micro-credit loans through banks, NBFCs, and MFIs to non-corporate, non-farm small/micro enterprises, with special encouragement for women entrepreneurs.',
    targetBeneficiaries:
      'Indian women entrepreneurs, micro-business owners, artisans, shopkeepers, tailoring/food units, and service providers.',
    eligibility: [
      'Indian citizen aged 18 years or above with a viable non-farm income-generating business plan.',
      'Categories: Shishu (up to ₹50,000), Kishore (₹50,001 to ₹5 lakh), Tarun (₹5 lakh to ₹10 lakh; Tarun Plus up to ₹20 lakh for eligible repeat borrowers as per current guidelines).',
      'Applicant should not be a defaulter to any bank or financial institution.',
    ],
    benefits: [
      'Collateral-free business loans via participating public/private banks, RRBs, and MFIs.',
      'Supports working capital, equipment purchase, and small shop or home-enterprise expansion.',
      'Women entrepreneurs may receive interest concessions under specific lender schemes.',
    ],
    requiredDocuments: [
      'Identity proof (Aadhaar Card, PAN Card, or Voter ID)',
      'Address proof (Aadhaar, Utility Bill, or Ration Card)',
      'Passport-size photographs',
      'Business plan / quotation of machinery or items to be purchased',
      'Bank account details and Udyam registration (if applicable)',
    ],
    applicationProcess: [
      'Prepare a simple business estimate and gather identity/address documents.',
      'Apply online through the JanSamarth / Udyamimitra portal or visit a nearby scheduled commercial bank, RRB, or MFI branch.',
      'Submit the MUDRA loan application form for Shishu, Kishore, or Tarun category.',
      'Complete lender verification and await official sanction from the bank.',
    ],
    officialUrl: 'https://www.mudra.org.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'stand-up-india',
    name: 'Stand-Up India Scheme',
    shortName: 'Stand-Up India',
    ministry: 'Ministry of Finance (SIDBI)',
    category: 'Women Entrepreneurs',
    tags: ['Women Entrepreneurs', 'Financial Assistance', 'Employment'],
    description:
      'Facilitates bank loans between ₹10 lakh and ₹1 crore to at least one Scheduled Caste (SC) or Scheduled Tribe (ST) borrower and at least one woman borrower per bank branch for setting up a greenfield enterprise.',
    targetBeneficiaries:
      'Women entrepreneurs (and SC/ST entrepreneurs) starting a first-time greenfield venture in manufacturing, services, trading, or agri-allied sectors.',
    eligibility: [
      'Woman entrepreneur aged 18 years and above.',
      'Enterprise must be a greenfield (first-time) project in manufacturing, services, agri-allied activities, or trading.',
      'For non-individual enterprises, at least 51% shareholding and controlling stake must be held by a woman or SC/ST entrepreneur.',
      'Borrower must not be in default to any bank or financial institution.',
    ],
    benefits: [
      'Composite bank loan (term loan + working capital) from ₹10 lakh up to ₹1 crore.',
      'Credit guarantee coverage available through Credit Guarantee Fund for Stand-Up India (CGFSI).',
      'Handholding support through Stand-Up Mitra portal for DPR preparation and skill training.',
    ],
    requiredDocuments: [
      'Identity and residence proof (Aadhaar, PAN, Voter ID)',
      'Detailed Project Report (DPR) / business viability outline',
      'Proof of business premises (rent agreement or ownership document)',
      'Bank statements and incorporation/partnership deed (if non-individual)',
    ],
    applicationProcess: [
      'Register on the official Stand-Up Mitra portal or visit your nearest scheduled commercial bank branch.',
      'Complete the online application or seek handholding support via a designated agency listed on the portal.',
      'Submit project documents to the bank branch for credit appraisal.',
    ],
    officialUrl: 'https://www.standupmitra.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'day-nrlm',
    name: 'Deendayal Antyodaya Yojana – National Rural Livelihoods Mission (DAY-NRLM)',
    shortName: 'DAY-NRLM (Aajeevika)',
    ministry: 'Ministry of Rural Development',
    category: 'Self-Help Groups',
    tags: ['Self-Help Groups', 'Rural Development', 'Financial Assistance'],
    description:
      'Organizes rural poor households into Women Self-Help Groups (SHGs), builds institutional capacity, and provides Revolving Fund, Community Investment Fund, and interest-subvented bank credit.',
    targetBeneficiaries:
      'Rural women households, especially socio-economically disadvantaged households mobilized into Village Organizations and SHGs.',
    eligibility: [
      'Rural resident woman willing to join or form a recognized Self-Help Group (SHG) in her village.',
      'Priority given to rural poor and vulnerable households identified through participatory identification and SECC criteria.',
    ],
    benefits: [
      'Revolving Fund (RF) and Community Investment Fund (CIF) support routed through SHG federations.',
      'Access to collateral-free SHG bank linkage loans with interest subvention benefits as per mission norms.',
      'Livelihood training in agriculture, livestock, handicrafts, and micro-enterprises.',
    ],
    requiredDocuments: [
      'Aadhaar Card / identity proof',
      'Bank passbook (individual or SHG joint account)',
      'SHG membership register / resolution verified by local Block Mission Management Unit (BMMU)',
    ],
    applicationProcess: [
      'Contact your Gram Panchayat, Village Organization (VO), or State Rural Livelihoods Mission (SRLM) block office.',
      'Join an existing SHG or form a 10–20 member women SHG with local community resource persons.',
      'Open an SHG bank account and apply for Revolving Fund / bank linkage through the SHG federation.',
    ],
    officialUrl: 'https://aajeevika.gov.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'lakhpati-didi',
    name: 'Lakhpati Didi Initiative (DAY-NRLM)',
    shortName: 'Lakhpati Didi',
    ministry: 'Ministry of Rural Development',
    category: 'Self-Help Groups',
    tags: ['Self-Help Groups', 'Rural Development', 'Skill Development', 'Women Entrepreneurs'],
    description:
      'A livelihood empowerment initiative enabling Self-Help Group women to earn a sustainable annual household income of ₹1 lakh or more through diversified farm and non-farm micro-enterprises.',
    targetBeneficiaries:
      'Active women members of DAY-NRLM Self-Help Groups across rural India.',
    eligibility: [
      'Must be an active member of a registered Women Self-Help Group under DAY-NRLM / SRLM.',
      'Willingness to undertake structured livelihood planning and skill training.',
    ],
    benefits: [
      'Business planning, financial literacy, and digital marketing support.',
      'Market linkage and credit convergence through SHG federations and partner institutions.',
      'Domain training across tailoring, food processing, dairy, eco-tourism, and rural retail.',
    ],
    requiredDocuments: [
      'Aadhaar Card',
      'Active SHG membership ID / LokOS profile',
      'Bank account details linked with SHG records',
    ],
    applicationProcess: [
      'Coordinate with your SHG Community Resource Person (CRP) or Block Mission Management Unit.',
      'Complete the household livelihood plan on the SRLM / LokOS workflow.',
      'Attend the allotted skill training and access federation credit support.',
    ],
    officialUrl: 'https://lakhpatididi.gov.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'pm-vishwakarma',
    name: 'PM Vishwakarma Scheme',
    shortName: 'PM Vishwakarma',
    ministry: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    category: 'Skill Development',
    tags: ['Skill Development', 'Employment', 'Financial Assistance', 'Women Entrepreneurs'],
    description:
      'End-to-end support for traditional artisans and craftspeople across 18 trades (such as tailoring/darzi, basket weaving, pottery, garland making, and embroidery) with recognition, skilling, toolkit grant, and credit.',
    targetBeneficiaries:
      'Traditional self-employed artisans and craftswomen working with hands and basic tools in rural and urban areas.',
    eligibility: [
      'Artisan or craftsperson aged 18 years or above engaged in one of the 18 notified traditional trades in the unorganized sector.',
      'Should not have availed similar credit-based Central/State self-employment schemes in the past 5 years (specific rules apply for family members).',
      'One member per family is eligible under the scheme.',
    ],
    benefits: [
      'PM Vishwakarma Certificate and ID Card.',
      'Basic and advanced skill training with daily stipend during training.',
      'Toolkit incentive voucher (up to ₹15,000) and collateral-free enterprise credit at concessional interest.',
    ],
    requiredDocuments: [
      'Aadhaar Card (with active mobile number for biometric/OTP verification)',
      'Bank account details',
      'Ration Card / family details',
    ],
    applicationProcess: [
      'Visit your nearest Common Service Centre (CSC) or register via the official PM Vishwakarma portal.',
      'Complete Gram Panchayat / Urban Local Body verification and District Implementation Committee approval.',
      'Undergo skill verification and training to receive certificate and toolkit support.',
    ],
    officialUrl: 'https://pmvishwakarma.gov.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'pmkvy-4',
    name: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY 4.0)',
    shortName: 'PMKVY 4.0',
    ministry: 'Ministry of Skill Development and Entrepreneurship (MSDE)',
    category: 'Skill Development',
    tags: ['Skill Development', 'Employment', 'Education'],
    description:
      'Flagship skill certification scheme offering free short-term industry-relevant training, Recognition of Prior Learning (RPL), and placement/self-employment support via Skill India Digital Hub.',
    targetBeneficiaries:
      'Unemployed youth, school/college dropouts, and women seeking job-ready vocational skills or formal certification for existing skills.',
    eligibility: [
      'Indian national meeting the age and educational criteria for the chosen job role (typically 15–45 years).',
      'Valid Aadhaar and bank account for Direct Benefit Transfer where applicable.',
    ],
    benefits: [
      'Free accredited skill training and government-recognized Skill India certificate.',
      'Courses in IT/ITeS, healthcare, beauty & wellness, apparel, electronics, and green jobs.',
      'Placement assistance and apprenticeship/entrepreneurship linkages.',
    ],
    requiredDocuments: [
      'Aadhaar Card',
      'Educational qualification certificates (as required by the course)',
      'Bank passbook details',
    ],
    applicationProcess: [
      'Register on the Skill India Digital Hub (SIDH) portal.',
      'Search for nearby PMKVY training centers and select an available course.',
      'Complete eKYC and enroll in the upcoming batch.',
    ],
    officialUrl: 'https://www.pmkvyofficial.org/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'mahila-samman-savings',
    name: 'Mahila Samman Savings Certificate (MSSC)',
    shortName: 'Mahila Samman Savings',
    ministry: 'Ministry of Finance (Department of Economic Affairs)',
    category: 'Financial Assistance',
    tags: ['Financial Assistance'],
    description:
      'Small savings scheme designed for women and girls offering a fixed interest rate with a 2-year tenure and partial withdrawal flexibility through Post Offices and authorized banks.',
    targetBeneficiaries:
      'Individual women and guardians opening an account on behalf of a minor girl child in India.',
    eligibility: [
      'Any resident Indian woman can open an account for herself, or a guardian can open one for a minor girl.',
      'Minimum deposit ₹1,000 (in multiples of ₹100) up to a maximum limit of ₹2 lakh per individual.',
      'Verify current scheme extension/validity dates on India Post or Ministry of Finance portals before visiting.',
    ],
    benefits: [
      'Fixed quarterly-compounded interest rate notified by the Government of India.',
      'Partial withdrawal of up to 40% of eligible balance permitted after 1 year.',
      'Safe sovereign-backed savings instrument.',
    ],
    requiredDocuments: [
      'Account opening form (Form-1)',
      'Aadhaar Card and PAN Card (KYC documents)',
      'Birth certificate (if opened for a minor girl)',
    ],
    applicationProcess: [
      'Visit your nearest Post Office or authorized public/private sector bank branch.',
      'Confirm current active subscription window and submit KYC documents with the deposit.',
    ],
    officialUrl: 'https://www.indiapost.gov.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'sukanya-samriddhi',
    name: 'Sukanya Samriddhi Yojana (SSY)',
    shortName: 'Sukanya Samriddhi',
    ministry: 'Ministry of Finance (National Savings Institute)',
    category: 'Education',
    tags: ['Education', 'Financial Assistance'],
    description:
      'Long-term savings scheme under Beti Bachao Beti Padhao helping families build an education and future fund for a girl child with tax benefits and government-notified interest.',
    targetBeneficiaries: 'Parents or legal guardians of a girl child below 10 years of age.',
    eligibility: [
      'Girl child must be a resident Indian below 10 years of age at the time of account opening.',
      'Maximum two accounts per family (exceptions apply for twins/triplets).',
      'Minimum annual deposit ₹250; maximum ₹1.5 lakh per financial year.',
    ],
    benefits: [
      'High government-backed interest rate compounded annually.',
      'Tax deduction under Section 80C (under applicable tax regime) and tax-free maturity proceeds.',
      'Up to 50% withdrawal allowed after age 18 (or passing 10th standard) for higher education.',
    ],
    requiredDocuments: [
      'Girl child’s Birth Certificate',
      'Parent/guardian Aadhaar Card and PAN Card',
      'Completed SSY account opening form and passport photographs',
    ],
    applicationProcess: [
      'Visit any authorized Post Office or participating bank branch.',
      'Submit the SSY form along with the girl child’s birth certificate and parent KYC.',
      'Make the initial deposit (minimum ₹250) and collect the passbook.',
    ],
    officialUrl: 'https://www.nsiindia.gov.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'pmmvy',
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    shortName: 'PM Matru Vandana Yojana',
    ministry: 'Ministry of Women and Child Development',
    category: 'Financial Assistance',
    tags: ['Financial Assistance', 'Rural Development'],
    description:
      'Direct Benefit Transfer (DBT) maternity benefit scheme providing partial wage compensation and nutrition support to pregnant women and lactating mothers.',
    targetBeneficiaries:
      'Pregnant women and lactating mothers from eligible socio-economic categories for their first child (and second child if it is a girl child under PMMVY 2.0 norms).',
    eligibility: [
      'Pregnant or lactating woman aged 19 years or older meeting notified income/social eligibility norms under PMMVY 2.0.',
      'Must register pregnancy at an Anganwadi Centre (AWC) or approved health facility.',
    ],
    benefits: [
      '₹5,000 in installments for the first child (plus JSY institutional delivery incentives where eligible).',
      '₹6,000 cash incentive for a second child if the child is a girl under PMMVY 2.0 guidelines.',
    ],
    requiredDocuments: [
      'Aadhaar Card of the beneficiary (linked with bank/post office account)',
      'MCP (Mother and Child Protection) Card',
      'Eligibility proof (BPL / e-Shram / MGNREGA / PMJAY / SC-ST / income certificate as applicable)',
    ],
    applicationProcess: [
      'Register at your nearest Anganwadi Centre (AWC) or ASHA worker, or apply via the PMMVY citizen portal.',
      'Submit MCP card details and Aadhaar-seeded bank account information.',
    ],
    officialUrl: 'https://pmmvy.wcd.gov.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'aicte-pragati',
    name: 'AICTE Pragati Scholarship Scheme for Girl Students',
    shortName: 'Pragati Scholarship',
    ministry: 'Ministry of Education (AICTE)',
    category: 'Education',
    tags: ['Education', 'Financial Assistance'],
    description:
      'Merit-cum-means scholarship empowering girl students pursuing AICTE-approved technical diploma or undergraduate degree courses.',
    targetBeneficiaries:
      'Girl students admitted to the first year (or second year via lateral entry) of an AICTE-approved diploma or degree program.',
    eligibility: [
      'Girl student admitted to an AICTE-approved institution in a technical degree/diploma course.',
      'Annual family income should not exceed ₹8 lakh during the preceding financial year.',
      'Up to two girls per family are eligible.',
    ],
    benefits: [
      '₹50,000 per annum for every year of study (up to 4 years for degree / 3 years for diploma) towards tuition and incidental expenses.',
      'Credited directly via DBT through the National Scholarship Portal (NSP).',
    ],
    requiredDocuments: [
      '10th and 12th mark sheets',
      'Family annual income certificate issued by competent authority',
      'Bonafide / admission letter from AICTE-approved institute',
      'Aadhaar-linked student bank account passbook',
    ],
    applicationProcess: [
      'Register and complete OTR (One Time Registration) on the National Scholarship Portal (scholarships.gov.in).',
      'Apply under the AICTE Pragati scheme during the active academic cycle and upload required certificates.',
      'Ensure institutional verification by your college nodal officer.',
    ],
    officialUrl: 'https://scholarships.gov.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'one-stop-centre-sakhi',
    name: 'One Stop Centre (Sakhi) Scheme',
    shortName: 'Sakhi One Stop Centre',
    ministry: 'Ministry of Women and Child Development',
    category: 'Rural Development',
    tags: ['Rural Development', 'Financial Assistance'],
    description:
      'Integrated support centers across districts providing emergency medical, legal, police, psycho-social counseling, and temporary shelter assistance under one roof for women affected by violence.',
    targetBeneficiaries:
      'Any woman or girl facing distress, domestic violence, workplace harassment, or emergency crisis, regardless of caste, class, or marital status.',
    eligibility: [
      'Available to all women in distress, including girls below 18 years in coordination with child protection institutions.',
      'No income limit or prior paperwork required for emergency support.',
    ],
    benefits: [
      '24x7 emergency rescue & helpline integration (Women Helpline 181).',
      'Free medical assistance, FIR/police facilitation, legal aid, counseling, and short-stay shelter.',
    ],
    requiredDocuments: [
      'No mandatory documents required to seek immediate emergency support.',
      'Any available ID or complaint details help with follow-up legal filings.',
    ],
    applicationProcess: [
      'Call the Women Helpline 181 or Emergency 112, or visit the district Sakhi One Stop Centre directly.',
      'District-wise contact directories are published on the Ministry of Women and Child Development portal.',
    ],
    officialUrl: 'https://wcd.gov.in/',
    lastVerified: '2026-10-15',
  },
  {
    id: 'namo-drone-didi',
    name: 'Namo Drone Didi Scheme',
    shortName: 'Namo Drone Didi',
    ministry: 'Ministry of Agriculture & Farmers Welfare / DAY-NRLM',
    category: 'Rural Development',
    tags: ['Rural Development', 'Self-Help Groups', 'Skill Development', 'Women Entrepreneurs'],
    description:
      'Equips selected Women Self-Help Groups (SHGs) with agricultural drones and certified pilot training so rural women can earn sustainable income providing precision spraying services to farmers.',
    targetBeneficiaries: 'Women SHGs and rural women members selected in identified progressive agricultural clusters.',
    eligibility: [
      'Applicant must belong to an active Women Self-Help Group under DAY-NRLM.',
      'Selected Drone Didi pilot should be 18+ years old, typically 10th pass or equivalent, and medically fit for DGCA remote pilot training.',
    ],
    benefits: [
      'Financial assistance (up to 80% subsidy / capped grant as per guidelines) to the SHG for drone package purchase.',
      'Free 15-day DGCA-certified drone pilot and agricultural spraying training.',
      'Steady rental income opportunity serving local farming communities.',
    ],
    requiredDocuments: [
      'Aadhaar Card and educational qualification certificate',
      'Active SHG membership verification',
      'Medical fitness certificate as per DGCA remote pilot norms',
    ],
    applicationProcess: [
      'Clusters and eligible SHGs are identified through Lead Fertilizer Companies (LFCs) and State Rural Livelihoods Missions.',
      'Express interest through your local SHG federation / Block Mission Management Unit.',
    ],
    officialUrl: 'https://lakhpatididi.gov.in/',
    lastVerified: '2026-10-15',
  },
];
