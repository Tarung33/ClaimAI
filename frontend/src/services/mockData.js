// Mock data for demo purposes - works without database connection

export const mockUser = {
    _id: 'demo-user-001',
    name: 'Rajesh Kumar',
    email: 'demo@claimai.com',
    phone: '9876543210',
    appInsuranceId: 'CLAIM-847291',
    dateOfBirth: '1985-06-15',
    gender: 'male',
    address: {
        street: '42, Sector 18',
        city: 'Gurugram',
        state: 'Haryana',
        pincode: '122001',
        country: 'India'
    }
};

export const mockDocuments = [
    {
        _id: 'doc-001',
        originalName: 'Star_Health_Policy_2024.pdf',
        type: 'policy',
        category: 'insurance_policy',
        fileSize: 245678,
        mimeType: 'application/pdf',
        ocrStatus: 'completed',
        ocrText: `STAR HEALTH INSURANCE POLICY
        
Policy Number: STAR/HLT/2024/1234567
Policy Holder: Rajesh Kumar
Sum Insured: ₹5,00,000

COVERAGE:
- Hospitalization expenses including room rent, nursing, ICU charges
- Pre and post hospitalization expenses (60 days before, 90 days after)
- Day care treatments (over 500 procedures covered)
- Ambulance charges up to ₹2,500 per hospitalization
- Organ donor expenses
- AYUSH treatment coverage
- Annual health checkup
- Maternity benefits after 2 year waiting period

EXCLUSIONS:
- Pre-existing diseases: 36 months waiting period
- Cosmetic or plastic surgery unless required due to accident
- Dental treatment unless requiring hospitalization
- Spectacles, contact lenses and hearing aids
- Treatment for obesity and weight control
- Self-inflicted injuries

WAITING PERIODS:
- Pre-existing diseases: 36 months
- Specific diseases (hernia, cataract): 24 months
- Maternity benefits: 24 months
- Initial waiting period: 30 days

CO-PAYMENT: Nil
ROOM RENT LIMIT: 1% of sum insured per day
NO CLAIM BONUS: 50% cumulative`,
        createdAt: '2024-01-15T10:30:00Z'
    },
    {
        _id: 'doc-002',
        originalName: 'Hospital_Bill_Apollo.pdf',
        type: 'medical_bill',
        category: 'hospital_bill',
        fileSize: 156234,
        mimeType: 'application/pdf',
        ocrStatus: 'completed',
        ocrText: `APOLLO HOSPITALS
Tax Invoice / Bill

Patient Name: Rajesh Kumar
UHID: APL2024087654
Admission Date: 15-Aug-2024
Discharge Date: 18-Aug-2024

Diagnosis: Acute Appendicitis
Procedure: Laparoscopic Appendectomy

BILL DETAILS:
Room Charges (3 days): ₹15,000
Surgery Charges: ₹35,000
Medicines & Consumables: ₹12,500
Investigation Charges: ₹5,500
Anesthesia Charges: ₹4,000
Doctor Visit Charges: ₹3,000

GROSS AMOUNT: ₹75,000
DISCOUNT: ₹3,000
NET PAYABLE: ₹72,000

Insurance Claim Reference: CLM/2024/001234`,
        createdAt: '2024-08-20T14:45:00Z'
    },
    {
        _id: 'doc-003',
        originalName: 'Prescription_CityClinic.jpg',
        type: 'prescription',
        category: 'medical_record',
        fileSize: 89456,
        mimeType: 'image/jpeg',
        ocrStatus: 'completed',
        ocrText: `CITY MEDICAL CLINIC
Dr. Amit Sharma, MBBS, MD
Reg No: DMC/2010/12345

Patient: Rajesh Kumar
Date: 10-Jan-2025

Diagnosis: Viral Fever with Dehydration

Rx:
1. Tab Paracetamol 650mg - 1 tab TDS x 5 days
2. Tab Azithromycin 500mg - 1 tab OD x 3 days
3. ORS Sachets - 2-3 sachets per day
4. Rest and plenty of fluids

Advised: Blood test if fever persists beyond 5 days
Review after 5 days

Dr. Amit Sharma`,
        createdAt: '2025-01-10T09:15:00Z'
    }
];

