import 'models.dart';

class SeedData {
  static UserProfile get activeOwner => UserProfile(
    id: 'owner_charan',
    name: 'Charan',
    email: 'charan.owner@buildzync.com',
    phone: '+94 77 123 4567',
    isAuthenticated: true,
    isGuest: false,
  );

  static List<Contractor> get contractors => [
    Contractor(
      id: 'c1_harborline',
      name: 'Harborline Builders',
      location: 'Colombo & Suburbs',
      services: ['Residential', 'Renovations', 'Commercial'],
      verificationBadge: 'Verified Scope',
      thumbnail: 'assets/images/phase1/hero_villa.png',
      portfolioPhotos: [
        'assets/images/phase1/hero_villa.png',
        'assets/images/phase1/portfolio_1.png',
        'assets/images/phase1/portfolio_2.png',
        'assets/images/site_survey.jpg',
      ],
      rating: 4.8,
      reviewCount: 32,
      experienceYears: '14 years',
      bio: 'Premier residential builder specializing in modern concrete structures and high-end architectural finishes across Western Province.',
      isSaved: true,
      cidaGrade: 'CIDA SP-1 (National High-Rise)',
      businessRegNo: 'PV-00284910',
      onTimeRate: '98%',
      previousProjects: const [
        ContractorProject(
          title: 'Lotus Grove Luxury Villa',
          category: 'Residential',
          year: '2025',
          size: '4,500 sq.ft',
          image: 'assets/images/phase1/hero_villa.png',
          description: 'Two-storey reinforced concrete structure with cantilevered balconies, infinity plunge pool and teak timber finishes.',
        ),
        ContractorProject(
          title: 'Colombo 07 Modern Residence',
          category: 'High-End Residential',
          year: '2024',
          size: '3,800 sq.ft',
          image: 'assets/images/phase1/portfolio_1.png',
          description: 'Full architectural build including smart home conduits, terrazzo flooring and structural steel pergolas.',
        ),
        ContractorProject(
          title: 'Marine Drive Commercial Studio',
          category: 'Commercial Renovation',
          year: '2023',
          size: '6,200 sq.ft',
          image: 'assets/images/phase1/portfolio_2.png',
          description: 'Facade modernization, structural retrofitting and double-glazed acoustic curtain wall installation.',
        ),
      ],
      verifiedReviews: const [
        ContractorReview(
          author: 'Dr. Asela Perera',
          project: 'Two-Storey Residence in Thalawathugoda',
          rating: 5.0,
          date: 'Dec 2025',
          comment: 'Harborline delivered exceptional structural craftsmanship. Completed the roof slab and MEP 1st fix right on schedule with clean milestone reporting.',
        ),
        ContractorReview(
          author: 'Nimal Fernando',
          project: 'Modern Villa in Rajagiriya',
          rating: 4.8,
          date: 'Aug 2025',
          comment: 'Very professional contractor. Tender quotation matched the final baseline with no hidden surprises. Highly recommended for concrete engineering.',
        ),
        ContractorReview(
          author: 'Kavitha Sivarajah',
          project: 'Apartment Complex Renovation',
          rating: 4.7,
          date: 'Mar 2025',
          comment: 'Quality of materials and waterproofing execution was top-notch. BuildZync milestone approvals kept everything transparent.',
        ),
      ],
    ),
    Contractor(
      id: 'c2_ceylon',
      name: 'Ceylon Habitat Works',
      location: 'Kandy & Central',
      services: ['Residential', 'Eco Villas', 'Extensions'],
      verificationBadge: 'Verified Scope',
      thumbnail: 'assets/images/phase1/portfolio_3.png',
      portfolioPhotos: [
        'assets/images/phase1/portfolio_3.png',
        'assets/images/hero_team.jpg',
        'assets/images/site_photo_3.jpg',
        'assets/images/site_photo_4.jpg',
      ],
      rating: 4.9,
      reviewCount: 45,
      experienceYears: '18 years',
      bio: 'Hill-country luxury residential constructors with sustainable timber and stone expertise.',
      isSaved: true,
      cidaGrade: 'CIDA M-2 (Civil & Building)',
      businessRegNo: 'PV-00192834',
      onTimeRate: '96%',
      previousProjects: const [
        ContractorProject(
          title: 'Hantana Ridge Eco Villa',
          category: 'Eco Villas',
          year: '2025',
          size: '5,200 sq.ft',
          image: 'assets/images/phase1/portfolio_3.png',
          description: 'Sustainable hill-country villa incorporating local granite retaining walls, exposed timber roof trusses, and rainwater harvesting.',
        ),
        ContractorProject(
          title: 'Peradeniya Hillside Extension',
          category: 'Residential',
          year: '2024',
          size: '2,900 sq.ft',
          image: 'assets/images/hero_team.jpg',
          description: 'Structural extension onto slope topography using reinforced grade beams and micropoling.',
        ),
      ],
      verifiedReviews: const [
        ContractorReview(
          author: 'Rohan Wickramasinghe',
          project: 'Hantana Mountain Residence',
          rating: 5.0,
          date: 'Jan 2026',
          comment: 'Honest and dependable team. They handled complex slope excavation with great care and kept site safety at the highest standard.',
        ),
        ContractorReview(
          author: 'Sunil Senanayake',
          project: 'Kandy Heritage Renovation',
          rating: 4.9,
          date: 'Oct 2025',
          comment: 'The timber carpentry and antique tile restoration was flawless. Finished on schedule and verified every inspection with photos.',
        ),
      ],
    ),
    Contractor(
      id: 'c3_summit',
      name: 'Summit Build Studio',
      location: 'Negombo & Western',
      services: ['Residential', 'Commercial', 'Steel Framing'],
      verificationBadge: 'Declared Details',
      thumbnail: 'assets/images/site_photo_1.jpg',
      portfolioPhotos: [
        'assets/images/site_photo_1.jpg',
        'assets/images/site_photo_2.jpg',
        'assets/images/phase1/portfolio_1.png',
      ],
      rating: 4.6,
      reviewCount: 19,
      experienceYears: '9 years',
      bio: 'Contemporary design-and-build specialists for single and two-story homes.',
      isSaved: false,
      cidaGrade: 'CIDA M-3 (Building)',
      businessRegNo: 'PV-00349182',
      onTimeRate: '94%',
      previousProjects: const [
        ContractorProject(
          title: 'Negombo Coastal Duplex',
          category: 'Residential',
          year: '2025',
          size: '3,400 sq.ft',
          image: 'assets/images/site_photo_1.jpg',
          description: 'Corrosion-resistant steel framing duplex with open floor plan and energy-efficient cross ventilation.',
        ),
      ],
      verifiedReviews: const [
        ContractorReview(
          author: 'Dilshan Mendis',
          project: 'Coastal Home Project',
          rating: 4.6,
          date: 'Nov 2025',
          comment: 'Fast execution and prompt milestone billing. Minor punch-list items were resolved within one week of notice.',
        ),
      ],
    ),
    Contractor(
      id: 'c4_southern',
      name: 'Southern Coastal Craft',
      location: 'Galle & Southern',
      services: ['Holiday Villas', 'Renovations'],
      verificationBadge: 'Verified Scope',
      thumbnail: 'assets/images/site_photo_4.jpg',
      portfolioPhotos: [
        'assets/images/site_photo_4.jpg',
        'assets/images/site_photo_3.jpg',
        'assets/images/phase1/hero_villa.png',
      ],
      rating: 4.7,
      reviewCount: 28,
      experienceYears: '11 years',
      bio: 'Coastal climate construction, corrosion-resistant building techniques and boutique hospitality retreats.',
      isSaved: false,
      cidaGrade: 'CIDA M-2 (Southern District)',
      businessRegNo: 'PV-00219481',
      onTimeRate: '95%',
      previousProjects: const [
        ContractorProject(
          title: 'Unawatuna Bay Beach Villa',
          category: 'Holiday Villas',
          year: '2024',
          size: '4,100 sq.ft',
          image: 'assets/images/site_photo_4.jpg',
          description: 'Tropical coastal residence with marine-grade stainless hardware, salt-resistant exterior coatings, and open veranda pavilions.',
        ),
      ],
      verifiedReviews: const [
        ContractorReview(
          author: 'Michelle Jansz',
          project: 'Boutique Villa Galle',
          rating: 4.8,
          date: 'Sep 2025',
          comment: 'Superb attention to detail for coastal conditions. They used high quality salt-resistant cement and provided daily photo logs.',
        ),
      ],
    ),
  ];

