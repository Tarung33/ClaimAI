import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

// Import models
import User from './models/User.js';
import InsuranceCompany from './models/InsuranceCompany.js';
import Policy from './models/Policy.js';
import UserPolicy from './models/UserPolicy.js';
import GovtScheme from './models/GovtScheme.js';
import Claim from './models/Claim.js';

dotenv.config();

// Realistic Indian Insurance Companies
const insuranceCompanies = [
    {
        name: 'Star Health Insurance',
        code: 'STAR',
        type: 'health',
        logo: 'https://www.starhealth.in/sites/all/themes/developer/developer_designer/logo.png',
        website: 'https://www.starhealth.in',
        contactNumber: '1800-102-4477',
        email: 'customercare@starhealth.in',
        address: 'No.1, New Tank Street, Valluvar Kottam High Road, Nungambakkam, Chennai - 600034',
        claimSettlementRatio: 91.2,
        networkHospitals: 14000,
        rating: 4.5,
        isActive: true
    },
    {
        name: 'HDFC ERGO Health Insurance',
        code: 'HDFC',
        type: 'health',
        logo: 'https://www.hdfcergo.com/images/hdfc-ergo-logo.svg',
        website: 'https://www.hdfcergo.com',
        contactNumber: '1800-2700-700',
        email: 'care@hdfcergo.com',
        address: 'HDFC ERGO General Insurance, 1st Floor, HDFC House, 165-166, Backbay Reclamation, Mumbai - 400020',
        claimSettlementRatio: 93.5,
        networkHospitals: 13000,
        rating: 4.6,
        isActive: true
    },
    {
        name: 'ICICI Lombard',
        code: 'ICICI',
        type: 'health',
        logo: 'https://www.icicilombard.com/images/icici-lombard-logo.svg',
        website: 'https://www.icicilombard.com',
        contactNumber: '1800-2666',
        email: 'customersupport@icicilombard.com',
        address: 'ICICI Lombard House, 414, Veer Savarkar Marg, Prabhadevi, Mumbai - 400025',
        claimSettlementRatio: 95.8,
        networkHospitals: 10000,
        rating: 4.4,
        isActive: true
    },
    {
        name: 'Max Bupa Health Insurance',
        code: 'MAXBUPA',
        type: 'health',
        logo: 'https://www.maxbupa.com/images/max-bupa-logo.svg',
        website: 'https://www.nivabupa.com',
        contactNumber: '1800-200-5577',
        email: 'info@maxbupa.com',
        address: 'Max Bupa Health Insurance, Max House, 1 Dr. Jha Marg, Okhla, New Delhi - 110020',
        claimSettlementRatio: 89.7,
        networkHospitals: 8500,
        rating: 4.3,
        isActive: true
    },
    {
        name: 'LIC of India',
        code: 'LIC',
        type: 'life',
        logo: 'https://licindia.in/images/lic-logo.svg',
        website: 'https://licindia.in',
        contactNumber: '1800-5010-222',
        email: 'customerzone@licindia.com',
        address: 'Yogakshema Building, Jeevan Bima Marg, Mumbai - 400021',
        claimSettlementRatio: 98.3,
        networkHospitals: 0,
        rating: 4.7,
        isActive: true
    }
];

