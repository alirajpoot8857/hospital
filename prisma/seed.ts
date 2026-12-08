import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function makeLogoSvg(initials: string, bg: string, fg = "#FFFFFF") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="48" viewBox="0 0 128 48"><rect width="128" height="48" rx="12" fill="${bg}"/><text x="64" y="29" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="${fg}" text-anchor="middle">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function main() {
  console.log("Seeding AuraCare Hospital (US & UK) database...");

  await prisma.preAuthRequest.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.claim.deleteMany();
  await prisma.patientPolicy.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.service.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.department.deleteMany();
  await prisma.insuranceProvider.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.message.deleteMany();
  await prisma.user.deleteMany();

  const patientHash = await bcrypt.hash("Patient@123", 10);
  const adminHash = await bcrypt.hash("Admin@123", 10);

  const patientUser = await prisma.user.create({
    data: {
      name: "Claire Bennett",
      email: "patient@auracare.health",
      passwordHash: patientHash,
      role: "PATIENT",
      phone: "+1 (212) 555-0194",
      gender: "Female",
      age: 34,
      bloodGroup: "O+",
      address: "310 East 72nd Street, New York, NY",
      postalCode: "10021",
    },
  });

  await prisma.user.create({
    data: {
      name: "Dr. Marcus Sterling",
      email: "admin@auracare.health",
      passwordHash: adminHash,
      role: "ADMIN",
      phone: "+1 (800) 555-0199",
      gender: "Male",
      age: 48,
      bloodGroup: "A+",
      address: "AuraCare Executive Suite, Wing A",
      postalCode: "10065",
    },
  });

  // 8 Departments
  const deptSpecs = [
    {
      slug: "cardiology",
      name: "Cardiology",
      tagline: "Interventional Heart & Vascular Sanctuary",
      description:
        "Equipped with biplane digital cath labs, 3D electrophysiology mapping, and a 24/7 chest-pain unit achieving rapid door-to-balloon times.",
      image:
        "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?auto=format&fit=crop&w=1200&q=80",
      iconName: "HeartPulse",
      headDoctorName: "Dr. Elena Vance",
      location: "Wing A, Level 2",
      phoneExt: "Ext. 201",
      treatments: [
        "Coronary Angiography & Angioplasty",
        "4D Color Doppler Echocardiography",
        "Pacemaker & ICD Implantation",
        "Preventive Lipid & Hypertension Clinic",
      ],
      faqs: [
        {
          q: "Do I need a referral for a cardiac checkup?",
          a: "Self-referrals are welcome for OPD consultations, while HMO or NHS pathway patients can bring their PCP or GP referral.",
        },
        {
          q: "Are emergency angioplasties covered by insurance?",
          a: "Yes, our 24/7 billing desk coordinates immediate emergency authorization with US & UK insurers.",
        },
      ],
    },
    {
      slug: "neurology",
      name: "Neurology",
      tagline: "Precision Brain, Spine & Stroke Care",
      description:
        "Comprehensive neuro-diagnostics, acute stroke thrombolysis bay, epilepsy monitoring, and minimally invasive neuro-spine surgery.",
      image:
        "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=1200&q=80",
      iconName: "Brain",
      headDoctorName: "Dr. Julian Brooks",
      location: "Wing B, Level 3",
      phoneExt: "Ext. 304",
      treatments: [
        "Acute Stroke Thrombolysis & Thrombectomy",
        "Video EEG & Epilepsy Management",
        "Migraine & Neuropathy Infusion Clinic",
        "Minimally Invasive Spine Microsurgery",
      ],
      faqs: [
        {
          q: "How fast is your stroke triage?",
          a: "Our Code Stroke team assesses patients within 8 minutes of ER arrival with immediate CT angiography.",
        },
      ],
    },
    {
      slug: "pediatrics",
      name: "Pediatrics",
      tagline: "Gentle Care from Newborns to Adolescents",
      description:
        "Child-friendly sensory clinics, Level-III NICU, immunization lounge, and pediatric developmental specialists.",
      image:
        "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80",
      iconName: "Baby",
      headDoctorName: "Dr. Maya Patel",
      location: "Wing C, Level 1",
      phoneExt: "Ext. 112",
      treatments: [
        "Level-III Neonatal Intensive Care (NICU)",
        "Well-Child Growth & Immunization Program",
        "Pediatric Asthma & Allergy Clinic",
        "Adolescent Nutrition & Behavioral Health",
      ],
      faqs: [
        {
          q: "Are pediatricians available on weekends?",
          a: "Yes, urgent pediatric walk-ins and OPD specialists are available 7 days a week.",
        },
      ],
    },
    {
      slug: "orthopedics",
      name: "Orthopedics",
      tagline: "Robotic Joint & Sports Medicine Center",
      description:
        "Restoring effortless mobility through robotic knee/hip arthroplasty, arthroscopic sports reconstruction, and guided physiotherapy.",
      image:
        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
      iconName: "Bone",
      headDoctorName: "Dr. Liam O'Connor",
      location: "Wing A, Level 4",
      phoneExt: "Ext. 410",
      treatments: [
        "Robotic Knee & Hip Replacement",
        "ACL & Rotator Cuff Arthroscopy",
        "Spine Decompression & Kyphoplasty",
        "Platelet-Rich Plasma (PRP) Joint Therapy",
      ],
      faqs: [
        {
          q: "When can I walk after robotic knee surgery?",
          a: "Most patients begin assisted walking within 12–18 hours post-procedure.",
        },
      ],
    },
    {
      slug: "dental",
      name: "Dental",
      tagline: "Digital Smile Design & Painless Implantology",
      description:
        "3D intraoral scanning, CBCT imaging, laser gum sculpting, ceramic veneers, and sedation dentistry in a serene suite.",
      image:
        "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1200&q=80",
      iconName: "Smile",
      headDoctorName: "Dr. Sophie Laurent",
      location: "Wing D, Ground Floor",
      phoneExt: "Ext. 108",
      treatments: [
        "Single-Visit Ceramic Crowns (CAD/CAM)",
        "Guided Titanium & Zirconia Implants",
        "Clear Aligners & Orthodontics",
        "Laser Whitening & Root Canal Therapy",
      ],
      faqs: [
        {
          q: "Do corporate insurance plans cover dental?",
          a: "Most US/UK corporate plans include preventive hygiene, fillings, and major dental riders.",
        },
      ],
    },
    {
      slug: "eye-care",
      name: "Eye Care",
      tagline: "Femto-LASIK, Retina & Micro-Cataract Suite",
      description:
        "Ultra-precise bladeless vision correction, OCT retinal tomography, pediatric squint care, and micro-incision cataract surgery.",
      image:
        "https://images.unsplash.com/photo-1579684453423-f84349ef60b0?auto=format&fit=crop&w=1200&q=80",
      iconName: "Eye",
      headDoctorName: "Dr. Oliver Grant",
      location: "Wing B, Level 2",
      phoneExt: "Ext. 220",
      treatments: [
        "Bladeless Femto-LASIK & SMILE",
        "Phaco Cataract & Trifocal IOL",
        "Diabetic Retinopathy Laser & Anti-VEGF",
        "Glaucoma Screening & Trabeculectomy",
      ],
      faqs: [
        {
          q: "How long does LASIK recovery take?",
          a: "The procedure takes 15 minutes and clear functional vision returns within 24 hours.",
        },
      ],
    },
    {
      slug: "maternity",
      name: "Maternity",
      tagline: "Gentle Birthing Suites & High-Risk Obstetrics",
      description:
        "Private luxury LDRP suites, fetal medicine diagnostics, lactation consultants, and minimally invasive gynecologic laparoscopy.",
      image:
        "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1200&q=80",
      iconName: "Sparkles",
      headDoctorName: "Dr. Amelia Foster",
      location: "Wing C, Level 3",
      phoneExt: "Ext. 330",
      treatments: [
        "Private LDRP Birthing Suites",
        "4D Fetal Anomaly & Doppler Screening",
        "Minimally Invasive Laparoscopic Gynecology",
        "Postpartum Wellness & Lactation Support",
      ],
      faqs: [
        {
          q: "Can my partner stay in the birthing suite?",
          a: "Yes, our private LDRP suites are designed for a calm family-centered birth experience.",
        },
      ],
    },
    {
      slug: "diagnostics",
      name: "Diagnostics",
      tagline: "24/7 Molecular Lab, 3T MRI & 256-Slice CT",
      description:
        "CAP/UKAS-accredited automated pathology, rapid PCR panels, 3-Tesla wide-bore MRI, and same-day digital portal reporting.",
      image:
        "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=80",
      iconName: "Microscope",
      headDoctorName: "Dr. David Chen",
      location: "Wing A, Ground Floor",
      phoneExt: "Ext. 101",
      treatments: [
        "3-Tesla Silent Wide-Bore MRI",
        "256-Slice Cardiac & Whole-Body CT",
        "Automated Hematology & Hormone Panels",
        "At-Home Phlebotomy Collection",
      ],
      faqs: [
        {
          q: "How quickly are lab reports uploaded?",
          a: "Routine blood panels are uploaded to your Patient Portal within 4 hours.",
        },
      ],
    },
  ];

  const createdDepts: Record<string, string> = {};
  for (const d of deptSpecs) {
    const rec = await prisma.department.create({
      data: {
        slug: d.slug,
        name: d.name,
        tagline: d.tagline,
        description: d.description,
        image: d.image,
        iconName: d.iconName,
        headDoctorName: d.headDoctorName,
        location: d.location,
        phoneExt: d.phoneExt,
        treatments: JSON.stringify(d.treatments),
        faqs: JSON.stringify(d.faqs),
      },
    });
    createdDepts[d.slug] = rec.id;
  }

  // US (10) + UK (8) Insurance Providers
  const providersData = [
    // US Providers
    {
      slug: "unitedhealthcare",
      name: "UnitedHealthcare",
      region: "US",
      type: "Private Health",
      logo: makeLogoSvg("UHC", "#002677"),
      description: "Choice Plus, Navigate, and Medicare Advantage networks with electronic prior authorization.",
      coverageRate: 85,
      cashlessAvailable: true,
      hotline: "+1 (800) 328-5979",
      website: "https://uhc.com",
      plans: ["Choice Plus PPO", "Navigate HMO", "UHC Gold"],
    },
    {
      slug: "aetna",
      name: "Aetna",
      region: "US",
      type: "Private Health",
      logo: makeLogoSvg("AETNA", "#7D3F98"),
      description: "Open Choice PPO, Select HMO, and CVS Health integrated outpatient and surgical coverage.",
      coverageRate: 85,
      cashlessAvailable: true,
      hotline: "+1 (800) 872-3862",
      website: "https://aetna.com",
      plans: ["Open Choice PPO", "Aetna Elect Choice", "Executive Care"],
    },
    {
      slug: "cigna",
      name: "Cigna",
      region: "US",
      type: "Private Health",
      logo: makeLogoSvg("CIGNA", "#0072CE"),
      description: "Open Access Plus, LocalPlus, and Global Health Benefits with rapid digital pre-certification.",
      coverageRate: 80,
      cashlessAvailable: true,
      hotline: "+1 (800) 997-1654",
      website: "https://cigna.com",
      plans: ["Open Access Plus", "LocalPlus", "Cigna Global"],
    },
    {
      slug: "blue-cross-blue-shield",
      name: "Blue Cross Blue Shield",
      region: "US",
      type: "Private Health",
      logo: makeLogoSvg("BCBS", "#005596"),
      description: "BlueCard PPO & Empire/Texas BCBS coverage across inpatient, maternity, and specialty clinics.",
      coverageRate: 85,
      cashlessAvailable: true,
      hotline: "+1 (800) 810-2583",
      website: "https://bcbs.com",
      plans: ["BlueCard PPO", "Blue Choice", "FEP Standard"],
    },
    {
      slug: "humana",
      name: "Humana",
      region: "US",
      type: "Private Health",
      logo: makeLogoSvg("HUMANA", "#4D8B31"),
      description: "Humana PPO, Medicare Advantage, and specialty wellness plans with streamlined claims.",
      coverageRate: 80,
      cashlessAvailable: true,
      hotline: "+1 (800) 448-6262",
      website: "https://humana.com",
      plans: ["HumanaChoice PPO", "Gold Plus", "Wellness Premier"],
    },
    {
      slug: "kaiser-hmo",
      name: "Kaiser-Style HMO Plan",
      region: "US",
      type: "Private Health",
      logo: makeLogoSvg("KAISER HMO", "#0B3C49"),
      description: "Integrated HMO model with PCP referral coordination and low predictable co-pays.",
      coverageRate: 90,
      cashlessAvailable: true,
      hotline: "+1 (800) 464-4000",
      website: "https://auracare.health/insurance",
      plans: ["Integrated HMO Gold", "Deductible HMO", "Senior Advantage"],
    },
    {
      slug: "medicare",
      name: "Medicare",
      region: "US",
      type: "Government Programs",
      logo: makeLogoSvg("MEDICARE", "#1E3A8A"),
      description: "Federal Part A & Part B coverage for eligible seniors and qualifying chronic conditions.",
      coverageRate: 80,
      cashlessAvailable: true,
      hotline: "+1 (800) 633-4227",
      website: "https://medicare.gov",
      plans: ["Original Medicare A+B", "Medigap Supplemental"],
    },
    {
      slug: "medicaid",
      name: "Medicaid",
      region: "US",
      type: "Government Programs",
      logo: makeLogoSvg("MEDICAID", "#047857"),
      description: "State & federal safety-net coverage providing comprehensive zero- or low-copay clinical care.",
      coverageRate: 100,
      cashlessAvailable: true,
      hotline: "+1 (877) 267-2323",
      website: "https://medicaid.gov",
      plans: ["Managed Medicaid", "CHIP Family Care"],
    },
    {
      slug: "meritain-corporate",
      name: "Meritain Employer Plan",
      region: "US",
      type: "Corporate",
      logo: makeLogoSvg("MERITAIN", "#312E81"),
      description: "Self-funded US employer health benefit plans with executive preventive screening riders.",
      coverageRate: 90,
      cashlessAvailable: true,
      hotline: "+1 (800) 925-2272",
      website: "https://meritain.com",
      plans: ["Enterprise Tier A", "Executive PPO"],
    },
    {
      slug: "optum-employer",
      name: "Optum Corporate Health",
      region: "US",
      type: "Corporate",
      logo: makeLogoSvg("OPTUM CORP", "#C2410C"),
      description: "Workplace health & HSA-integrated corporate plans with direct hospital settlement.",
      coverageRate: 85,
      cashlessAvailable: true,
      hotline: "+1 (877) 678-8687",
      website: "https://optum.com",
      plans: ["Corporate Shield", "HSA HDHP + Wellness"],
    },

    // UK Providers
    {
      slug: "bupa",
      name: "Bupa",
      region: "UK",
      type: "Private Health",
      logo: makeLogoSvg("BUPA", "#0079C8"),
      description: "Bupa By You & Bupa Global direct hospital settlement across London and Manchester clinics.",
      coverageRate: 90,
      cashlessAvailable: true,
      hotline: "+44 345 609 0111",
      website: "https://bupa.co.uk",
      plans: ["Bupa Comprehensive", "Treatment & Care", "Bupa Global"],
    },
    {
      slug: "axa-health",
      name: "AXA Health",
      region: "UK",
      type: "Private Health",
      logo: makeLogoSvg("AXA HEALTH", "#00008F"),
      description: "Fast pre-authorisation for specialist consultations, MRI diagnostics, and inpatient surgery.",
      coverageRate: 85,
      cashlessAvailable: true,
      hotline: "+44 800 389 7413",
      website: "https://axahealth.co.uk",
      plans: ["Personal Health", "Heart & Cancer Plus", "Family Shield"],
    },
    {
      slug: "aviva-health",
      name: "Aviva Health",
      region: "UK",
      type: "Private Health",
      logo: makeLogoSvg("AVIVA", "#004FB6"),
      description: "Healthier Solutions policies covering diagnostics, physiotherapy, and guided consultant referrals.",
      coverageRate: 85,
      cashlessAvailable: true,
      hotline: "+44 800 158 3333",
      website: "https://aviva.co.uk",
      plans: ["Healthier Solutions", "Expert Select", "Speedy Diagnostics"],
    },
    {
      slug: "vitality-health",
      name: "Vitality Health",
      region: "UK",
      type: "Private Health",
      logo: makeLogoSvg("VITALITY", "#E11D48"),
      description: "Rewards-backed private medical insurance with full consultant fees and outpatient imaging.",
      coverageRate: 85,
      cashlessAvailable: true,
      hotline: "+44 345 602 3523",
      website: "https://vitality.co.uk",
      plans: ["Vitality Core", "Consultant Select", "Wellness Plus"],
    },
    {
      slug: "wpa",
      name: "WPA",
      region: "UK",
      type: "Private Health",
      logo: makeLogoSvg("WPA", "#1E293B"),
      description: "Not-for-profit UK specialist medical insurer with transparent shared-responsibility options.",
      coverageRate: 80,
      cashlessAvailable: true,
      hotline: "+44 1823 625 000",
      website: "https://wpa.org.uk",
      plans: ["Complete Health", "NHS Top-Up", "Enterprise"],
    },
    {
      slug: "nhs-pathway",
      name: "NHS Referral Pathway",
      region: "UK",
      type: "Government Programs",
      logo: makeLogoSvg("NHS PATHWAY", "#005EB8"),
      description: "NHS e-Referral Service (e-RS) pathway option for eligible GP-referred diagnostics & elective care (not a private insurer).",
      coverageRate: 100,
      cashlessAvailable: true,
      hotline: "111",
      website: "https://nhs.uk",
      plans: ["NHS e-Referral (GP Referred)", "Community Diagnostic Hub"],
    },
    {
      slug: "bupa-corporate-select",
      name: "Bupa Corporate Select",
      region: "UK",
      type: "Corporate",
      logo: makeLogoSvg("BUPA CORP", "#0F766E"),
      description: "Employer-sponsored UK group healthcare with direct billing and zero GP-gatekeeping options.",
      coverageRate: 90,
      cashlessAvailable: true,
      hotline: "+44 345 600 3458",
      website: "https://bupa.co.uk/business",
      plans: ["Corporate Select", "Director Health"],
    },
    {
      slug: "healix-corporate-trust",
      name: "Healix Employer Trust",
      region: "UK",
      type: "Corporate",
      logo: makeLogoSvg("HEALIX UK", "#4338CA"),
      description: "Bespoke UK corporate healthcare trusts administered directly with AuraCare UK clinics.",
      coverageRate: 85,
      cashlessAvailable: true,
      hotline: "+44 20 8481 7700",
      website: "https://healix.com",
      plans: ["Corporate Trust Standard", "Executive Health"],
    },
  ];

  const createdProviders: Record<string, string> = {};
  for (const p of providersData) {
    const rec = await prisma.insuranceProvider.create({
      data: {
        slug: p.slug,
        name: p.name,
        region: p.region,
        type: p.type,
        logo: p.logo,
        description: p.description,
        coverageRate: p.coverageRate,
        cashlessAvailable: p.cashlessAvailable,
        hotline: p.hotline,
        website: p.website,
        plans: JSON.stringify(p.plans),
      },
    });
    createdProviders[p.slug] = rec.id;
  }

  // 12 Doctors
  const doctorsData = [
    {
      name: "Dr. Elena Vance",
      title: "Chief of Interventional Cardiology",
      specialty: "Interventional Cardiology",
      deptSlug: "cardiology",
      gender: "Female",
      experienceYears: 18,
      days: ["Mon", "Tue", "Thu", "Sat"],
      slots: ["09:00 AM", "10:30 AM", "12:00 PM", "03:00 PM", "04:30 PM"],
      bio: "Fellowship-trained at Columbia & Royal Brompton with over 4,500 complex coronary interventions and structural heart repairs.",
      qualifications: ["MD", "FACC", "FRCP (UK)"],
      languages: ["English", "Spanish"],
      rating: 4.96,
      reviewCount: 214,
      consultationFee: 320,
      image:
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["UnitedHealthcare", "Aetna", "Bupa", "AXA Health"],
      featured: true,
      availableNow: true,
    },
    {
      name: "Dr. Arthur Reynolds",
      title: "Senior Electrophysiologist",
      specialty: "Cardiac Rhythm & Heart Failure",
      deptSlug: "cardiology",
      gender: "Male",
      experienceYears: 14,
      days: ["Mon", "Wed", "Fri"],
      slots: ["10:00 AM", "11:30 AM", "02:30 PM", "05:00 PM"],
      bio: "Specializes in pacemaker implants, atrial fibrillation ablation, and preventive sports cardiology.",
      qualifications: ["MD", "FHRS", "MRCP"],
      languages: ["English", "French"],
      rating: 4.9,
      reviewCount: 138,
      consultationFee: 295,
      image:
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["Cigna", "Blue Cross Blue Shield", "Aviva Health"],
      featured: false,
      availableNow: true,
    },
    {
      name: "Dr. Julian Brooks",
      title: "Director of Neurology & Stroke",
      specialty: "Stroke & Neuro-Intervention",
      deptSlug: "neurology",
      gender: "Male",
      experienceYears: 16,
      days: ["Tue", "Wed", "Thu", "Sat"],
      slots: ["09:30 AM", "11:00 AM", "01:30 PM", "04:00 PM"],
      bio: "Leads AuraCare's 24/7 Code Stroke unit with deep expertise in neurovascular rescue and migraine biologics.",
      qualifications: ["MD", "FAAN", "FRCP"],
      languages: ["English"],
      rating: 4.94,
      reviewCount: 176,
      consultationFee: 310,
      image:
        "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["UnitedHealthcare", "Medicare", "Bupa", "NHS Referral Pathway"],
      featured: true,
      availableNow: true,
    },
    {
      name: "Dr. Priya Nair",
      title: "Consultant Neurologist",
      specialty: "Epilepsy & Movement Disorders",
      deptSlug: "neurology",
      gender: "Female",
      experienceYears: 11,
      days: ["Mon", "Thu", "Fri"],
      slots: ["10:00 AM", "12:00 PM", "03:00 PM", "05:30 PM"],
      bio: "Focuses on refractory epilepsy, Parkinson's deep brain therapy, and adolescent-to-adult neuro transitions.",
      qualifications: ["MBBS", "DM Neurology", "MRCP"],
      languages: ["English", "Hindi"],
      rating: 4.88,
      reviewCount: 92,
      consultationFee: 260,
      image:
        "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["Aetna", "Humana", "Vitality Health"],
      featured: false,
      availableNow: false,
    },
    {
      name: "Dr. Maya Patel",
      title: "Head of Pediatrics & NICU",
      specialty: "Neonatology & General Pediatrics",
      deptSlug: "pediatrics",
      gender: "Female",
      experienceYears: 15,
      days: ["Mon", "Tue", "Wed", "Fri", "Sat"],
      slots: ["09:00 AM", "10:30 AM", "12:30 PM", "03:30 PM", "05:00 PM"],
      bio: "Warm, reassuring pediatrician guiding families from newborn NICU milestones through adolescent wellness.",
      qualifications: ["MD", "FAAP", "FRCPCH (UK)"],
      languages: ["English", "Gujarati"],
      rating: 4.98,
      reviewCount: 289,
      consultationFee: 240,
      image:
        "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["Blue Cross Blue Shield", "Medicaid", "Bupa", "AXA Health"],
      featured: true,
      availableNow: true,
    },
    {
      name: "Dr. Liam O'Connor",
      title: "Lead Robotic Orthopedic Surgeon",
      specialty: "Joint Replacement & Sports Injury",
      deptSlug: "orthopedics",
      gender: "Male",
      experienceYears: 17,
      days: ["Mon", "Wed", "Thu", "Sat"],
      slots: ["09:30 AM", "11:30 AM", "02:00 PM", "04:30 PM"],
      bio: "Pioneer in robotic knee & hip arthroplasty and minimally invasive ACL reconstruction for athletes.",
      qualifications: ["MD", "FRCS (Trauma & Orth)", "FAAOS"],
      languages: ["English"],
      rating: 4.93,
      reviewCount: 164,
      consultationFee: 300,
      image:
        "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["UnitedHealthcare", "Cigna", "WPA", "Aviva Health"],
      featured: true,
      availableNow: true,
    },
    {
      name: "Dr. Ethan Hayes",
      title: "Spine & Trauma Orthopedic Surgeon",
      specialty: "Minimally Invasive Spine Surgery",
      deptSlug: "orthopedics",
      gender: "Male",
      experienceYears: 12,
      days: ["Tue", "Thu", "Fri"],
      slots: ["10:00 AM", "01:00 PM", "03:30 PM", "06:00 PM"],
      bio: "Treats complex disc herniations, scoliosis, and sports spine trauma using endoscopic micro-techniques.",
      qualifications: ["MD", "FAAOS", "Spine Fellow (Zurich)"],
      languages: ["English", "German"],
      rating: 4.87,
      reviewCount: 88,
      consultationFee: 285,
      image:
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["Aetna", "Meritain Employer Plan", "Bupa Corporate Select"],
      featured: false,
      availableNow: true,
    },
    {
      name: "Dr. Sophie Laurent",
      title: "Director of Digital Dentistry",
      specialty: "Prosthodontics & Implantology",
      deptSlug: "dental",
      gender: "Female",
      experienceYears: 10,
      days: ["Mon", "Tue", "Thu", "Sat"],
      slots: ["10:00 AM", "11:30 AM", "02:00 PM", "04:00 PM", "06:00 PM"],
      bio: "Blends 3D digital smile architecture with gentle implantology and biomimetic restorative care.",
      qualifications: ["DDS", "FDS RCS (England)", "ITI Fellow"],
      languages: ["English", "French"],
      rating: 4.95,
      reviewCount: 153,
      consultationFee: 210,
      image:
        "https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["Cigna", "Optum Corporate Health", "AXA Health"],
      featured: true,
      availableNow: true,
    },
    {
      name: "Dr. Oliver Grant",
      title: "Chief Ophthalmic Surgeon",
      specialty: "Cornea, LASIK & Cataract",
      deptSlug: "eye-care",
      gender: "Male",
      experienceYears: 19,
      days: ["Mon", "Wed", "Fri", "Sat"],
      slots: ["09:00 AM", "11:00 AM", "02:30 PM", "04:30 PM"],
      bio: "Performed over 12,000 bladeless LASIK and micro-incision premium multifocal cataract surgeries.",
      qualifications: ["MD", "FRCOphth (London)", "FACS"],
      languages: ["English"],
      rating: 4.94,
      reviewCount: 201,
      consultationFee: 270,
      image:
        "https://images.unsplash.com/photo-1612531386530-97286d97c2d2?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["UnitedHealthcare", "Medicare", "Bupa", "Vitality Health"],
      featured: true,
      availableNow: true,
    },
    {
      name: "Dr. Amelia Foster",
      title: "Chair of Obstetrics & Gynecology",
      specialty: "High-Risk Pregnancy & Laparoscopy",
      deptSlug: "maternity",
      gender: "Female",
      experienceYears: 16,
      days: ["Mon", "Tue", "Wed", "Thu", "Sat"],
      slots: ["09:30 AM", "11:30 AM", "02:00 PM", "05:00 PM"],
      bio: "Champion of calm, evidence-based births, maternal-fetal medicine, and scarless gynecologic surgery.",
      qualifications: ["MD", "FACOG", "FRCOG (UK)"],
      languages: ["English", "Spanish"],
      rating: 4.97,
      reviewCount: 312,
      consultationFee: 290,
      image:
        "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["Aetna", "Blue Cross Blue Shield", "Bupa", "NHS Referral Pathway"],
      featured: true,
      availableNow: true,
    },
    {
      name: "Dr. Chloe Henderson",
      title: "Fetal Medicine & Fertility Specialist",
      specialty: "Reproductive Endocrinology & 4D Ultrasound",
      deptSlug: "maternity",
      gender: "Female",
      experienceYears: 9,
      days: ["Tue", "Thu", "Fri"],
      slots: ["10:30 AM", "12:30 PM", "03:00 PM", "05:30 PM"],
      bio: "Dedicated to gentle fertility counseling, PCOS management, and detailed fetal diagnostic scanning.",
      qualifications: ["MD", "MRCOG", "Diploma in Fetal Medicine"],
      languages: ["English"],
      rating: 4.91,
      reviewCount: 110,
      consultationFee: 265,
      image:
        "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["UnitedHealthcare", "Kaiser-Style HMO Plan", "AXA Health"],
      featured: false,
      availableNow: false,
    },
    {
      name: "Dr. David Chen",
      title: "Director of Clinical Diagnostics",
      specialty: "Molecular Pathology & Preventive Imaging",
      deptSlug: "diagnostics",
      gender: "Male",
      experienceYears: 15,
      days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      slots: ["08:30 AM", "10:00 AM", "12:00 PM", "03:00 PM"],
      bio: "Oversees AuraCare's AI-assisted radiology & automated pathology ensuring rapid turnaround times.",
      qualifications: ["MD", "FCAP", "FRCPath (UK)"],
      languages: ["English", "Mandarin"],
      rating: 4.9,
      reviewCount: 84,
      consultationFee: 220,
      image:
        "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=80",
      acceptedInsurance: ["UnitedHealthcare", "Blue Cross Blue Shield", "Bupa", "NHS Referral Pathway"],
      featured: false,
      availableNow: true,
    },
  ];

  const createdDoctors: Record<string, string> = {};
  for (const doc of doctorsData) {
    const rec = await prisma.doctor.create({
      data: {
        name: doc.name,
        title: doc.title,
        specialty: doc.specialty,
        departmentId: createdDepts[doc.deptSlug],
        gender: doc.gender,
        experienceYears: doc.experienceYears,
        availability: JSON.stringify({ days: doc.days, slots: doc.slots }),
        bio: doc.bio,
        qualifications: JSON.stringify(doc.qualifications),
        languages: JSON.stringify(doc.languages),
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        consultationFee: doc.consultationFee,
        image: doc.image,
        acceptedInsurance: JSON.stringify(doc.acceptedInsurance),
        featured: doc.featured,
        availableNow: doc.availableNow,
      },
    });
    createdDoctors[doc.name] = rec.id;
  }

  // 10 Services (USD base prices)
  const servicesData = [
    {
      slug: "coronary-angioplasty",
      name: "Coronary Angioplasty & Stenting",
      category: "Cardiac Procedures",
      deptSlug: "cardiology",
      shortDesc: "Minimally invasive radial artery stenting to restore coronary blood flow.",
      description:
        "Performed in our biplane digital catheterization suite using drug-eluting stents and intravascular ultrasound (IVUS) guidance.",
      priceMin: 14500,
      priceMax: 24000,
      durationMins: 90,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1000&q=80",
      iconName: "HeartPulse",
      steps: [
        { title: "Pre-Procedure Echo & Lab", desc: "Rapid kidney function, ECG, and blood clotting check." },
        { title: "Radial Access Angiogram", desc: "Wrist-entry micro-catheterization under light sedation." },
        { title: "Drug-Eluting Stent Placement", desc: "Precision balloon expansion and IVUS confirmation." },
        { title: "24-Hour Telemetry Recovery", desc: "Monitored comfort suite with cardiac rehab briefing." },
      ],
      faqs: [
        { q: "Is the procedure painful?", a: "No, it is done under local wrist anesthesia and gentle sedation." },
      ],
    },
    {
      slug: "echocardiography-stress-test",
      name: "4D Echocardiography & Stress Test",
      category: "Cardiac Diagnostics",
      deptSlug: "cardiology",
      shortDesc: "High-definition ultrasound imaging of heart chambers, valves, and exercise capacity.",
      description:
        "Combines 4D Doppler echocardiography with monitored treadmill stress testing to detect early ischemia or valve disease.",
      priceMin: 450,
      priceMax: 850,
      durationMins: 45,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80",
      iconName: "Activity",
      steps: [
        { title: "Resting 12-Lead ECG", desc: "Baseline cardiac rhythm verification." },
        { title: "4D Doppler Ultrasound", desc: "Real-time valve and ejection fraction measurement." },
        { title: "Cardiologist Report", desc: "Same-day digital report uploaded to your portal." },
      ],
      faqs: [
        { q: "Should I fast beforehand?", a: "Avoid heavy meals and caffeine for 3 hours prior to stress testing." },
      ],
    },
    {
      slug: "3t-brain-spine-mri",
      name: "3-Tesla Silent Brain & Spine MRI",
      category: "Neuro Imaging",
      deptSlug: "neurology",
      shortDesc: "Ultra-quiet wide-bore MRI with AI motion correction for crisp neuro diagnosis.",
      description:
        "Ideal for anxious or claustrophobic patients, delivering sub-millimeter vascular and nerve root clarity in 30% less scan time.",
      priceMin: 950,
      priceMax: 1650,
      durationMins: 35,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1000&q=80",
      iconName: "Brain",
      steps: [
        { title: "Metal Safety Check", desc: "Quick digital screening by MRI technologist." },
        { title: "Ambient Silent Scan", desc: "Acoustic noise reduction with calming music." },
        { title: "Neuroradiology Read", desc: "Dual-verified report delivered within 6 hours." },
      ],
      faqs: [
        { q: "Is contrast dye always needed?", a: "Only if specifically ordered by your neurologist." },
      ],
    },
    {
      slug: "robotic-knee-arthroplasty",
      name: "Robotic Total Knee Replacement",
      category: "Orthopedic Surgery",
      deptSlug: "orthopedics",
      shortDesc: "Sub-millimeter robotic bone mapping for natural-feeling joint alignment.",
      description:
        "CT-guided robotic arm assistance preserves healthy ligaments and achieves exact implant balance for faster walking.",
      priceMin: 18500,
      priceMax: 29000,
      durationMins: 120,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=1000&q=80",
      iconName: "Bone",
      steps: [
        { title: "3D Joint Modeling", desc: "Pre-op CT blueprint of your exact knee anatomy." },
        { title: "Robotic-Guided Resurfacing", desc: "Tissue-sparing implant positioning." },
        { title: "Day-1 Mobility", desc: "Assisted standing and physiotherapy within 18 hours." },
      ],
      faqs: [
        { q: "Is this covered by Medicare or Bupa?", a: "Yes, eligible patients receive direct coverage subject to authorization." },
      ],
    },
    {
      slug: "femto-lasik-vision",
      name: "Bladeless Femto-LASIK Correction",
      category: "Ophthalmology",
      deptSlug: "eye-care",
      shortDesc: "15-minute laser vision correction freeing you from glasses and contacts.",
      description:
        "Dual-laser wavefront-guided reshaping tailored to your unique corneal topography map.",
      priceMin: 2400,
      priceMax: 3900,
      durationMins: 30,
      insuranceEligible: false,
      image: "https://images.unsplash.com/photo-1579684453423-f84349ef60b0?auto=format&fit=crop&w=1000&q=80",
      iconName: "Eye",
      steps: [
        { title: "Corneal Pentacam Mapping", desc: "3D thickness & curvature suitability test." },
        { title: "Bladeless Laser Pulse", desc: "Computer-tracked 20-second sculpting per eye." },
        { title: "24-Hour Checkup", desc: "Rapid healing check the next morning." },
      ],
      faqs: [
        { q: "Does insurance cover LASIK?", a: "Most plans classify LASIK as elective, though HSA/FSA and corporate vision riders apply." },
      ],
    },
    {
      slug: "luxury-maternity-package",
      name: "LDRP Birthing & Maternity Suite",
      category: "Maternity Care",
      deptSlug: "maternity",
      shortDesc: "All-inclusive normal or C-section delivery in serene private family suites.",
      description:
        "Includes obstetrician fees, epidural option, newborn screening, pediatrician checkups, and lactation coaching.",
      priceMin: 6800,
      priceMax: 11500,
      durationMins: 2880,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1000&q=80",
      iconName: "Sparkles",
      steps: [
        { title: "Birth Plan Consultation", desc: "Customize pain relief, room ambiance, and neonatal preferences." },
        { title: "Private Suite Admission", desc: "Dedicated midwife and OB/GYN monitoring." },
        { title: "Newborn Wellness & Discharge", desc: "Hearing, metabolic screen, and home care plan." },
      ],
      faqs: [
        { q: "When should we file maternity authorization?", a: "At week 34–36 our desk submits your authorization for smooth admission." },
      ],
    },
    {
      slug: "pediatric-immunization-wellness",
      name: "Child Wellness & Vaccination Shield",
      category: "Pediatrics",
      deptSlug: "pediatrics",
      shortDesc: "Cold-chain verified CDC & NHS childhood vaccines with comfort therapy.",
      description:
        "Complete developmental milestones check, growth charting, and digital immunization records.",
      priceMin: 180,
      priceMax: 380,
      durationMins: 30,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1000&q=80",
      iconName: "Baby",
      steps: [
        { title: "Growth & Milestone Review", desc: "Pediatrician height, weight, and cognitive check." },
        { title: "Comfort Vaccination", desc: "Numbing spray & gentle administration." },
        { title: "Digital Vaccine Record", desc: "Downloadable certificate in the Patient Portal." },
      ],
      faqs: [
        { q: "Are preventive pediatric visits covered?", a: "Yes, preventive childhood care is covered at 100% under most US/UK plans." },
      ],
    },
    {
      slug: "digital-dental-implant",
      name: "Guided 3D Dental Implant",
      category: "Dental Care",
      deptSlug: "dental",
      shortDesc: "Keyhole titanium/zirconia tooth replacement planned via 3D CBCT scan.",
      description:
        "Virtual surgical stents guarantee exact angulation, minimal swelling, and lifelike ceramic crown aesthetics.",
      priceMin: 2200,
      priceMax: 3600,
      durationMins: 60,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1000&q=80",
      iconName: "Smile",
      steps: [
        { title: "3D CBCT & Intraoral Scan", desc: "Zero-putty digital jaw mapping." },
        { title: "Keyhole Implant Placement", desc: "Guided placement under local anesthesia." },
        { title: "Custom Zirconia Crown", desc: "Color-matched permanent restoration." },
      ],
      faqs: [
        { q: "How long do dental implants last?", a: "With good hygiene, titanium implants last 20+ years to a lifetime." },
      ],
    },
    {
      slug: "executive-longevity-panel",
      name: "Executive Longevity 360° Checkup",
      category: "Preventive Diagnostics",
      deptSlug: "diagnostics",
      shortDesc: "45+ biomarkers, cardiac calcium scan, and physician longevity roadmap in 3 hours.",
      description:
        "Designed for busy professionals seeking early metabolic, cardiovascular, and cancer risk detection.",
      priceMin: 695,
      priceMax: 895,
      durationMins: 180,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1000&q=80",
      iconName: "Microscope",
      steps: [
        { title: "Fasting Lab & Ultrasound", desc: "VIP lounge blood draw and imaging." },
        { title: "Cardiac & Vision Screen", desc: "Echo, ECG, and retinal photography." },
        { title: "Physician Longevity Review", desc: "Same-day digital report & action plan." },
      ],
      faqs: [
        { q: "Is corporate insurance valid?", a: "Yes, corporate wellness riders and HSA/FSA cards are accepted." },
      ],
    },
    {
      slug: "telemedicine-video-consult",
      name: "AuraCare Video Tele-Consultation",
      category: "Online Care",
      deptSlug: "diagnostics",
      shortDesc: "HIPAA & UK GDPR encrypted HD video visit with any AuraCare specialist.",
      description:
        "Ideal for follow-ups, prescription renewals, second opinions, and lab report reviews.",
      priceMin: 120,
      priceMax: 240,
      durationMins: 25,
      insuranceEligible: true,
      image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80",
      iconName: "Video",
      steps: [
        { title: "Pick Specialist & Slot", desc: "Request video slot online." },
        { title: "Secure Video Call", desc: "Join via encrypted link with automatic e-prescription." },
        { title: "Pharmacy / Lab Sync", desc: "Sent directly to your preferred US/UK pharmacy." },
      ],
      faqs: [
        { q: "Do I get an official prescription?", a: "Yes, signed digital prescriptions appear immediately in your Patient Portal." },
      ],
    },
  ];

  for (const s of servicesData) {
    await prisma.service.create({
      data: {
        slug: s.slug,
        name: s.name,
        category: s.category,
        departmentId: createdDepts[s.deptSlug],
        shortDesc: s.shortDesc,
        description: s.description,
        priceMin: s.priceMin,
        priceMax: s.priceMax,
        durationMins: s.durationMins,
        insuranceEligible: s.insuranceEligible,
        image: s.image,
        iconName: s.iconName,
        steps: JSON.stringify(s.steps),
        faqs: JSON.stringify(s.faqs),
      },
    });
  }

  // 6 Blog Posts
  const blogPosts = [
    {
      slug: "early-signs-cardiac-health-screenings",
      title: "5 Silent Cardiovascular Markers You Should Track Before Age 40",
      excerpt:
        "Beyond routine cholesterol: why ApoB, Lipoprotein(a), and hs-CRP reveal heart risk years before symptoms appear.",
      content:
        "Modern preventive cardiology has moved far past total cholesterol alone. Apolipoprotein B (ApoB) measures the exact number of atherogenic particles circulating in your bloodstream, while Lipoprotein(a) captures inherited risk.\n\nAt AuraCare Cardiology in New York and London, combining ApoB with a 15-minute Coronary Artery Calcium (CAC) CT scan allows our specialists to tailor lifestyle and lipid therapy decades before an acute cardiac event.\n\nSchedule an Essential or Cardiac Shield panel via Online Care or verify whether your UnitedHealthcare, Aetna, Bupa, or AXA Health plan covers preventive screening.",
      category: "Cardiology",
      authorName: "Dr. Elena Vance",
      authorRole: "Chief of Interventional Cardiology",
      image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1000&q=80",
      readTimeMins: 5,
      tags: ["Heart Health", "Preventive Care", "Diagnostics"],
    },
    {
      slug: "cashless-insurance-preauth-guide",
      title: "Navigating Prior Authorization & UK Pre-Authorisation Stress-Free",
      excerpt:
        "Understand authorization timelines, co-pay estimates, and the 4 documents that speed up claim approvals.",
      content:
        "Navigating medical insurance during a health concern shouldn't add administrative stress. Direct billing means AuraCare coordinates directly with your US insurer (UnitedHealthcare, Aetna, Cigna, BCBS, Medicare) or UK insurer (Bupa, AXA Health, Aviva, Vitality, WPA).\n\nFor planned procedures, share your Photo ID, front and back insurance card, and PCP/GP referral 48 hours beforehand—our Insurance Desk secures approval rapidly.",
      category: "Insurance & Billing",
      authorName: "AuraCare Billing Desk",
      authorRole: "US & UK Insurance Coordination",
      image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1000&q=80",
      readTimeMins: 4,
      tags: ["Insurance", "Prior Authorization", "Direct Billing"],
    },
    {
      slug: "understanding-stroke-golden-hour",
      title: "BE-FAST: Recognizing Stroke Symptoms Within the Golden Hour",
      excerpt:
        "Every minute matters in acute stroke. Learn the 6 rapid signs and how immediate thrombolysis saves brain function.",
      content:
        "Balance loss, Eyesight blurring, Face drooping, Arm weakness, Speech slurring, and Time to dial 911 (US) or 999 (UK) immediately. Arriving at a stroke-ready center within 60 minutes allows clot-busting therapy or mechanical thrombectomy with dramatically better recovery.",
      category: "Neurology",
      authorName: "Dr. Julian Brooks",
      authorRole: "Director of Neurology & Stroke",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=1000&q=80",
      readTimeMins: 4,
      tags: ["Stroke", "Emergency", "Neurology"],
    },
    {
      slug: "calm-birthing-suites-maternity-care",
      title: "Designing Calm: How Biophilic Birthing Suites Improve Maternal Recovery",
      excerpt:
        "Warm circadian lighting, acoustic privacy, and family support lower labor stress hormones and support smoother deliveries.",
      content:
        "Hospital rooms don't have to feel cold or clinical. AuraCare's Maternity Wing pairs hospital-grade fetal telemetry and immediate NICU access with warm timber finishes, adjustable circadian lighting, and private family lounges.",
      category: "Maternity",
      authorName: "Dr. Amelia Foster",
      authorRole: "Chair of Obstetrics & Gynecology",
      image: "https://images.unsplash.com/photo-1531983412531-1f49a365ffed?auto=format&fit=crop&w=1000&q=80",
      readTimeMins: 6,
      tags: ["Maternity", "Wellness", "Birth Suites"],
    },
    {
      slug: "robotic-knee-surgery-recovery-timeline",
      title: "Week-by-Week Recovery After Robotic Knee Arthroplasty",
      excerpt:
        "What to expect from day 1 standing to week 6 pain-free stairs with precision robotic joint alignment.",
      content:
        "Robotic-assisted knee replacement preserves healthy bone and ligaments by mapping your joint in 3D before a single cut is made. Most AuraCare patients stand on day one, transition off walkers by week two, and enjoy low-impact walks by week four.",
      category: "Orthopedics",
      authorName: "Dr. Liam O'Connor",
      authorRole: "Lead Robotic Orthopedic Surgeon",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=80",
      readTimeMins: 5,
      tags: ["Orthopedics", "Robotic Surgery", "Physiotherapy"],
    },
    {
      slug: "pediatric-immunity-sleep-nutrition",
      title: "Building Resilient Childhood Immunity: Sleep, Vaccines & Gut Health",
      excerpt:
        "Evidence-based habits pediatricians recommend to protect school-age children from seasonal viral waves.",
      content:
        "Consistent 9–11 hour sleep windows, on-schedule immunizations, vitamin D sufficiency, and colorful whole-food fiber form the strongest shield against recurring respiratory infections in children.",
      category: "Pediatrics",
      authorName: "Dr. Maya Patel",
      authorRole: "Head of Pediatrics & NICU",
      image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=80",
      readTimeMins: 5,
      tags: ["Pediatrics", "Immunity", "Parenting"],
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.create({
      data: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        category: post.category,
        authorName: post.authorName,
        authorRole: post.authorRole,
        image: post.image,
        readTimeMins: post.readTimeMins,
        tags: JSON.stringify(post.tags),
      },
    });
  }

  // Patient Policies (1 US + 1 UK sample)
  await prisma.patientPolicy.createMany({
    data: [
      {
        userId: patientUser.id,
        providerId: createdProviders["unitedhealthcare"],
        policyNumber: "GRP-884210-US",
        memberId: "UHC-9910482",
        holderName: "Claire Bennett",
        planName: "Choice Plus PPO",
        validUntil: "2027-12-31",
        coverageLimit: 250000,
        status: "ACTIVE",
      },
      {
        userId: patientUser.id,
        providerId: createdProviders["bupa"],
        policyNumber: "BUP-449102-UK",
        memberId: "MEM-UK-7721",
        holderName: "Claire Bennett",
        planName: "Bupa Comprehensive",
        validUntil: "2027-09-30",
        coverageLimit: 150000,
        status: "ACTIVE",
      },
    ],
  });

  const upcomingAppt = await prisma.appointment.create({
    data: {
      referenceCode: "AC-2026-8812",
      userId: patientUser.id,
      doctorId: createdDoctors["Dr. Elena Vance"],
      departmentId: createdDepts["cardiology"],
      branchName: "AuraCare Manhattan — New York",
      patientName: "Claire Bennett",
      patientPhone: "+1 (212) 555-0194",
      patientEmail: "patient@auracare.health",
      patientAge: 34,
      patientGender: "Female",
      idType: "Passport",
      idNumber: "US-55190284",
      postalCode: "10021",
      reason: "Annual preventive cardiac echo & consultation",
      date: "2026-12-18",
      timeSlot: "10:30 AM",
      status: "CONFIRMED",
      paymentType: "INSURANCE",
      insuranceProviderId: createdProviders["unitedhealthcare"],
      policyNumber: "GRP-884210-US",
      memberId: "UHC-9910482",
      preAuthStatus: "APPROVED",
      consultationFee: 320,
      privacyConsent: true,
    },
  });

  const pendingAppt = await prisma.appointment.create({
    data: {
      referenceCode: "AC-2026-9045",
      userId: patientUser.id,
      doctorId: createdDoctors["Dr. Amelia Foster"],
      departmentId: createdDepts["maternity"],
      branchName: "AuraCare Chelsea — London",
      patientName: "Claire Bennett",
      patientPhone: "+44 7700 900123",
      patientEmail: "patient@auracare.health",
      patientAge: 34,
      patientGender: "Female",
      idType: "Driver's License",
      idNumber: "UK-BENN-8812",
      postalCode: "SW3 6NP",
      reason: "Gynecologic wellness & ultrasound review",
      date: "2026-12-22",
      timeSlot: "11:30 AM",
      status: "PENDING",
      paymentType: "INSURANCE",
      insuranceProviderId: createdProviders["bupa"],
      policyNumber: "BUP-449102-UK",
      memberId: "MEM-UK-7721",
      preAuthStatus: "PENDING",
      consultationFee: 290,
      privacyConsent: true,
    },
  });

  await prisma.appointment.create({
    data: {
      referenceCode: "AC-2026-7104",
      userId: patientUser.id,
      doctorId: createdDoctors["Dr. Maya Patel"],
      departmentId: createdDepts["pediatrics"],
      branchName: "AuraCare Manhattan — New York",
      patientName: "Claire Bennett",
      patientPhone: "+1 (212) 555-0194",
      patientEmail: "patient@auracare.health",
      patientAge: 34,
      patientGender: "Female",
      reason: "Child vaccination follow-up consultation",
      date: "2026-11-14",
      timeSlot: "09:00 AM",
      status: "COMPLETED",
      paymentType: "SELF_PAY",
      preAuthStatus: "NONE",
      consultationFee: 240,
      privacyConsent: true,
    },
  });

  await prisma.preAuthRequest.createMany({
    data: [
      {
        appointmentId: upcomingAppt.id,
        providerId: createdProviders["unitedhealthcare"],
        userId: patientUser.id,
        policyNumber: "GRP-884210-US",
        memberId: "UHC-9910482",
        estimatedCost: 320,
        approvedAmount: 272,
        status: "APPROVED",
        adminNote: "85% direct coverage approved under Choice Plus PPO.",
        reviewedAt: new Date(),
      },
      {
        appointmentId: pendingAppt.id,
        providerId: createdProviders["bupa"],
        userId: patientUser.id,
        policyNumber: "BUP-449102-UK",
        memberId: "MEM-UK-7721",
        estimatedCost: 290,
        status: "PENDING",
        adminNote: "Awaiting Bupa pre-authorisation confirmation.",
      },
    ],
  });

  await prisma.claim.createMany({
    data: [
      {
        claimNumber: "CLM-2026-441",
        userId: patientUser.id,
        providerId: createdProviders["unitedhealthcare"],
        policyNumber: "GRP-884210-US",
        treatmentTitle: "4D Echocardiogram & Lipid Panel",
        serviceDate: "2026-11-20",
        amountClaimed: 580,
        approvedAmount: 493,
        description: "Outpatient diagnostic cardiac evaluation.",
        status: "PAID",
        adminNote: "Reimbursed 85% via ACH settlement.",
        timeline: JSON.stringify([
          { step: "Claim Submitted", date: "2026-11-21", note: "Digital invoice uploaded", completed: true },
          { step: "Medical Audit", date: "2026-11-23", note: "Verified by AuraCare & UHC", completed: true },
          { step: "Approved", date: "2026-11-25", note: "$493 approved (85%)", completed: true },
          { step: "Settled", date: "2026-11-27", note: "Transferred to patient account", completed: true },
        ]),
      },
      {
        claimNumber: "CLM-2026-508",
        userId: patientUser.id,
        providerId: createdProviders["axa-health"],
        policyNumber: "AXA-771204-UK",
        treatmentTitle: "Migraine Neurology Infusion",
        serviceDate: "2026-12-03",
        amountClaimed: 420,
        description: "Outpatient neurological stabilization & MRI screen.",
        status: "UNDER_REVIEW",
        adminNote: "Clinical notes sent to AXA Health pre-authorisation desk.",
        timeline: JSON.stringify([
          { step: "Claim Submitted", date: "2026-12-03", note: "Invoice & notes attached", completed: true },
          { step: "Medical Audit", date: "2026-12-05", note: "Under insurer review", completed: true },
          { step: "Approved", date: "Pending", note: "Awaiting final approval", completed: false },
          { step: "Settled", date: "Pending", note: "Disbursement", completed: false },
        ]),
      },
    ],
  });

  await prisma.invoice.createMany({
    data: [
      {
        invoiceNumber: "INV-AC-2026-101",
        userId: patientUser.id,
        appointmentId: upcomingAppt.id,
        title: "Cardiology Consultation & Echo Co-Pay",
        amount: 320,
        insuranceCovered: 272,
        patientPayable: 48,
        status: "PENDING",
        items: JSON.stringify([
          { label: "Dr. Elena Vance Consultation", qty: 1, price: 320 },
        ]),
      },
      {
        invoiceNumber: "INV-AC-2026-089",
        userId: patientUser.id,
        title: "Essential Vitality Lab Screening",
        amount: 195,
        insuranceCovered: 0,
        patientPayable: 195,
        status: "PAID",
        paymentMethod: "Visa •••• 4242",
        paidAt: new Date("2026-11-14"),
        items: JSON.stringify([
          { label: "CBC, Lipid Profile & HbA1c", qty: 1, price: 120 },
          { label: "12-Lead Digital ECG", qty: 1, price: 75 },
        ]),
      },
      {
        invoiceNumber: "INV-AC-2026-094",
        userId: patientUser.id,
        title: "4D Echocardiogram & Diagnostic Labs",
        amount: 580,
        insuranceCovered: 493,
        patientPayable: 87,
        status: "INSURANCE_CLAIMED",
        items: JSON.stringify([
          { label: "4D Color Doppler Echocardiogram", qty: 1, price: 420 },
          { label: "Comprehensive Metabolic Panel", qty: 1, price: 160 },
        ]),
      },
    ],
  });

  await prisma.prescription.createMany({
    data: [
      {
        userId: patientUser.id,
        doctorName: "Dr. Elena Vance",
        departmentName: "Cardiology",
        date: "2026-11-20",
        diagnosis: "Mild Essential Hypertension & Preventive Lipid Optimization",
        medications: JSON.stringify([
          { name: "Rosuvastatin 10mg", dosage: "1 tablet at bedtime", duration: "90 days" },
          { name: "Omega-3 EPA/DHA 1000mg", dosage: "1 softgel daily", duration: "60 days" },
        ]),
        reportSummary:
          "Ejection fraction 62%, normal valve morphology, zero regional wall motion abnormalities. Fasting LDL improved to 88 mg/dL. Continue brisk 30-min walks 5x/week.",
        notes: "Follow-up echo in 6 months.",
      },
      {
        userId: patientUser.id,
        doctorName: "Dr. David Chen",
        departmentName: "Diagnostics",
        date: "2026-11-14",
        diagnosis: "Annual Executive Biomarker Panel — Optimal",
        medications: JSON.stringify([
          { name: "Vitamin D3 2000 IU", dosage: "1 capsule after breakfast", duration: "60 days" },
        ]),
        reportSummary:
          "CBC, HbA1c (5.1%), Renal & Hepatic profiles all within optimal reference intervals. Vitamin D3 mildly low at 26 ng/mL.",
      },
    ],
  });

  await prisma.message.create({
    data: {
      name: "Oliver Sterling",
      email: "oliver.sterling@example.com",
      phone: "+1 (212) 555-0165",
      subject: "Corporate Health Plan Partnership",
      message: "We would like to onboard 140 employees in New York and London onto AuraCare Direct Billing.",
      type: "CONTACT",
      status: "NEW",
    },
  });

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