  static List<Project> get projects => [
    // 1. Active Construction Project (HillSide Residence)
    Project(
      id: 'proj_hillside',
      title: 'HillSide Residence',
      category: 'Residential',
      district: 'Kandy, Central Province',
      privateSiteAddress: 'No. 42 Lake View Path, Kandy',
      sizeDescription: '3,800 sq.ft (3 Floors, 4 Bedrooms)',
      scopeSummary: 'Complete structural construction, roof framing, plumbing, MEP, and high-spec architectural interior finishes.',
      ownerBudgetLkr: 22000000,
      isBudgetDisclosed: false,
      requestedStartDate: DateTime(2026, 1, 10),
      targetCompletionDate: DateTime(2026, 9, 30),
      status: ProjectStatus.active,
      projectImage: 'assets/images/site_survey.jpg',
      attachments: [
        ProjectAttachment(
          id: 'att_1',
          name: 'hillside-architectural-plans.pdf',
          type: 'document',
          path: 'assets/brand/buildzync_logo.png',
          sizeBytes: 4200000,
          isSharedWithContractors: true,
        ),
      ],
      reportedProgressPercent: 56,
      acceptedProgressPercent: 52,
      awardedContractorId: 'c2_ceylon',
      awardedContractorName: 'Ceylon Habitat Works',
      originalContractLkr: 19200000,
      approvedContractLkr: 19200000,
      scopeVersion: 2,
      lastUpdated: DateTime(2026, 11, 10, 11, 30),
    ),

    // 2. Tendering in Progress Project (Lakeside Residence)
    Project(
      id: 'proj_lakeside',
      title: 'Lakeside Residence',
      category: 'Residential',
      district: 'Kandy, Sri Lanka',
      privateSiteAddress: '15/A Hillcrest Road, Kandy',
      sizeDescription: '2,600 sq.ft (2 Floors)',
      scopeSummary: 'Turnkey residential house construction with reinforced concrete framework, brick masonry and timber rafters.',
      ownerBudgetLkr: 18500000,
      isBudgetDisclosed: false,
      requestedStartDate: DateTime(2026, 12, 1),
      targetCompletionDate: DateTime(2027, 8, 30),
      status: ProjectStatus.tendering,
      projectImage: 'assets/images/hero_team.jpg',
      attachments: [
        ProjectAttachment(
          id: 'att_2',
          name: 'lakeside-residence.jpg',
          type: 'image',
          path: 'assets/images/hero_team.jpg',
          sizeBytes: 180000,
          isSharedWithContractors: true,
        ),
        ProjectAttachment(
          id: 'att_3',
          name: 'Concept-floor-plan.pdf',
          type: 'document',
          path: 'assets/brand/buildzync_logo.png',
          sizeBytes: 2500000,
          isSharedWithContractors: true,
        ),
        ProjectAttachment(
          id: 'att_4',
          name: 'Site-notes.pdf',
          type: 'document',
          path: 'assets/brand/buildzync_logo.png',
          sizeBytes: 650000,
          isSharedWithContractors: false, // Private by default!
        ),
      ],
      reportedProgressPercent: 0,
      acceptedProgressPercent: 0,
      scopeVersion: 1,
      lastUpdated: DateTime(2026, 11, 9, 21, 0),
    ),

    // 3. Draft Project (Colombo Villa)
    Project(
      id: 'proj_colombo_villa',
      title: 'Colombo Villa Expansion',
      category: 'Renovation',
      district: 'Colombo & Suburbs',
      privateSiteAddress: '78 Queens Terrace, Colombo 07',
      sizeDescription: '1,400 sq.ft renovation',
      scopeSummary:
          'First floor master suite expansion and kitchen remodeling.',
      ownerBudgetLkr: 8500000,
      isBudgetDisclosed: true,
      requestedStartDate: DateTime(2027, 1, 15),
      targetCompletionDate: DateTime(2027, 5, 1),
      status: ProjectStatus.draft,
      projectImage: 'assets/images/site_photo_2.jpg',
      attachments: [],
      reportedProgressPercent: 0,
      acceptedProgressPercent: 0,
      scopeVersion: 1,
      lastUpdated: DateTime(2026, 11, 8, 14, 20),
    ),

    // 4. Handover Ready Project (Galle Beach Bungalow)
    Project(
      id: 'proj_galle_bungalow',
      title: 'Galle Beach Bungalow',
      category: 'Residential',
      district: 'Galle & Southern',
      privateSiteAddress: 'Beach Road, Thalpe, Galle',
      sizeDescription: '3,200 sq.ft villa',
      scopeSummary: 'Boutique residential bungalow with pool and perimeter security wall.',
      ownerBudgetLkr: 25000000,
      isBudgetDisclosed: false,
      requestedStartDate: DateTime(2025, 10, 1),
      targetCompletionDate: DateTime(2026, 10, 31),
      status: ProjectStatus.completed,
      projectImage: 'assets/images/site_photo_4.jpg',
      attachments: [],
      reportedProgressPercent: 100,
      acceptedProgressPercent: 98,
      awardedContractorId: 'c4_southern',
      awardedContractorName: 'Southern Coastal Craft',
      approvedContractLkr: 24500000,
      scopeVersion: 3,
      lastUpdated: DateTime(2026, 11, 5, 16, 0),
    ),
  ];