// Realistic Health Insurance Policies
const policies = [
    {
        name: 'Star Comprehensive Insurance',
        type: 'health',
        subType: 'comprehensive',
        description: 'Complete health coverage with cashless hospitalization, day care treatments, and annual health checkups for individuals and families.',
        premiumRange: { min: 8500, max: 45000 },
        sumInsuredRange: { min: 300000, max: 10000000 },
        ageLimit: { min: 18, max: 65 },
        coverage: [
            'Hospitalization expenses including room rent, nursing, ICU charges',
            'Pre and post hospitalization expenses (60 days before, 90 days after)',
            'Day care treatments (over 500 procedures covered)',
            'Ambulance charges up to ₹2,500 per hospitalization',
            'Organ donor expenses',
            'AYUSH treatment coverage',
            'Annual health checkup',
            'Maternity benefits after 2 year waiting period',
            'New born baby coverage from day 1',
            'Mental illness coverage as per Mental Healthcare Act'
        ],
        exclusions: [
            'Pre-existing diseases - 36 months waiting period',
            'Cosmetic or plastic surgery unless required due to accident',
            'Dental treatment unless requiring hospitalization',
            'Spectacles, contact lenses and hearing aids',
            'Treatment for obesity and weight control',
            'Self-inflicted injuries or suicide attempts',
            'War, nuclear weapons, terrorism related injuries',
            'Infertility treatments',
            'Experimental or unproven treatments',
            'Outpatient consultation and medicines'
        ],
        waitingPeriods: [
            { condition: 'Pre-existing diseases', duration: 36, unit: 'months' },
            { condition: 'Specific diseases (hernia, cataract, joint replacement)', duration: 24, unit: 'months' },
            { condition: 'Maternity benefits', duration: 24, unit: 'months' },
            { condition: 'Initial waiting period', duration: 30, unit: 'days' }
        ],
        documents: ['Identity proof', 'Address proof', 'Age proof', 'Medical reports if above 45 years', 'Photographs'],
        features: {
            cashlessHospitalization: true,
            noClaimBonus: 50,
            roomRentLimit: '1% of sum insured',
            copayment: 0,
            prePostHospitalization: { pre: 60, post: 90 }
        },
        isActive: true
    },
    {
        name: 'HDFC ERGO Optima Secure',
        type: 'health',
        subType: 'family_floater',
        description: 'Family floater health insurance with unlimited restoration benefit and no claim bonus up to 100%.',
        premiumRange: { min: 12000, max: 65000 },
        sumInsuredRange: { min: 500000, max: 20000000 },
        ageLimit: { min: 18, max: 65 },
        coverage: [
            'In-patient hospitalization',
            'Pre and post hospitalization (30 days pre, 60 days post)',
            'Day care procedures',
            'Domiciliary hospitalization',
            'Unlimited automatic restoration',
            'Road ambulance up to ₹5,000',
            'Air ambulance up to ₹2,50,000',
            'Organ donor treatment',
            'Modern treatment methods (robotic surgery, stem cell therapy)',
            'Bariatric surgery coverage'
        ],
        exclusions: [
            'Pre-existing diseases - 48 months waiting period',
            'First 30 days waiting period except accidents',
            'Treatment received outside India',
            'Non-allopathic treatment above sub-limits',
            'Congenital diseases or defects',
            'Sexually transmitted diseases',
            'Adventure sports injuries',
            'Treatment for alcoholism or drug addiction'
        ],
        waitingPeriods: [
            { condition: 'Pre-existing diseases', duration: 48, unit: 'months' },
            { condition: 'Cataract, hernia, joint replacement, etc.', duration: 24, unit: 'months' },
            { condition: 'Initial waiting period', duration: 30, unit: 'days' }
        ],
        documents: ['PAN Card', 'Aadhaar Card', 'Medical history declaration', 'Photographs'],
        features: {
            cashlessHospitalization: true,
            noClaimBonus: 100,
            roomRentLimit: 'No limit',
            copayment: 0,
            prePostHospitalization: { pre: 30, post: 60 }
        },
        isActive: true
    },
    {
        name: 'ICICI Lombard Complete Health',
        type: 'health',
        subType: 'individual',
        description: 'Comprehensive individual health plan with critical illness cover and wellness benefits.',
        premiumRange: { min: 7500, max: 55000 },
        sumInsuredRange: { min: 200000, max: 15000000 },
        ageLimit: { min: 5, max: 70 },
        coverage: [
            'Hospitalization for illness and accidents',
            'Pre and post hospitalization expenses',
            'Daycare treatments - 541 procedures',
            'Domiciliary treatment',
            'Ambulance expenses',
            'Critical illness cover (36 conditions)',
            'Personal accident cover',
            'OPD expenses up to ₹10,000',
            'Vaccination expenses for children',
            'Worldwide emergency coverage'
        ],
        exclusions: [
            'Pre-existing conditions - 36 months',
            'Cosmetic treatments',
            'Dental unless hospitalization required',
            'Fertility treatment',
            'Intentional self-injury',
            'Weight reduction treatment',
            'Rest cure and rehabilitation'
        ],
        waitingPeriods: [
            { condition: 'Pre-existing diseases', duration: 36, unit: 'months' },
            { condition: 'Specific conditions', duration: 24, unit: 'months' },
            { condition: 'Initial waiting', duration: 30, unit: 'days' }
        ],
        documents: ['ID Proof', 'Age Proof', 'Address Proof', 'Medical tests for sum insured above 10L'],
        features: {
            cashlessHospitalization: true,
            noClaimBonus: 50,
            roomRentLimit: '1.5% of sum insured',
            copayment: 10,
            prePostHospitalization: { pre: 60, post: 120 }
        },
        isActive: true
    }
];

