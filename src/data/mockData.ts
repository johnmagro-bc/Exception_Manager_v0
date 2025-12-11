import { 
  InvoiceException, 
  User, 
  Vendor, 
  Comment, 
  AuditLogEntry,
  ExceptionReason 
} from '../types';

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Jeremy Octeau',
    email: 'jeremy.octeau@customer.com',
    role: 'customer',
  },
  {
    id: 'user-2',
    name: 'Colin Colbourn',
    email: 'colin.colbourn@customer.com',
    role: 'customer',
  },
  {
    id: 'user-3',
    name: 'Royce Fillmore',
    email: 'royce.fillmore@bluecargo.io',
    role: 'bc_team',
  },
  {
    id: 'user-4',
    name: 'Sarah Chen',
    email: 'sarah.chen@bluecargo.io',
    role: 'bc_team',
  },
  {
    id: 'user-5',
    name: 'Marcus Johnson',
    email: 'marcus.johnson@bluecargo.io',
    role: 'bc_team',
  },
];

// Mock Vendors
export const mockVendors: Vendor[] = [
  { id: 'v-1', name: 'Maersk Line', code: 'MAEU' },
  { id: 'v-2', name: 'MSC Mediterranean', code: 'MSCU' },
  { id: 'v-3', name: 'CMA CGM', code: 'CMAU' },
  { id: 'v-4', name: 'COSCO Shipping', code: 'COSU' },
  { id: 'v-5', name: 'Hapag-Lloyd', code: 'HLCU' },
  { id: 'v-6', name: 'ONE Network', code: 'ONEY' },
  { id: 'v-7', name: 'Evergreen Line', code: 'EGLV' },
  { id: 'v-8', name: 'Yang Ming', code: 'YMLU' },
];

// Mock Regions
export const mockRegions = [
  'North America - West',
  'North America - East',
  'Europe - North',
  'Europe - South',
  'Asia Pacific',
  'Latin America',
];

// Helper to generate dates
const daysAgo = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const hoursAgo = (hours: number): Date => {
  const date = new Date();
  date.setHours(date.getHours() - hours);
  return date;
};

// Generate mock comments
const generateComments = (exceptionId: string, count: number): Comment[] => {
  const comments: Comment[] = [];
  const commentTemplates = [
    'Please provide the original PO documentation.',
    'The rate on file does not match the contracted rate.',
    'We are reviewing this with our internal team.',
    'Documentation has been requested from the vendor.',
    'Awaiting customer confirmation on the approved amount.',
    'This appears to be a duplicate - checking records.',
  ];

  for (let i = 0; i < count; i++) {
    const user = mockUsers[Math.floor(Math.random() * mockUsers.length)];
    comments.push({
      id: `${exceptionId}-comment-${i}`,
      userId: user.id,
      user,
      content: commentTemplates[i % commentTemplates.length],
      timestamp: daysAgo(count - i),
    });
  }
  return comments;
};

// Generate mock audit log
const generateAuditLog = (exception: Partial<InvoiceException>): AuditLogEntry[] => {
  const log: AuditLogEntry[] = [];
  const creator = mockUsers.find(u => u.role === 'bc_team') || mockUsers[2];
  
  log.push({
    id: `${exception.id}-audit-1`,
    timestamp: exception.createdAt || daysAgo(10),
    userId: creator.id,
    user: creator,
    action: 'exception_created',
    details: `Exception created for invoice ${exception.invoiceNumber}`,
  });

  if (exception.owner) {
    log.push({
      id: `${exception.id}-audit-2`,
      timestamp: daysAgo(9),
      userId: creator.id,
      user: creator,
      action: 'assigned',
      details: `Assigned to ${exception.owner.name}`,
    });
  }

  return log;
};

// Root cause templates by exception reason
const rootCauseTemplates: Record<ExceptionReason, string[]> = {
  missing_po_number: [
    'The invoice was submitted without a valid Purchase Order reference. Our policy engine flagged this as the PO field is mandatory for processing.',
    'No PO number was found in the invoice header or line items. Vendor submission did not include required PO reference.',
  ],
  rate_discrepancy: [
    'The billed rate of $2,450/container exceeds the contracted rate of $2,100/container by 16.7%. This variance exceeds the 5% tolerance threshold.',
    'Fuel surcharge calculation does not match the contracted formula. Expected: BAF Index × 1.2, Actual: Fixed $350 charge.',
  ],
  duplicate_invoice: [
    'Invoice number matches a previously processed invoice from 2024-11-15. Original payment reference: PAY-2024-11234.',
    'System detected matching invoice amount, vendor, and date combination with existing record INV-2024-5567.',
  ],
  missing_documentation: [
    'Bill of Lading document is required for this shipment type but was not attached to the invoice submission.',
    'Proof of delivery documentation is missing. Per contract terms, POD must be provided within 7 days of delivery.',
  ],
  quantity_mismatch: [
    'Invoice shows 45 containers but shipping manifest records only 42 containers. Variance: 3 containers @ $2,100 each.',
    'Weight discrepancy detected: Invoiced weight 22,500 kg vs. Certified weight 19,800 kg. Difference exceeds 10% threshold.',
  ],
  unauthorized_charges: [
    'Detention charges of $1,200 were not pre-authorized. Per SOP, detention over $500 requires customer approval before invoicing.',
    'Premium handling fee applied without prior authorization. This charge type requires written approval per contract section 4.2.',
  ],
  contract_violation: [
    'Invoice terms show Net-15 but contract specifies Net-45 payment terms. Vendor is attempting to accelerate payment.',
    'Service was provided outside the contracted service area. Origin port CNSHA is not included in the current agreement.',
  ],
  pricing_error: [
    'Currency conversion applied incorrect FX rate. Invoice used 1.08 EUR/USD but spot rate on shipment date was 1.12.',
    'Volume discount tier not applied. Shipper qualifies for Tier 2 pricing (15% discount) based on YTD volume.',
  ],
};