  static List<TenderInvitation> get tenderInvitations => [
    TenderInvitation(
      id: 'inv_101',
      projectId: 'proj_lakeside',
      contractorId: 'c1_harborline',
      contractorName: 'Harborline Builders',
      contractorLocation: 'Colombo & Suburbs',
      scopeVersion: 1,
      sentAt: DateTime(2026, 11, 9, 21, 0),
      expiresAt: DateTime(2026, 11, 14, 21, 0), // 5 days window
      status: InvitationStatus.pendingResponse,
    ),
    TenderInvitation(
      id: 'inv_102',
      projectId: 'proj_lakeside',
      contractorId: 'c2_ceylon',
      contractorName: 'Ceylon Habitat Works',
      contractorLocation: 'Kandy & Central',
      scopeVersion: 1,
      sentAt: DateTime(2026, 11, 9, 21, 0),
      expiresAt: DateTime(2026, 11, 14, 21, 0),
      status: InvitationStatus.accepted,
    ),
    TenderInvitation(
      id: 'inv_103',
      projectId: 'proj_lakeside',
      contractorId: 'c3_summit',
      contractorName: 'Summit Build Studio',
      contractorLocation: 'Negombo & Western',
      scopeVersion: 1,
      sentAt: DateTime(2026, 11, 9, 21, 0),
      expiresAt: DateTime(2026, 11, 14, 21, 0),
      status: InvitationStatus.pendingResponse,
    ),
  ];

