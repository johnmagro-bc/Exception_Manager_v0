// Core Types for Exception Manager

export type HoldStatus = 'on_hold' | 'customer_approved' | 'customer_rejected' | 'resolved';

export type ExceptionReason = 
  | 'missing_po_number'
  | 'rate_discrepancy'
  | 'duplicate_invoice'
  | 'missing_documentation'
  | 'quantity_mismatch'
  | 'unauthorized_charges'
  | 'contract_violation'
  | 'pricing_error';

export interface Vendor {
  id: string;
  name: string;
  code: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'bc_team' | 'admin';
  avatar?: string;
}

export interface Comment {
  id: string;
  userId: string;
  user: User;
  content: string;
  timestamp: Date;
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedBy: string;
  uploadedAt: Date;
}

export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  userId: string;
  user: User;
  action: AuditAction;
  details: string;
  metadata?: Record<string, unknown>;
}

export type AuditAction = 
  | 'status_change'
  | 'comment_added'
  | 'document_uploaded'
  | 'assigned'
  | 'exception_created'
  | 'customer_approved'
  | 'customer_rejected';

export interface InvoiceException {
  id: string;
  invoiceNumber: string;
  vendor: Vendor;
  amount: number;
  currency: string;
  status: HoldStatus;
  exceptionReason: ExceptionReason;
  missingInputField?: string;
  rootCause: string;
  region: string;
  owner: User;
  createdAt: Date;
  lastActivityAt: Date;
  dueDate?: Date;
  agingDays: number;
  comments: Comment[];
  attachments: Attachment[];
  auditLog: AuditLogEntry[];
  poNumber?: string;
  description?: string;
}

export interface FilterState {
  vendor: string | null;
  region: string | null;
  exceptionReason: ExceptionReason | null;
  owner: string | null;
  status: HoldStatus | null;
  search: string;
}

export type SortField = 'aging' | 'lastActivity' | 'amount' | 'vendor' | 'invoiceNumber';
export type SortDirection = 'asc' | 'desc';

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

// Helper function to get human-readable exception reason
export function getExceptionReasonLabel(reason: ExceptionReason): string {
  const labels: Record<ExceptionReason, string> = {
    missing_po_number: 'Missing PO Number',
    rate_discrepancy: 'Rate Discrepancy',
    duplicate_invoice: 'Duplicate Invoice',
    missing_documentation: 'Missing Documentation',
    quantity_mismatch: 'Quantity Mismatch',
    unauthorized_charges: 'Unauthorized Charges',
    contract_violation: 'Contract Violation',
    pricing_error: 'Pricing Error',
  };
  return labels[reason];
}

// Helper function to get status label
export function getStatusLabel(status: HoldStatus): string {
  const labels: Record<HoldStatus, string> = {
    on_hold: 'On Hold',
    customer_approved: 'Customer Approved',
    customer_rejected: 'Customer Rejected',
    resolved: 'Resolved',
  };
  return labels[status];
}

// Helper function to get audit action label
export function getAuditActionLabel(action: AuditAction): string {
  const labels: Record<AuditAction, string> = {
    status_change: 'Status Changed',
    comment_added: 'Comment Added',
    document_uploaded: 'Document Uploaded',
    assigned: 'Assigned',
    exception_created: 'Exception Created',
    customer_approved: 'Approved by Customer',
    customer_rejected: 'Rejected by Customer',
  };
  return labels[action];
}