// Government Schemes
const govtSchemes = [
    {
        name: 'Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
        code: 'PMJAY',
        type: 'health',
        description: 'World\'s largest government-funded healthcare program providing ₹5 lakh health cover per family per year for secondary and tertiary care hospitalization.',
        eligibility: [
            'Families identified based on SECC 2011 data',
            'Deprived rural families and urban worker families',
            'Automatic inclusion categories: SC/ST households, households with no adult male member',
            'No enrollment fees or premium'
        ],
        benefits: [
            '₹5,00,000 coverage per family per year',
            'Cashless treatment at empaneled hospitals',
            'Coverage of 1,393 medical packages',
            'All pre-existing conditions covered from day 1',
            'No cap on family size or age',
            'Transport allowance',
            '3 days pre and 15 days post hospitalization expenses'
        ],
        coverage: [
            'Secondary care hospitalization',
            'Tertiary care including cardiac surgery, neurosurgery',
            'Cancer treatment',
            'Knee and hip replacement',
            'All systemic illnesses requiring hospitalization',
            'Post-operative care'
        ],
        exclusions: [
            'OPD treatments',
            'Organ transplant',
            'Cosmetic procedures',
            'Fertility treatments',
            'Drug rehabilitation'
        ],
        documents: ['Aadhaar Card', 'Ration Card', 'PM-JAY Card (Golden Card)', 'SECC data verification'],
        applicationProcess: 'Visit Common Service Centre (CSC) or Ayushman Bharat beneficiary identification portal with Aadhaar and ration card for eligibility check and PM-JAY card generation.',
        website: 'https://pmjay.gov.in',
        helpline: '14555',
        isActive: true
    },
    {
        name: 'Central Government Health Scheme (CGHS)',
        code: 'CGHS',
        type: 'health',
        description: 'Comprehensive health care scheme for central government employees, pensioners, and their eligible family members.',
        eligibility: [
            'Central Government employees',
            'Pensioners of Central Government',
            'Members of Parliament',
            'Judges of Supreme Court and High Courts',
            'Freedom fighters',
            'Eligible family members'
        ],
        benefits: [
            'OPD treatment at CGHS dispensaries',
            'Hospitalization at government and empaneled private hospitals',
            'Specialist consultation',
            'Diagnostic tests',
            'Medicines',
            'Ayurveda, Homeopathy, and Unani treatment',
            'Dental treatment',
            'Eye care'
        ],
        coverage: [
            'All medical conditions requiring treatment',
            'Pre and post hospitalization expenses',
            'Maternity benefits',
            'Emergency treatment anywhere in India',
            'Chronic disease management'
        ],
        exclusions: [
            'Cosmetic surgery',
            'Artificial insemination',
            'Treatment of alcoholism and drug addiction'
        ],
        documents: ['CGHS Card', 'Identity Card', 'Referral from CGHS dispensary for specialist treatment'],
        applicationProcess: 'Apply online through CGHS portal or visit CGHS dispensary with employment documents for new card application.',
        website: 'https://cghs.gov.in',
        helpline: '1800-11-8086',
        isActive: true
    },
    {
        name: 'Employees State Insurance (ESI) Scheme',
        code: 'ESI',
        type: 'health',
        description: 'Social security scheme for Indian workers providing medical, sickness, maternity, and disability benefits.',
        eligibility: [
            'Employees earning up to ₹21,000 per month',
            'Factories with 10 or more workers',
            'Other specified establishments with 20 or more employees',
            'Family members of insured persons'
        ],
        benefits: [
            'Full medical care for self and family',
            'Sickness benefit - 70% of wages for up to 91 days',
            'Maternity benefit - 100% wages for 26 weeks',
            'Disability benefit - 90% wages',
            'Dependent benefit for family if worker dies',
            'Funeral expenses up to ₹15,000',
            'Unemployment allowance (RGSKY)'
        ],
        coverage: [
            'Outpatient treatment',
            'Inpatient treatment at ESI hospitals',
            'Specialist treatment',
            'Maternity care',
            'Surgical treatment',
            'Super specialty treatment at empaneled hospitals'
        ],
        exclusions: [
            'Cosmetic surgery',
            'Treatment for self-inflicted injuries',
            'Treatment for injuries during misconduct'
        ],
        documents: ['ESI Card', 'Aadhaar Card', 'Employment details'],
        applicationProcess: 'Employer registers on ESIC portal. Employee gets ESI number and can generate Pehchan Card for treatment.',
        website: 'https://esic.nic.in',
        helpline: '1800-11-2526',
        isActive: true
    }
];