  static List<Quotation> get quotations => [
    Quotation(
      id: 'quote_hb_01',
      projectId: 'proj_lakeside',
      contractorId: 'c1_harborline',
      contractorName: 'Harborline Builders',
      version: 1,
      totalAmountLkr: 18450000,
      durationMonths: 9,
      proposedStartDate: DateTime(2026, 12, 15),
      proposedEndDate: DateTime(2027, 9, 15),
      validityDate: DateTime(2026, 12, 30),
      lineItems: [
        QuotationLineItem(
          title: 'Substructure & Foundation',
          description: 'Excavation, grading, reinforced concrete footings',
          amountLkr: 4200000,
        ),
        QuotationLineItem(
          title: 'Superstructure & Masonry',
          description: 'Columns, beams, 9-inch brickwork',
          amountLkr: 6800000,
        ),
        QuotationLineItem(
          title: 'Roof Framing & Covering',
          description: 'Treated timber trusses and terracotta tiles',
          amountLkr: 3600000,
        ),
        QuotationLineItem(
          title: 'Electrical & Plumbing',
          description: 'Concealed conduits and fittings',
          amountLkr: 2400000,
        ),
        QuotationLineItem(
          title: 'Finishes & Painting',
          description: 'Plastering, emulsion painting, tile installation',
          amountLkr: 1450000,
        ),
      ],
      inclusions: [
        'All required structural safety equipment',
        'Site boundary fencing',
        'Waste clearance',
      ],
      exclusions: [
        'Solar PV panel installation',
        'Furniture and soft decor',
        'Municipal council permit fees',
      ],
      status: QuotationStatus.submitted,
      submittedAt: DateTime(2026, 11, 10, 8, 30),
      attachments: [
        ProjectAttachment(
          id: 'qatt_hb_01',
          name: 'Harborline_Signed_BOQ_Breakdown_v1.pdf',
          type: 'document',
          path: 'assets/docs/harborline_boq_v1.pdf',
          sizeBytes: 1840000,
          isSharedWithContractors: true,
        ),
        ProjectAttachment(
          id: 'qatt_hb_02',
          name: 'Work_Program_9Month_Gantt.pdf',
          type: 'document',
          path: 'assets/docs/harborline_gantt.pdf',
          sizeBytes: 960000,
          isSharedWithContractors: true,
        ),
        ProjectAttachment(
          id: 'qatt_hb_03',
          name: 'CIDA_C2_Registration_&_CAR_Insurance.pdf',
          type: 'document',
          path: 'assets/docs/harborline_cida_insurance.pdf',
          sizeBytes: 1250000,
          isSharedWithContractors: true,
        ),
      ],
      clarificationMessages: [
        'Owner: Could you clarify the brand of ceramic tiles included in the finishes line item?',
        'Harborline Builders: We have specified Rocell standard grade 600x600 porcelain tiles.',
      ],
    ),
    Quotation(
      id: 'quote_ch_01',
      projectId: 'proj_lakeside',
      contractorId: 'c2_ceylon',
      contractorName: 'Ceylon Habitat Works',
      version: 1,
      totalAmountLkr: 19200000,
      durationMonths: 8,
      proposedStartDate: DateTime(2026, 12, 20),
      proposedEndDate: DateTime(2027, 8, 20),
      validityDate: DateTime(2027, 1, 15),
      lineItems: [
        QuotationLineItem(
          title: 'Substructure & Foundation',
          description: 'Engineered raft foundation with damp-proof membrane',
          amountLkr: 4500000,
        ),
        QuotationLineItem(
          title: 'Superstructure & Masonry',
          description: 'Class A concrete framework and hollow block masonry',
          amountLkr: 7100000,
        ),
        QuotationLineItem(
          title: 'Roof Framing & Covering',
          description:
              'Galvanized C-channel truss system with acoustic insulation',
          amountLkr: 3800000,
        ),
        QuotationLineItem(
          title: 'Electrical & Plumbing',
          description: 'Grade 1 PVC piping and certified cabling',
          amountLkr: 2300000,
        ),
        QuotationLineItem(
          title: 'Finishes & Painting',
          description: 'Two coats skim coat, Dulux weather-shield exterior',
          amountLkr: 1500000,
        ),
      ],
      inclusions: [
        'Waterproofing 10-year warranty',
        'Full scaffolding and safety nets',
      ],
      exclusions: ['Air conditioning units', 'Landscaping and garden turfing'],
      status: QuotationStatus.submitted,
      submittedAt: DateTime(2026, 11, 10, 9, 15),
      attachments: [
        ProjectAttachment(
          id: 'qatt_ch_01',
          name: 'CeylonHabitat_Itemized_BOQ_v1.pdf',
          type: 'document',
          path: 'assets/docs/ceylon_boq_v1.pdf',
          sizeBytes: 2150000,
          isSharedWithContractors: true,
        ),
        ProjectAttachment(
          id: 'qatt_ch_02',
          name: 'Waterproofing_10Yr_Material_Spec.pdf',
          type: 'document',
          path: 'assets/docs/ceylon_waterproofing.pdf',
          sizeBytes: 740000,
          isSharedWithContractors: true,
        ),
      ],
    ),
    Quotation(
      id: 'quote_sb_01',
      projectId: 'proj_lakeside',
      contractorId: 'c3_summit',
      contractorName: 'Summit Build Studio',
      version: 1,
      totalAmountLkr: 17900000,
      durationMonths: 10,
      proposedStartDate: DateTime(2027, 1, 4),
      proposedEndDate: DateTime(2027, 11, 4),
      validityDate: DateTime(2026, 12, 25),
      lineItems: [
        QuotationLineItem(
          title: 'Substructure & Foundation',
          description: 'Standard strip footing foundation',
          amountLkr: 3900000,
        ),
        QuotationLineItem(
          title: 'Superstructure & Masonry',
          description: 'Standard frame and cement sand blocks',
          amountLkr: 6500000,
        ),
        QuotationLineItem(
          title: 'Roof Framing & Covering',
          description: 'Standard timber rafters and fiber cement roofing',
          amountLkr: 3200000,
        ),
        QuotationLineItem(
          title: 'Electrical & Plumbing',
          description: 'Pending subcontractor quotes',
          amountLkr: null,
        ), // UNPRICED!
        QuotationLineItem(
          title: 'Finishes & Painting',
          description: 'Basic plaster and single primer coat',
          amountLkr: 4300000,
        ),
      ],
      inclusions: ['Standard site security watchman'],
      exclusions: [
        'Electrical main connection fees',
        'Hot water plumbing lines',
        'External paving',
      ],
      status: QuotationStatus.submitted,
      submittedAt: DateTime(2026, 11, 10, 10, 0),
      attachments: [
        ProjectAttachment(
          id: 'qatt_sb_01',
          name: 'SummitBuild_Preliminary_Quote_v1.pdf',
          type: 'document',
          path: 'assets/docs/summit_quote_v1.pdf',
          sizeBytes: 1120000,
          isSharedWithContractors: true,
        ),
      ],
    ),
  ];

  static List<Agreement> get agreements => [
    Agreement(
      id: 'agr_1042',
      projectId: 'proj_hillside',
      contractorId: 'c2_ceylon',
      contractorName: 'Ceylon Habitat Works',
      version: 1,
      agreedTotalLkr: 19200000,
      agreementDocumentName: 'Hillside-Standard-Building-Agreement-v1.pdf',
      ownerConfirmed: true,
      ownerConfirmedAt: DateTime(2025, 12, 28, 14, 0),
      contractorConfirmed: true,
      contractorConfirmedAt: DateTime(2025, 12, 29, 10, 30),
      isActivated: true,
    ),
  ];