// Generate mock exceptions
export const generateMockExceptions = (): InvoiceException[] => {
  const exceptions: InvoiceException[] = [];
  
  const exceptionConfigs = [
    { vendor: 0, reason: 'missing_po_number' as ExceptionReason, amount: 4250, aging: 3, region: 0, owner: 2 },
    { vendor: 1, reason: 'rate_discrepancy' as ExceptionReason, amount: 12800, aging: 7, region: 1, owner: 3 },
    { vendor: 2, reason: 'duplicate_invoice' as ExceptionReason, amount: 8900, aging: 2, region: 0, owner: 2 },
    { vendor: 3, reason: 'missing_documentation' as ExceptionReason, amount: 15600, aging: 9, region: 2, owner: 4 },
    { vendor: 0, reason: 'quantity_mismatch' as ExceptionReason, amount: 6300, aging: 5, region: 3, owner: 3 },
    { vendor: 4, reason: 'unauthorized_charges' as ExceptionReason, amount: 2100, aging: 1, region: 0, owner: 2 },
    { vendor: 5, reason: 'contract_violation' as ExceptionReason, amount: 22400, aging: 12, region: 4, owner: 4 },
    { vendor: 6, reason: 'pricing_error' as ExceptionReason, amount: 3750, aging: 4, region: 1, owner: 3 },
    { vendor: 7, reason: 'missing_po_number' as ExceptionReason, amount: 9100, aging: 6, region: 5, owner: 2 },
    { vendor: 1, reason: 'rate_discrepancy' as ExceptionReason, amount: 18200, aging: 8, region: 2, owner: 4 },
    { vendor: 3, reason: 'unauthorized_charges' as ExceptionReason, amount: 5400, aging: 3, region: 0, owner: 3 },
    { vendor: 2, reason: 'missing_documentation' as ExceptionReason, amount: 7650, aging: 11, region: 3, owner: 2 },
    { vendor: 4, reason: 'quantity_mismatch' as ExceptionReason, amount: 14200, aging: 2, region: 1, owner: 4 },
    { vendor: 5, reason: 'pricing_error' as ExceptionReason, amount: 3200, aging: 6, region: 4, owner: 3 },
    { vendor: 6, reason: 'contract_violation' as ExceptionReason, amount: 28900, aging: 15, region: 0, owner: 2 },
  ];

  exceptionConfigs.forEach((config, index) => {
    const id = `exc-${String(index + 1).padStart(4, '0')}`;
    const vendor = mockVendors[config.vendor];
    const owner = mockUsers[config.owner];
    const createdAt = daysAgo(config.aging + 2);
    const lastActivityAt = hoursAgo(Math.floor(Math.random() * 48) + 1);
    const rootCauseOptions = rootCauseTemplates[config.reason];
    const rootCause = rootCauseOptions[Math.floor(Math.random() * rootCauseOptions.length)];

    const missingInputFields: Record<ExceptionReason, string> = {
      missing_po_number: 'PO Number',
      rate_discrepancy: 'Rate Verification',
      duplicate_invoice: 'Original Invoice Reference',
      missing_documentation: 'Bill of Lading',
      quantity_mismatch: 'Quantity Confirmation',
      unauthorized_charges: 'Authorization Document',
      contract_violation: 'Contract Amendment',
      pricing_error: 'Corrected Pricing',
    };

    const exception: InvoiceException = {
      id,
      invoiceNumber: `INV-2024-${String(5000 + index).padStart(5, '0')}`,
      vendor,
      amount: config.amount,
      currency: 'USD',
      status: 'on_hold',
      exceptionReason: config.reason,
      missingInputField: missingInputFields[config.reason],
      rootCause,
      region: mockRegions[config.region],
      owner,
      createdAt,
      lastActivityAt,
      dueDate: daysAgo(-14 + config.aging), // Due in 14 days from creation
      agingDays: config.aging,
      comments: generateComments(id, Math.floor(Math.random() * 4) + 1),
      attachments: [],
      auditLog: [],
    };

    exception.auditLog = generateAuditLog(exception);
    exceptions.push(exception);
  });

  return exceptions;
};

// Current user (simulating logged-in user)
export const currentUser: User = mockUsers[0]; // Customer user

// Export pre-generated exceptions
export const mockExceptions = generateMockExceptions();