export const mockPolicies = [
    {
        _id: 'policy-001',
        policyNumber: 'STAR/HLT/2024/1234567',
        name: 'Star Comprehensive Insurance',
        company: 'Star Health Insurance',
        type: 'health',
        status: 'active',
        startDate: '2024-01-15',
        endDate: '2025-01-14',
        sumInsured: 500000,
        premium: 12500,
        members: [
            { name: 'Rajesh Kumar', relationship: 'self', age: 39 },
            { name: 'Priya Kumar', relationship: 'spouse', age: 36 },
            { name: 'Aryan Kumar', relationship: 'child', age: 9 }
        ],
        coverage: [
            'Hospitalization expenses',
            'Pre & post hospitalization (60/90 days)',
            'Day care treatments',
            'Ambulance charges',
            'AYUSH treatment'
        ],
        exclusions: [
            'Pre-existing diseases (36 months waiting)',
            'Cosmetic surgery',
            'Dental treatment',
            'Weight control treatment'
        ]
    },
    {
        _id: 'policy-002',
        policyNumber: 'HDFC/OPT/2023/8765432',
        name: 'HDFC ERGO Optima Secure',
        company: 'HDFC ERGO',
        type: 'health',
        status: 'expired',
        startDate: '2023-06-01',
        endDate: '2024-05-31',
        sumInsured: 1000000,
        premium: 18500,
        members: [
            { name: 'Rajesh Kumar', relationship: 'self', age: 39 }
        ],
        coverage: [
            'In-patient hospitalization',
            'Unlimited restoration',
            'Air ambulance',
            'Modern treatment methods'
        ],
        exclusions: [
            'Pre-existing diseases (48 months)',
            'Adventure sports injuries',
            'Treatment outside India'
        ]
    }
];

export const mockClaims = [
    {
        _id: 'claim-001',
        claimNumber: 'CLM/2024/001234',
        policyNumber: 'STAR/HLT/2024/1234567',
        type: 'cashless',
        status: 'approved',
        amount: {
            claimed: 75000,
            approved: 72000,
            paid: 72000
        },
        hospital: 'Apollo Hospital, Delhi',
        admissionDate: '2024-08-15',
        dischargeDate: '2024-08-18',
        diagnosis: 'Acute Appendicitis',
        treatment: 'Laparoscopic Appendectomy',
        timeline: [
            { status: 'Submitted', date: '2024-08-15', remarks: 'Pre-authorization request' },
            { status: 'Under Review', date: '2024-08-15', remarks: 'Documents verified' },
            { status: 'Approved', date: '2024-08-16', remarks: 'Cashless approved ₹80,000' },
            { status: 'Settled', date: '2024-08-20', remarks: '₹72,000 paid to hospital' }
        ]
    },
    {
        _id: 'claim-002',
        claimNumber: 'CLM/2024/002567',
        policyNumber: 'STAR/HLT/2024/1234567',
        type: 'reimbursement',
        status: 'pending',
        amount: {
            claimed: 25000,
            approved: 0,
            paid: 0
        },
        hospital: 'City Care Nursing Home',
        admissionDate: '2025-01-10',
        dischargeDate: '2025-01-12',
        diagnosis: 'Viral Fever with Dehydration',
        treatment: 'IV Fluids, Medication',
        timeline: [
            { status: 'Submitted', date: '2025-01-20', remarks: 'Reimbursement claim submitted' },
            { status: 'Under Review', date: '2025-01-22', remarks: 'Pending document verification' }
        ]
    }
];