  static List<PublishedDocument> get documents => [
    PublishedDocument(
      id: 'doc_arch_01',
      projectId: 'proj_hillside',
      title: 'Architectural Ground Floor Layout',
      category: 'Architectural',
      revision: 'v2.1',
      isSuperseded: false,
      requiresAcknowledgement: false,
      isAcknowledged: true,
      publishedAt: DateTime(2026, 10, 15),
      commentThread: [
        'Owner: Can we confirm door swing direction for the utility room?',
        'Contractor: Yes, updated in v2.1 to swing outwards per fire safety.',
      ],
    ),
    PublishedDocument(
      id: 'doc_struct_01',
      projectId: 'proj_hillside',
      title: 'Structural Column Rebar Schedule',
      category: 'Structural',
      revision: 'v1.0',
      isSuperseded: false,
      requiresAcknowledgement: true,
      isAcknowledged: false, // Pending Owner acknowledgment!
      publishedAt: DateTime(2026, 11, 8),
      commentThread: [],
    ),
    PublishedDocument(
      id: 'doc_boq_01',
      projectId: 'proj_hillside',
      title: 'Bill of Quantities (Agreed Scope)',
      category: 'QS / BOQ',
      revision: 'v1.0',
      isSuperseded: false,
      requiresAcknowledgement: false,
      isAcknowledged: true,
      publishedAt: DateTime(2026, 1, 5),
      commentThread: [],
    ),
  ];

  static List<Milestone> get milestones => [
    Milestone(
      id: 'ms_01',
      projectId: 'proj_hillside',
      title: 'Foundation & Earthworks',
      phaseName: 'Substructure',
      status: MilestoneStatus.accepted,
      percentComplete: 100,
      plannedDate: DateTime(2026, 3, 1),
      reportedDate: DateTime(2026, 2, 26),
      acceptedDate: DateTime(2026, 3, 2),
      photoUrls: [
        'assets/images/site_photo_1.jpg',
        'assets/images/site_photo_2.jpg',
      ],
      technicalReports: [
        'Soil compaction test: Passed (98%)',
        'Concrete cube 28-day test: 30N/mm2',
      ],
      requiresOwnerAcceptance: true,
    ),
    Milestone(
      id: 'ms_02',
      projectId: 'proj_hillside',
      title: 'Superstructure Concrete Frame',
      phaseName: 'Structure',
      status: MilestoneStatus.accepted,
      percentComplete: 100,
      plannedDate: DateTime(2026, 6, 15),
      reportedDate: DateTime(2026, 6, 12),
      acceptedDate: DateTime(2026, 6, 18),
      photoUrls: [
        'assets/images/site_photo_3.jpg',
        'assets/images/site_survey.jpg',
      ],
      technicalReports: ['Structural engineer inspection letter signed.'],
      requiresOwnerAcceptance: true,
    ),
    Milestone(
      id: 'ms_03',
      projectId: 'proj_hillside',
      title: 'Finishing Works & Masonry',
      phaseName: 'Finishing',
      status: MilestoneStatus
          .reported, // REPORTED BY CONTRACTOR, PENDING OWNER ACCEPTANCE!
      percentComplete: 75,
      plannedDate: DateTime(2026, 8, 15),
      reportedDate: DateTime(2026, 11, 10),
      delayReason: 'Tile shipment delay of 5 days from manufacturer.',
      photoUrls: [
        'assets/images/site_photo_1.jpg',
        'assets/images/site_photo_2.jpg',
        'assets/images/site_photo_3.jpg',
        'assets/images/site_photo_4.jpg',
      ],
      technicalReports: [
        'Independent QA checklist completed by Site Engineer.',
      ],
      defects: [
        'Staircase riser plastering requires smoothing near landing.',
        'Master bath drain outlet requires level adjustment.',
      ],
      requiresOwnerAcceptance: true,
      progressNotes: 'Ground floor plastering is nearing completion; final patchwork remains at the staircase.',
    ),
  ];