// Seed function
const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI, {
            ssl: true,
            tls: true,
            tlsAllowInvalidCertificates: false,
            retryWrites: true,
            w: 'majority',
            serverSelectionTimeoutMS: 30000,
            socketTimeoutMS: 60000,
        });
        console.log('✅ Connected to MongoDB');

        // Clear existing data (optional - comment out if you want to keep existing data)
        console.log('🗑️ Clearing existing data...');
        await InsuranceCompany.deleteMany({});
        await Policy.deleteMany({});
        await GovtScheme.deleteMany({});
        console.log('✅ Existing data cleared');

        // Insert Insurance Companies
        console.log('📋 Inserting insurance companies...');
        const companies = await InsuranceCompany.insertMany(insuranceCompanies);
        console.log(`✅ Inserted ${companies.length} insurance companies`);

        // Insert Policies with company references
        console.log('📋 Inserting policies...');
        const policiesWithCompany = policies.map((policy, index) => ({
            ...policy,
            company: companies[index % companies.length]._id
        }));
        const insertedPolicies = await Policy.insertMany(policiesWithCompany);
        console.log(`✅ Inserted ${insertedPolicies.length} policies`);

        // Insert Government Schemes
        console.log('📋 Inserting government schemes...');
        const schemes = await GovtScheme.insertMany(govtSchemes);
        console.log(`✅ Inserted ${schemes.length} government schemes`);

        // Create a demo user with policies
        console.log('👤 Creating demo user...');
        const existingUser = await User.findOne({ email: 'demo@claimai.com' });

        let demoUser;
        if (!existingUser) {
            const hashedPassword = await bcrypt.hash('Demo@123', 10);
            demoUser = await User.create({
                name: 'Rajesh Kumar',
                email: 'demo@claimai.com',
                phone: '9876543210',
                password: hashedPassword,
                dateOfBirth: new Date('1985-06-15'),
                gender: 'male',
                address: {
                    street: '42, Sector 18',
                    city: 'Gurugram',
                    state: 'Haryana',
                    pincode: '122001',
                    country: 'India'
                }
            });
            console.log('✅ Demo user created');
        } else {
            demoUser = existingUser;
            console.log('ℹ️ Demo user already exists');
        }

        // Create demo user policies
        console.log('📋 Creating demo user policies...');
        await UserPolicy.deleteMany({ user: demoUser._id });

        const userPolicies = [
            {
                user: demoUser._id,
                policy: insertedPolicies[0]._id,
                policyNumber: 'STAR/HLT/2024/1234567',
                startDate: new Date('2024-01-15'),
                endDate: new Date('2025-01-14'),
                sumInsured: 500000,
                premium: { amount: 12500, frequency: 'yearly' },
                status: 'active',
                members: [
                    { name: 'Rajesh Kumar', relationship: 'self', dateOfBirth: new Date('1985-06-15'), gender: 'male' },
                    { name: 'Priya Kumar', relationship: 'spouse', dateOfBirth: new Date('1988-03-22'), gender: 'female' },
                    { name: 'Aryan Kumar', relationship: 'child', dateOfBirth: new Date('2015-09-10'), gender: 'male' }
                ],
                nomineeDetails: {
                    name: 'Priya Kumar',
                    relationship: 'spouse',
                    phone: '9876543211'
                }
            },
            {
                user: demoUser._id,
                policy: insertedPolicies[1]._id,
                policyNumber: 'HDFC/OPT/2023/8765432',
                startDate: new Date('2023-06-01'),
                endDate: new Date('2024-05-31'),
                sumInsured: 1000000,
                premium: { amount: 18500, frequency: 'yearly' },
                status: 'expired',
                members: [
                    { name: 'Rajesh Kumar', relationship: 'self', dateOfBirth: new Date('1985-06-15'), gender: 'male' }
                ],
                nomineeDetails: {
                    name: 'Priya Kumar',
                    relationship: 'spouse',
                    phone: '9876543211'
                }
            }
        ];

        await UserPolicy.insertMany(userPolicies);
        console.log(`✅ Created ${userPolicies.length} policies for demo user`);

        // Create demo claims
        console.log('📋 Creating demo claims...');
        await Claim.deleteMany({ user: demoUser._id });

        const claims = [
            {
                user: demoUser._id,
                userPolicy: (await UserPolicy.findOne({ policyNumber: 'STAR/HLT/2024/1234567' }))._id,
                claimNumber: 'CLM/2024/001234',
                type: 'cashless',
                status: 'approved',
                amount: {
                    claimed: 75000,
                    approved: 72000,
                    paid: 72000
                },
                hospitalization: {
                    hospital: 'Apollo Hospital, Delhi',
                    admissionDate: new Date('2024-08-15'),
                    dischargeDate: new Date('2024-08-18'),
                    diagnosis: 'Acute Appendicitis',
                    treatment: 'Laparoscopic Appendectomy'
                },
                timeline: [
                    { status: 'submitted', date: new Date('2024-08-15'), remarks: 'Pre-authorization request submitted' },
                    { status: 'under_review', date: new Date('2024-08-15'), remarks: 'Documents verified' },
                    { status: 'approved', date: new Date('2024-08-16'), remarks: 'Cashless approved for ₹80,000' },
                    { status: 'settled', date: new Date('2024-08-20'), remarks: 'Claim settled, ₹72,000 paid to hospital' }
                ],
                documents: []
            },
            {
                user: demoUser._id,
                userPolicy: (await UserPolicy.findOne({ policyNumber: 'STAR/HLT/2024/1234567' }))._id,
                claimNumber: 'CLM/2024/002567',
                type: 'reimbursement',
                status: 'pending',
                amount: {
                    claimed: 25000,
                    approved: 0,
                    paid: 0
                },
                hospitalization: {
                    hospital: 'City Care Nursing Home',
                    admissionDate: new Date('2025-01-10'),
                    dischargeDate: new Date('2025-01-12'),
                    diagnosis: 'Viral Fever with Dehydration',
                    treatment: 'IV Fluids, Medication'
                },
                timeline: [
                    { status: 'submitted', date: new Date('2025-01-20'), remarks: 'Reimbursement claim submitted' },
                    { status: 'under_review', date: new Date('2025-01-22'), remarks: 'Pending document verification' }
                ],
                documents: []
            }
        ];

        await Claim.insertMany(claims);
        console.log(`✅ Created ${claims.length} demo claims`);

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('\n📱 Demo Login Credentials:');
        console.log('   Email: demo@claimai.com');
        console.log('   Password: Demo@123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