export const mockGovtSchemes = [
    {
        _id: 'scheme-001',
        name: 'Ayushman Bharat (PM-JAY)',
        code: 'PMJAY',
        coverage: '₹5,00,000 per family per year',
        description: 'World\'s largest government-funded healthcare program',
        eligibility: [
            'Families identified in SECC 2011 data',
            'Deprived rural families',
            'Urban worker families'
        ],
        benefits: [
            'Cashless treatment at empaneled hospitals',
            'Pre-existing conditions covered from day 1',
            'No cap on family size or age'
        ],
        helpline: '14555',
        website: 'https://pmjay.gov.in'
    },
    {
        _id: 'scheme-002',
        name: 'Employees State Insurance (ESI)',
        code: 'ESI',
        coverage: 'Full medical care for self and family',
        description: 'Social security scheme for Indian workers',
        eligibility: [
            'Employees earning up to ₹21,000/month',
            'Factories with 10+ workers'
        ],
        benefits: [
            'OPD and IPD treatment',
            'Sickness benefit - 70% wages',
            'Maternity benefit - 100% wages for 26 weeks'
        ],
        helpline: '1800-11-2526',
        website: 'https://esic.nic.in'
    }
];

export const mockStats = {
    documents: 3,
    policies: 2,
    activePolicies: 1,
    claims: 2,
    pendingClaims: 1,
    approvedClaims: 1,
    totalCovered: 500000
};