  static List<MilestoneTask> get milestoneTasks => [
    // Milestone 1: Foundation & Earthworks (All tasks completed, PM published & Owner accepted)
    MilestoneTask(
      id: 'task_ms1_1',
      milestoneId: 'ms_01',
      projectId: 'proj_hillside',
      title: 'Footing Trench Excavation & Soil Compaction',
      assigneeName: 'Tharindu Bandara (Site Supervisor)',
      status: WorkTaskStatus.completed,
      progressPercent: 100,
      dueDate: DateTime(2026, 2, 12),
      completedAt: DateTime(2026, 2, 11),
      instructionNote:
          'Excavate pad footings to 1.8m firm stratum and compact base to 98% MDD.',
      completionNote:
          'All 14 column footing pits excavated and plate-compacted. Dynamic cone penetrometer passed.',
      verificationPhotos: ['assets/images/site_photo_1.jpg'],
      publishedToOwner: true,
      ownerAccepted: true,
      ownerAcceptedAt: DateTime(2026, 2, 13),
    ),
    MilestoneTask(
      id: 'task_ms1_2',
      milestoneId: 'ms_01',
      projectId: 'proj_hillside',
      title: 'Foundation Rebar Cage & Grade-30 Concrete Pour',
      assigneeName: 'Kasun Perera (Site Engineer)',
      status: WorkTaskStatus.completed,
      progressPercent: 100,
      dueDate: DateTime(2026, 2, 26),
      completedAt: DateTime(2026, 2, 25),
      instructionNote:
          'Verify 50mm concrete cover blocks and take 6 test cubes during ready-mix pour.',
      completionNote:
          'T16/T12 reinforcement verified by structural engineer; 28-day cube strength reached 30 N/mm².',
      verificationPhotos: ['assets/images/site_photo_2.jpg'],
      publishedToOwner: true,
      ownerAccepted: true,
      ownerAcceptedAt: DateTime(2026, 3, 2),
    ),

    // Milestone 2: Superstructure Concrete Frame (All tasks completed, PM published & Owner accepted)
    MilestoneTask(
      id: 'task_ms2_1',
      milestoneId: 'ms_02',
      projectId: 'proj_hillside',
      title: 'Ground Floor Columns & Tie Beam Concreting',
      assigneeName: 'Kasun Perera (Site Engineer)',
      status: WorkTaskStatus.completed,
      progressPercent: 100,
      dueDate: DateTime(2026, 4, 28),
      completedAt: DateTime(2026, 4, 26),
      instructionNote:
          'Check plumb alignment and steel starter lap lengths before shuttering closure.',
      completionNote:
          'All 14 ground floor columns cast with zero honeycombing; verticality within ±2mm.',
      verificationPhotos: ['assets/images/site_photo_3.jpg'],
      publishedToOwner: true,
      ownerAccepted: true,
      ownerAcceptedAt: DateTime(2026, 5, 1),
    ),
    MilestoneTask(
      id: 'task_ms2_2',
      milestoneId: 'ms_02',
      projectId: 'proj_hillside',
      title: 'First Floor Slab Shuttering, MEP Sleeves & Pour',
      assigneeName: 'Tharindu Bandara (Site Supervisor)',
      status: WorkTaskStatus.completed,
      progressPercent: 100,
      dueDate: DateTime(2026, 6, 12),
      completedAt: DateTime(2026, 6, 11),
      instructionNote:
          'Confirm all concealed electrical conduits and slab chairs prior to pump pour.',
      completionNote:
          '150mm suspended slab poured continuously with mechanical poker vibration and pond cured 14 days.',
      verificationPhotos: ['assets/images/site_survey.jpg'],
      publishedToOwner: true,
      ownerAccepted: true,
      ownerAcceptedAt: DateTime(2026, 6, 18),
    ),

    // Milestone 3: Finishing Works & Masonry (Real Contractor -> PM -> Owner Task Flow)
    MilestoneTask(
      id: 'task_ms3_1',
      milestoneId: 'ms_03',
      projectId: 'proj_hillside',
      title: 'Ground & First Floor Brickwork Masonry',
      assigneeName: 'Tharindu Bandara (Site Supervisor)',
      status: WorkTaskStatus.completed,
      progressPercent: 100,
      dueDate: DateTime(2026, 10, 28),
      completedAt: DateTime(2026, 10, 27),
      instructionNote:
          'Provide lintel tie-beams above all door/window openings and cure walls for 7 days.',
      completionNote:
          'External 9-inch and internal 4.5-inch clay brickwork completed to line & level with damp-proof course.',
      verificationPhotos: [
        'assets/images/site_photo_1.jpg',
        'assets/images/site_photo_2.jpg',
      ],
      publishedToOwner: true,
      ownerAccepted: true,
      ownerAcceptedAt: DateTime(2026, 11, 2),
    ),
    MilestoneTask(
      id: 'task_ms3_2',
      milestoneId: 'ms_03',
      projectId: 'proj_hillside',
      title: 'Concealed Plumbing Pressure Test & Electrical Chasing',
      assigneeName: 'Kasun Perera (Site Engineer)',
      status: WorkTaskStatus.completed,
      progressPercent: 100,
      dueDate: DateTime(2026, 11, 8),
      completedAt: DateTime(2026, 11, 9),
      instructionNote:
          'Pressure-test all concealed hot/cold lines at 6 bar for 24h before plastering.',
      completionNote:
          '24-hour hydrostatic test held steady at 6 bar with zero pressure drop. Electrical boxes recessed flush.',
      verificationPhotos: [
        'assets/images/site_photo_3.jpg',
        'assets/images/site_photo_4.jpg',
      ],
      publishedToOwner: true,
      ownerAccepted: false, // Awaiting Project Owner photo review & acceptance!
      clarificationThread: [
        'Contractor PM: Pressure gauge & concealed conduit photos published for your inspection before full wall plastering.',
      ],
    ),
    MilestoneTask(
      id: 'task_ms3_3',
      milestoneId: 'ms_03',
      projectId: 'proj_hillside',
      title: 'Internal Wall Plastering & Staircase Skim Finish',
      assigneeName: 'Tharindu Bandara (Site Supervisor)',
      status: WorkTaskStatus.completed,
      progressPercent: 100,
      dueDate: DateTime(2026, 11, 14),
      completedAt: DateTime(2026, 11, 10),
      instructionNote:
          'Complete bullnose staircase riser plastering and clean reveals.',
      completionNote:
          'Living room and master suite plastering completed; photos uploaded for Contractor PM review.',
      verificationPhotos: ['assets/images/site_photo_4.jpg'],
      publishedToOwner: false, // Awaiting Contractor PM Review Gate!
      ownerAccepted: false,
    ),
    MilestoneTask(
      id: 'task_ms3_4',
      milestoneId: 'ms_03',
      projectId: 'proj_hillside',
      title: 'Living Area Porcelain Tiling & Skirting',
      assigneeName: 'Tharindu Bandara (Site Supervisor)',
      status: WorkTaskStatus.inProgress,
      progressPercent: 45,
      dueDate: DateTime(2026, 11, 24),
      instructionNote:
          'Use laser level and 2mm tile spacers for approved Beige Travertine Porcelain tiles.',
      publishedToOwner: false,
    ),
  ];

