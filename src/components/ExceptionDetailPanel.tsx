import { useState, useRef } from 'react'
import { 
  InvoiceException, 
  Comment, 
  AuditLogEntry,
  getExceptionReasonLabel, 
  getStatusLabel,
  getAuditActionLabel 
} from '../types'
import { currentUser } from '../data/mockData'
import { format, formatDistanceToNow } from 'date-fns'
import { 
  X, 
  ChevronDown, 
  ChevronRight,
  AlertTriangle, 
  FileText, 
  DollarSign, 
  MapPin, 
  User as UserIcon,
  Clock,
  Upload,
  Paperclip,
  AtSign,
  Link2,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  History,
  AlertCircle,
  FileQuestion
} from 'lucide-react'
import clsx from 'clsx'

interface ExceptionDetailPanelProps {
  exception: InvoiceException
  onClose: () => void
  onUpdate: (exception: InvoiceException) => void
}

export default function ExceptionDetailPanel({
  exception,
  onClose,
  onUpdate,
}: ExceptionDetailPanelProps) {
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [expandedSections, setExpandedSections] = useState<string[]>(['workflow', 'details', 'rootcause', 'policy'])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    )
  }

  const handleApprove = async () => {
    setIsSubmitting(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const newAuditEntry: AuditLogEntry = {
      id: `${exception.id}-audit-${Date.now()}`,
      timestamp: new Date(),
      userId: currentUser.id,
      user: currentUser,
      action: 'customer_approved',
      details: 'Invoice exception approved by customer',
    }

    onUpdate({
      ...exception,
      status: 'customer_approved',
      lastActivityAt: new Date(),
      auditLog: [...exception.auditLog, newAuditEntry],
    })
    setIsSubmitting(false)
  }

  const handleReject = async () => {
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const newAuditEntry: AuditLogEntry = {
      id: `${exception.id}-audit-${Date.now()}`,
      timestamp: new Date(),
      userId: currentUser.id,
      user: currentUser,
      action: 'customer_rejected',
      details: 'Invoice exception rejected by customer',
    }

    onUpdate({
      ...exception,
      status: 'customer_rejected',
      lastActivityAt: new Date(),
      auditLog: [...exception.auditLog, newAuditEntry],
    })
    setIsSubmitting(false)
  }

  const handleAddComment = async () => {
    if (!comment.trim()) return
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 300))

    const newComment: Comment = {
      id: `${exception.id}-comment-${Date.now()}`,
      userId: currentUser.id,
      user: currentUser,
      content: comment,
      timestamp: new Date(),
    }

    const newAuditEntry: AuditLogEntry = {
      id: `${exception.id}-audit-${Date.now()}`,
      timestamp: new Date(),
      userId: currentUser.id,
      user: currentUser,
      action: 'comment_added',
      details: `Comment added: "${comment.substring(0, 50)}${comment.length > 50 ? '...' : ''}"`,
    }

    onUpdate({
      ...exception,
      comments: [...exception.comments, newComment],
      auditLog: [...exception.auditLog, newAuditEntry],
      lastActivityAt: new Date(),
    })
    setComment('')
    setIsSubmitting(false)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const newAuditEntry: AuditLogEntry = {
      id: `${exception.id}-audit-${Date.now()}`,
      timestamp: new Date(),
      userId: currentUser.id,
      user: currentUser,
      action: 'document_uploaded',
      details: `Document uploaded: ${file.name}`,
    }

    const newAttachment = {
      id: `${exception.id}-attach-${Date.now()}`,
      name: file.name,
      type: file.type,
      size: file.size,
      url: '#',
      uploadedBy: currentUser.id,
      uploadedAt: new Date(),
    }

    onUpdate({
      ...exception,
      attachments: [...exception.attachments, newAttachment],
      auditLog: [...exception.auditLog, newAuditEntry],
      lastActivityAt: new Date(),
    })

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const isResolved = exception.status !== 'on_hold'

  return (
    <div className="w-[550px] bg-white flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between mb-1">
          <button
            onClick={onClose}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
            Holds
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        <h2 className="text-xl font-semibold text-gray-900">{exception.invoiceNumber}</h2>
        <p className="text-sm text-gray-500">
          Created {formatDistanceToNow(exception.createdAt, { addSuffix: true })} by {exception.owner.name}
        </p>
      </div>

      {/* Status Banner */}
      <div className={clsx(
        'mx-6 mt-4 p-4 rounded-lg border',
        exception.status === 'on_hold' && 'bg-warning-50 border-warning-200',
        exception.status === 'customer_approved' && 'bg-primary-50 border-primary-200',
        exception.status === 'customer_rejected' && 'bg-danger-50 border-danger-200',
        exception.status === 'resolved' && 'bg-gray-50 border-gray-200'
      )}>
        <div className="flex items-center gap-3">
          {exception.status === 'on_hold' && <AlertTriangle className="w-5 h-5 text-warning-600" />}
          {exception.status === 'customer_approved' && <CheckCircle className="w-5 h-5 text-primary-600" />}
          {exception.status === 'customer_rejected' && <XCircle className="w-5 h-5 text-danger-600" />}
          <div>
            <p className={clsx(
              'font-medium',
              exception.status === 'on_hold' && 'text-warning-800',
              exception.status === 'customer_approved' && 'text-primary-800',
              exception.status === 'customer_rejected' && 'text-danger-800'
            )}>
              {getStatusLabel(exception.status)}
            </p>
            <p className="text-sm text-gray-600">
              {exception.status === 'on_hold' && 'This invoice requires your review and action'}
              {exception.status === 'customer_approved' && `Approved on ${format(exception.lastActivityAt, 'MMM d, yyyy')}`}
              {exception.status === 'customer_rejected' && `Rejected on ${format(exception.lastActivityAt, 'MMM d, yyyy')}`}
            </p>
          </div>
        </div>

        {/* Action Buttons - US-5 Customer Self-Service Resolution */}
        {!isResolved && (
          <div className="flex gap-3 mt-4">
            <button
              onClick={handleApprove}
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4" />
              Approve
            </button>
            <button
              onClick={handleReject}
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              Reject
            </button>
          </div>
        )}
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {/* Collapsible Sections */}
        
        {/* Approval Workflow Section */}
        <CollapsibleSection
          title="Approval workflow"
          isExpanded={expandedSections.includes('workflow')}
          onToggle={() => toggleSection('workflow')}
        >
          <div className="flex items-center gap-3 p-3 bg-primary-50 rounded-lg">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-primary-800">
              {isResolved ? getStatusLabel(exception.status) : 'Pending customer review'}
            </span>
          </div>
        </CollapsibleSection>

        {/* Details Section - US-3 Root Cause Diagnosis */}
        <CollapsibleSection
          title="Details"
          isExpanded={expandedSections.includes('details')}
          onToggle={() => toggleSection('details')}
        >
          <div className="space-y-4">
            <DetailRow
              icon={<AlertCircle className="w-4 h-4 text-gray-400" />}
              label="Exception Reason"
              value={getExceptionReasonLabel(exception.exceptionReason)}
            />
            <DetailRow
              icon={<FileQuestion className="w-4 h-4 text-gray-400" />}
              label="Missing Input"
              value={exception.missingInputField || 'N/A'}
            />
            <DetailRow
              icon={<DollarSign className="w-4 h-4 text-gray-400" />}
              label="Amount"
              value={new Intl.NumberFormat('en-US', { style: 'currency', currency: exception.currency }).format(exception.amount)}
            />
            <DetailRow
              icon={<MapPin className="w-4 h-4 text-gray-400" />}
              label="Region"
              value={exception.region}
            />
            <DetailRow
              icon={<UserIcon className="w-4 h-4 text-gray-400" />}
              label="Owner"
              value={exception.owner.name}
            />
            <DetailRow
              icon={<Clock className="w-4 h-4 text-gray-400" />}
              label="Aging"
              value={
                <span className={clsx(
                  'font-medium',
                  exception.agingDays >= 10 && 'text-danger-600',
                  exception.agingDays >= 5 && exception.agingDays < 10 && 'text-warning-600'
                )}>
                  {exception.agingDays} days
                </span>
              }
            />
          </div>
        </CollapsibleSection>

        {/* Root Cause Section - US-3 */}
        <CollapsibleSection
          title="Root Cause Analysis"
          isExpanded={expandedSections.includes('rootcause')}
          onToggle={() => toggleSection('rootcause')}
        >
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-700 leading-relaxed">{exception.rootCause}</p>
          </div>
        </CollapsibleSection>

        {/* Policy and Controls */}
        <CollapsibleSection
          title="Policy and controls"
          isExpanded={expandedSections.includes('policy')}
          onToggle={() => toggleSection('policy')}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Vendor</span>
              <span className="text-sm font-medium text-gray-900">{exception.vendor.name}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Vendor Code</span>
              <span className="text-sm font-medium text-gray-900">{exception.vendor.code}</span>
            </div>
          </div>
        </CollapsibleSection>

        {/* Attachments - US-4 */}
        <CollapsibleSection
          title={`Attachments (${exception.attachments.length})`}
          isExpanded={expandedSections.includes('attachments')}
          onToggle={() => toggleSection('attachments')}
        >
          <div className="space-y-2">
            {exception.attachments.map(attachment => (
              <div key={attachment.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <FileText className="w-5 h-5 text-gray-400" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{attachment.name}</p>
                  <p className="text-xs text-gray-500">
                    {(attachment.size / 1024).toFixed(1)} KB • {format(attachment.uploadedAt, 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
            ))}
            
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-200 rounded-lg text-gray-500 hover:border-primary-300 hover:text-primary-600 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span className="text-sm font-medium">Upload document</span>
            </button>
          </div>
        </CollapsibleSection>

        {/* Audit Log - US-6 */}
        <CollapsibleSection
          title="Audit Trail"
          isExpanded={expandedSections.includes('audit')}
          onToggle={() => toggleSection('audit')}
        >
          <div className="space-y-3">
            {[...exception.auditLog].reverse().map((entry, index) => (
              <div key={entry.id} className="flex gap-3">
                <div className="relative">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <History className="w-4 h-4 text-gray-500" />
                  </div>
                  {index < exception.auditLog.length - 1 && (
                    <div className="absolute top-8 left-1/2 -translate-x-1/2 w-px h-full bg-gray-200" />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <p className="text-sm font-medium text-gray-900">{getAuditActionLabel(entry.action)}</p>
                  <p className="text-sm text-gray-600">{entry.details}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {entry.user.name} • {format(entry.timestamp, 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CollapsibleSection>
      </div>

      {/* Activity & Comments Section - US-4 */}
      <div className="border-t border-gray-200 flex-shrink-0">
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
          <h3 className="text-sm font-medium text-gray-900">Activity & comments</h3>
        </div>
        
        {/* Comments List */}
        <div className="max-h-48 overflow-y-auto px-6 py-3 space-y-4">
          {exception.comments.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">No comments yet</p>
          ) : (
            exception.comments.map(c => (
              <div key={c.id} className="flex gap-3">
                <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0">
                  {c.user.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">{c.user.name}</span>
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(c.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{c.content}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Comment Input */}
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0">
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Leave a comment and mention others with @"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                rows={2}
              />
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors">
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors">
                    <AtSign className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors">
                    <Link2 className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={handleAddComment}
                  disabled={!comment.trim() || isSubmitting}
                  className="flex items-center gap-1 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper Components
function CollapsibleSection({
  title,
  isExpanded,
  onToggle,
  children,
}: {
  title: string
  isExpanded: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="border-b border-gray-100 py-4">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between text-left"
      >
        <span className="text-sm font-medium text-gray-900">{title}</span>
        <ChevronDown className={clsx('w-4 h-4 text-gray-400 transition-transform', isExpanded && 'rotate-180')} />
      </button>
      {isExpanded && <div className="mt-3">{children}</div>}
    </div>
  )
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-3">
      {icon}
      <span className="text-sm text-gray-500 w-32">{label}</span>
      <span className="text-sm text-gray-900 flex-1">{value}</span>
    </div>
  )
}