// Sample policy text for analyzer demo
export const samplePolicyText = `
================================================================================
                    HDFC ERGO OPTIMA SECURE HEALTH INSURANCE
                              POLICY DOCUMENT
================================================================================

POLICY DETAILS:
Policy Number: HDFC/OPT/2024/9876543
Policy Holder: Mr. Amit Sharma
Date of Birth: 15-Mar-1985
Policy Period: 01-Jan-2024 to 31-Dec-2024
Sum Insured: ₹10,00,000 (Ten Lakhs)
Premium Paid: ₹18,500 (Inclusive of GST)
Plan Type: Family Floater

FAMILY MEMBERS COVERED:
1. Mr. Amit Sharma (Self) - Age 39
2. Mrs. Priya Sharma (Spouse) - Age 36
3. Master Arjun Sharma (Son) - Age 12
4. Miss Ananya Sharma (Daughter) - Age 8

================================================================================
                              BENEFITS COVERED
================================================================================

1. In-Patient Hospitalization
   Complete coverage for hospitalization expenses including room rent, nursing 
   charges, ICU/ICCU charges, surgeon fees, anesthetist fees, medical practitioner 
   fees, medicines, drugs, consumables, blood, oxygen, and OT charges.

2. Pre-Hospitalization Expenses
   Covered for 60 days prior to hospitalization including doctor consultations,
   diagnostic tests, and medicines related to the condition requiring hospitalization.

3. Post-Hospitalization Expenses  
   Covered for 180 days after discharge including follow-up consultations, 
   diagnostic tests, and prescribed medicines.

4. Day Care Procedures
   Over 586 day care procedures covered that require less than 24 hours 
   hospitalization including dialysis, chemotherapy, radiotherapy, eye surgeries, 
   lithotripsy, and more.

5. Ambulance Expenses
   Road ambulance up to ₹5,000 per hospitalization.
   Air ambulance up to ₹2,50,000 per policy year in case of emergencies.

6. Organ Donor Expenses
   Medical expenses for organ donor covered up to 10% of sum insured.

7. AYUSH Treatment
   Ayurveda, Yoga, Unani, Siddha, and Homeopathy treatment covered at 
   recognized AYUSH hospitals.

8. Domiciliary Hospitalization
   Treatment at home covered when hospitalization is required but not possible 
   due to non-availability of beds or patient condition.

9. Mental Illness Coverage
   In-patient treatment for mental illness as per Mental Healthcare Act 2017.

10. Maternity Benefits (After 36 months waiting period)
    Normal delivery: Up to ₹50,000
    C-Section: Up to ₹75,000
    New born baby covered for 90 days from birth.

11. Automatic Restoration
    100% automatic restoration of sum insured once in a policy year,
    available for different illness.

12. No Claim Bonus
    50% increase in sum insured for every claim-free year, up to maximum 100%.

13. Annual Health Checkup
    Free annual health checkup worth ₹5,000 for primary insured.

================================================================================
                              EXCLUSIONS
================================================================================

The following are NOT covered under this policy:

1. Pre-existing Diseases
   Any condition that existed before the first policy date. Subject to 48 months 
   waiting period. Conditions include diabetes, hypertension, thyroid disorders,
   heart disease, kidney disease, asthma, and any chronic illness.

2. Cosmetic or Plastic Surgery
   Treatment for beautification or cosmetic enhancement unless required due to 
   accident or medically necessary reconstruction.

3. Dental Treatment
   Routine dental care, dentures, braces, or dental surgery unless requiring 
   hospitalization due to accident.

4. Eye Care
   Spectacles, contact lenses, laser eye surgery for refractive errors.
   Cataract surgery covered after 24 months waiting period.

5. Obesity Treatment
   Weight reduction programs, bariatric surgery, liposuction unless medically 
   necessary with BMI above 40.

6. Self-Inflicted Injuries
   Injuries or illness resulting from intentional self-harm, suicide attempt, 
   or participation in criminal activities.

7. War and Nuclear Risks
   Injuries due to war, invasion, terrorism, nuclear contamination.

8. Infertility Treatment
   IVF, IUI, ICSI, surrogacy, or any infertility-related procedures.

9. Experimental Treatment
   Unproven or experimental procedures not approved by medical authorities.

10. Adventure Sports
    Injuries during mountaineering, bungee jumping, skydiving, motor racing,
    or other hazardous sports unless declared.

================================================================================
                           WAITING PERIODS
================================================================================

- Initial Waiting Period: 30 days from policy start date
  (Does not apply to accidents)

- Pre-existing Diseases: 48 months (4 years)

- Specific Diseases: 24 months
  Includes: Cataract, hernia, hydrocele, joint replacement, fistula, piles,
  sinusitis, hysterectomy, benign prostatic hypertrophy, kidney stones,
  gallbladder stones, gout, and osteoarthritis.

- Maternity: 36 months from first policy date

================================================================================
                          CLAIM PROCEDURE
================================================================================

FOR CASHLESS CLAIMS:
1. Admission at network hospital
2. Show HDFC ERGO health card at hospital TPA desk
3. Hospital sends pre-authorization to insurer
4. Approval typically within 2-4 hours
5. Treatment done, final bill settled directly

FOR REIMBURSEMENT CLAIMS:
1. Intimate within 48 hours of hospitalization
2. Submit documents within 15 days of discharge
3. Required documents:
   - Claim form duly filled
   - Hospital discharge summary
   - Original hospital bills and receipts
   - Prescription copies
   - Investigation reports and X-rays
   - Doctor certificate with diagnosis
   - KYC documents
4. Claim processed within 30 days

================================================================================
                          IMPORTANT CONDITIONS
================================================================================

CO-PAYMENT:
- Nil for insured below 60 years
- 10% co-payment for insured aged 60-70 years
- 20% co-payment for insured above 70 years

ROOM RENT LIMIT:
- No room rent capping - any room category allowed

NETWORK HOSPITALS:
- Over 13,000 network hospitals across India
- Cashless facility available only at network hospitals
- For non-network hospitals, reimbursement claims will be processed

DEDUCTIBLE:
- No deductible applicable

FREE LOOK PERIOD:
- 15 days from policy receipt to cancel if not satisfied

POLICY RENEWAL:
- Lifetime renewability guaranteed
- Grace period of 30 days for renewal

================================================================================
                         CUSTOMER SUPPORT
================================================================================

24x7 Toll Free: 1800-2700-700
Email: healthclaims@hdfcergo.com
Website: www.hdfcergo.com
App: HDFC ERGO Insurance App

For emergencies: +91-22-6234-6234

================================================================================
`;