  static List<MilestoneClaim> get claims => [
    MilestoneClaim(
      id: 'clm_01',
      projectId: 'proj_hillside',
      milestoneId: 'ms_01',
      milestoneTitle: 'Foundation & Earthworks Completion',
      claimAmountLkr: 4500000,
      plannedBaseCostLkr: 4500000,
      variationExtraCostLkr: 0,
      unforeseenExtraCostLkr: 0,
      status: ClaimStatus.paidAcknowledged,
      submittedAt: DateTime(2026, 3, 5),
      supportingEvidenceTitle:
          'Milestone 01 Acceptance Certificate & Site Logs',
    ),
    MilestoneClaim(
      id: 'clm_02',
      projectId: 'proj_hillside',
      milestoneId: 'ms_02',
      milestoneTitle: 'Superstructure Framework Milestone',
      claimAmountLkr: 5000000,
      plannedBaseCostLkr: 4600000,
      variationExtraCostLkr: 250000,
      unforeseenExtraCostLkr: 150000,
      extraCostReason:
          'Heavy monsoon dewatering pumping & unexpected bedrock stabilization requirement during sub-grade excavation.',
      status: ClaimStatus
          .paidSent, // SENT BY OWNER, CONTRACTOR HAS NOT YET ACKNOWLEDGED!
      submittedAt: DateTime(2026, 6, 20),
      supportingEvidenceTitle: 'Engineer Sign-off & Milestone Acceptance #02',
    ),
    MilestoneClaim(
      id: 'clm_03',
      projectId: 'proj_hillside',
      milestoneId: 'ms_03',
      milestoneTitle: 'Finishing Works Interim Claim #03',
      claimAmountLkr: 3200000,
      plannedBaseCostLkr: 2800000,
      variationExtraCostLkr: 400000,
      unforeseenExtraCostLkr: 0,
      extraCostReason:
          'Architectural Variation #01: Upgraded titanium plastering & premium anti-fungal waterproofing additive for master bedroom and balcony.',
      status: ClaimStatus.submitted, // PENDING OWNER DECISION!
      submittedAt: DateTime(2026, 11, 9),
      supportingEvidenceTitle:
          'Plastering photo evidence and progress breakdown',
    ),
  ];

  static List<ExternalPaymentRecord> get paymentRecords => [
    ExternalPaymentRecord(
      id: 'pay_01',
      projectId: 'proj_hillside',
      claimId: 'clm_01',
      amountSentLkr: 4500000,
      amountAcknowledgedLkr: 4500000,
      dateSent: DateTime(2026, 3, 10),
      paymentMethod: 'Bank Transfer (Commercial Bank)',
      referenceNumber: 'TXN-98234-CB',
      contractorAcknowledged: true,
      acknowledgedAt: DateTime(2026, 3, 11),
      isDiscrepancy: false,
    ),
    ExternalPaymentRecord(
      id: 'pay_02',
      projectId: 'proj_hillside',
      claimId: 'clm_02',
      amountSentLkr: 5000000,
      amountAcknowledgedLkr: null, // Separately tracked!
      dateSent: DateTime(2026, 6, 25),
      paymentMethod: 'Bank Transfer (Sampath Bank)',
      referenceNumber: 'TXN-11029-SB',
      contractorAcknowledged: false, // AWAITING ACKNOWLEDGEMENT!
      isDiscrepancy: false,
    ),
  ];

  static List<OwnerDecisionItem> get decisions => [
    OwnerDecisionItem(
      id: 'dec_01',
      projectId: 'proj_hillside',
      title: 'Select Living Room Floor Tile Material',
      category: 'Flooring',
      dueDate: DateTime(2026, 11, 15),
      isDecided: true,
      selectedOptionId: 'opt_1',
      selectedOptionName: 'Option A: Matte Porcelain Tile (Grey Granite)',
      decisionResult: 'Approved',
      claimStatus: 'ClaimSubmitted',
      claimedAmountLkr: 450000,
      options: [
        DecisionOption(
          id: 'opt_1',
          name: 'Option A: Matte Porcelain Tile (Grey Granite)',
          specification: '600x600mm Non-slip, Grade 5 abrasion rating',
          costImpactLkr: 0,
          timeImpactDays: 0,
          imagePath: 'assets/images/site_photo_1.jpg',
        ),
        DecisionOption(
          id: 'opt_2',
          name: 'Option B: Polished Italian Marble (Carrara White)',
          specification: '800x800mm High Gloss, Premium sealant included',
          costImpactLkr: 450000, // Cost addition
          timeImpactDays: 4, // 4 days procurement lead time
          imagePath: 'assets/images/site_photo_2.jpg',
        ),
      ],
    ),
    OwnerDecisionItem(
      id: 'dec_02',
      projectId: 'proj_hillside',
      title: 'Cement Brand & Price Selection (100 Bags)',
      category: 'Structural',
      dueDate: DateTime(2026, 11, 18),
      isDecided: false,
      claimStatus: 'NotClaimed',
      options: [
        DecisionOption(
          id: 'opt_cem_1',
          name: 'Option 1: Ramco Super Cement (LKR 2,000 / Bag)',
          specification: 'Ramco Super Grade 42.5N High Early Strength Portland Cement (100 Bags)',
          costImpactLkr: 200000,
          timeImpactDays: 1,
          imagePath: 'assets/images/site_photo_1.jpg',
        ),
        DecisionOption(
          id: 'opt_cem_2',
          name: 'Option 2: Tokyo Super Cement (LKR 1,900 / Bag)',
          specification: 'Tokyo Super General Purpose SLS 107 Blended Hydraulic Cement (100 Bags)',
          costImpactLkr: 190000,
          timeImpactDays: 0,
          imagePath: 'assets/images/site_photo_2.jpg',
        ),
      ],
    ),
    OwnerDecisionItem(
      id: 'dec_03',
      projectId: 'proj_hillside',
      title: 'Standard Material Approval: Polymer Skim Coat (35 Bags)',
      category: 'Finishes',
      dueDate: DateTime(2026, 11, 16),
      isDecided: false,
      isStandardApproval: true,
      standardMaterialName: 'Polymer-Modified Skim Coat Bag (20kg) & Bonding Agent',
      standardSpecification: 'Tokyo Super Skim Coat Smooth Exterior Grade SLS Certified for staircase risers and landing plastering.',
      standardQty: 35,
      standardUnit: 'Bags',
      estimatedCostLkr: 64750,
      claimStatus: 'NotClaimed',
      options: const [],
    ),
    OwnerDecisionItem(
      id: 'dec_04',
      projectId: 'proj_hillside',
      title: 'Exterior Wall WeatherShield Paint (20 Buckets)',
      category: 'Finishes',
      dueDate: DateTime(2026, 11, 20),
      isDecided: false,
      claimStatus: 'NotClaimed',
      options: [
        DecisionOption(
          id: 'opt_pnt_1',
          name: 'Option A: Dulux Weathershield Powerflex (LKR 38,000 / Bucket)',
          specification: 'Elastomeric exterior emulsion with 7-year anti-fungal & crack-bridging warranty (20 Buckets)',
          costImpactLkr: 760000,
          timeImpactDays: 2,
          imagePath: 'assets/images/site_photo_3.jpg',
        ),
        DecisionOption(
          id: 'opt_pnt_2',
          name: 'Option B: Nippon Paint Weatherbond Pro (LKR 35,500 / Bucket)',
          specification: 'Silicone acrylic exterior architectural finish with high UV reflectance (20 Buckets)',
          costImpactLkr: 710000,
          timeImpactDays: 1,
          imagePath: 'assets/images/site_photo_4.jpg',
        ),
      ],
    ),
  ];

  static List<VariationRequest> get variations => [
    VariationRequest(
      id: 'var_01',
      projectId: 'proj_hillside',
      workItem: 'Roofing and Ceiling',
      description: 'Add heat reflective insulation foil under roof tiles and extra timber fascia boards.',
      reason:
          'Owner requested improved thermal efficiency for top floor bedrooms.',
      status: VariationStatus
          .assessed, // ASSESSED BY CONTRACTOR, PENDING OWNER APPROVAL!
      createdAt: DateTime(2026, 11, 4),
      assessedCostImpactLkr: 320000,
      assessedScheduleDays: 3,
      contractorNotes: 'Requires 4 rolls of double-sided reflective insulation foil and 30 linear feet of treated mahogany fascia.',
      assessedAt: DateTime(2026, 11, 7),
    ),
  ];

  static List<DigitalHandover> get handovers => [
    DigitalHandover(
      id: 'hnd_01',
      projectId: 'proj_galle_bungalow',
      version: 'v1.0 (Final Digital Handoff)',
      status: HandoverStatus.submitted,
      submissionDate: DateTime(2026, 11, 4),
      checklistItems: [
        'As-built Architectural Drawings',
        'MEP Electrical and Plumbing Schematics',
        'Municipal Council Certificate of Conformity (COC)',
        'Structural Engineer Final Compliance Certificate',
        'Waterproofing 10-Year Warranty Card',
        'Main Distribution Board Warranty & Manuals',
      ],
      completedChecklist: [
        'As-built Architectural Drawings',
        'MEP Electrical and Plumbing Schematics',
        'Municipal Council Certificate of Conformity (COC)',
        'Structural Engineer Final Compliance Certificate',
        'Waterproofing 10-Year Warranty Card',
      ],
      warrantyDocuments: [
        'Solar-Water-Heater-Warranty.pdf',
        'Waterproofing-Certificate-10Y.pdf',
        'Dulux-Weathershield-Paint-Guarantee.pdf',
      ],
      manualDocuments: [
        'Water-Pump-Operation-Guide.pdf',
        'Backup-Generator-Maintenance-Schedule.pdf',
      ],
      outstandingDefects: [
        'Pool filter pressure gauge replacement pending stock delivery (target 15 Nov).',
        'Minor touch-up paint on guest bedroom entrance threshold.',
      ],
    ),
  ];

  static List<AppNotification> get notifications => [
    AppNotification(
      id: 'notif_01',
      title: 'Payment Claim #03 Submitted',
      message: 'Ceylon Habitat Works submitted milestone payment claim CLM-03 (LKR 3.2M) for HillSide Residence.',
      category: 'Finance',
      targetRoute: '/project/proj_hillside/finance/claim/clm_03',
      relatedEntityId: 'clm_03',
      timestamp: DateTime(2026, 11, 10, 9, 30),
      isRead: false,
    ),
    AppNotification(
      id: 'notif_02',
      title: 'Variation Impact Assessed',
      message: 'Contractor assessed Roof Insulation variation (+LKR 320,000, +3 days). Awaiting your decision.',
      category: 'Approvals',
      targetRoute: '/project/proj_hillside/actions/variations/var_01',
      relatedEntityId: 'var_01',
      timestamp: DateTime(2026, 11, 9, 16, 45),
      isRead: false,
    ),
    AppNotification(
      id: 'notif_04',
      title: 'Tender Quotations Available',
      message: 'All 3 invited Contractors have submitted their bids for Lakeside Residence. Tap to compare.',
      category: 'Tender',
      targetRoute: '/project/proj_lakeside/tenders/quotes',
      relatedEntityId: 'proj_lakeside',
      timestamp: DateTime(2026, 11, 10, 10, 5),
      isRead: false,
    ),
  ];

  static List<ChatMessage> get initialMessages => [
    ChatMessage(
      id: 'msg_01',
      projectId: 'proj_hillside',
      sender: 'Contractor',
      text: 'Good morning Charan, we completed the plastering on the ground floor living area today.',
      timestamp: DateTime(2026, 11, 10, 8, 45),
      linkedRecordType: 'Progress',
      linkedRecordId: 'ms_03',
    ),
    ChatMessage(
      id: 'msg_02',
      projectId: 'proj_hillside',
      sender: 'Owner',
      text: 'Thanks! How is the staircase patchwork progressing?',
      timestamp: DateTime(2026, 11, 10, 9, 0),
      linkedRecordType: 'Progress',
      linkedRecordId: 'ms_03',
    ),
    ChatMessage(
      id: 'msg_03',
      projectId: 'proj_hillside',
      sender: 'Contractor',
      text: 'Our team is smoothing the riser edges today. Photos have been attached to the progress report.',
      timestamp: DateTime(2026, 11, 10, 9, 12),
      linkedRecordType: 'Progress',
      linkedRecordId: 'ms_03',
    ),
  ];
}
