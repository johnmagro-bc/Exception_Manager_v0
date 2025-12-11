import { InvoiceException, SortState, SortField, getExceptionReasonLabel, getStatusLabel } from '../types'
import { formatDistanceToNow } from 'date-fns'
import { AlertTriangle, Clock, ChevronUp, ChevronDown, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import clsx from 'clsx'

interface ExceptionTableProps {
  exceptions: InvoiceException[]
  selectedId: string | null
  onSelect: (id: string) => void
  sort: SortState
  onSortChange: (sort: SortState) => void
}

function SortHeader({
  label,
  field,
  sort,
  onSortChange,
}: {
  label: string
  field: SortField
  sort: SortState
  onSortChange: (sort: SortState) => void
}) {
  const isActive = sort.field === field
  
  const handleClick = () => {
    if (isActive) {
      onSortChange({ field, direction: sort.direction === 'asc' ? 'desc' : 'asc' })
    } else {
      onSortChange({ field, direction: 'desc' })
    }
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700"
    >
      {label}
      <span className="flex flex-col">
        <ChevronUp className={clsx('w-3 h-3 -mb-1', isActive && sort.direction === 'asc' ? 'text-primary-600' : 'text-gray-300')} />
        <ChevronDown className={clsx('w-3 h-3', isActive && sort.direction === 'desc' ? 'text-primary-600' : 'text-gray-300')} />
      </span>
    </button>
  )
}

function AgingBadge({ days }: { days: number }) {
  const isUrgent = days >= 10
  const isWarning = days >= 5

  return (
    <div className={clsx(
      'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
      isUrgent && 'bg-danger-100 text-danger-700',
      !isUrgent && isWarning && 'bg-warning-100 text-warning-700',
      !isUrgent && !isWarning && 'bg-gray-100 text-gray-600'
    )}>
      {(isUrgent || isWarning) && <AlertTriangle className="w-3 h-3" />}
      {days} days
    </div>
  )
}

function StatusBadge({ status }: { status: InvoiceException['status'] }) {
  const configs = {
    on_hold: { icon: Clock, bgColor: 'bg-warning-100', textColor: 'text-warning-700' },
    customer_approved: { icon: CheckCircle, bgColor: 'bg-primary-100', textColor: 'text-primary-700' },
    customer_rejected: { icon: XCircle, bgColor: 'bg-danger-100', textColor: 'text-danger-700' },
    resolved: { icon: CheckCircle, bgColor: 'bg-gray-100', textColor: 'text-gray-600' },
  }
  const config = configs[status]
  const Icon = config.icon

  return (
    <div className={clsx(
      'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
      config.bgColor,
      config.textColor
    )}>
      <Icon className="w-3 h-3" />
      {getStatusLabel(status)}
    </div>
  )
}

export default function ExceptionTable({
  exceptions,
  selectedId,
  onSelect,
  sort,
  onSortChange,
}: ExceptionTableProps) {
  if (exceptions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <AlertCircle className="w-12 h-12 text-gray-300 mb-4" />
        <p className="text-lg font-medium">No exceptions found</p>
        <p className="text-sm">Try adjusting your filters</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
          <tr>
            <th className="w-10 px-4 py-3">
              <input type="checkbox" className="rounded border-gray-300" />
            </th>
            <th className="px-4 py-3 text-left">
              <SortHeader label="Invoice" field="invoiceNumber" sort={sort} onSortChange={onSortChange} />
            </th>
            <th className="px-4 py-3 text-left">
              <SortHeader label="Vendor" field="vendor" sort={sort} onSortChange={onSortChange} />
            </th>
            <th className="px-4 py-3 text-left">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Exception Reason</span>
            </th>
            <th className="px-4 py-3 text-left">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</span>
            </th>
            <th className="px-4 py-3 text-left">
              <SortHeader label="Aging" field="aging" sort={sort} onSortChange={onSortChange} />
            </th>
            <th className="px-4 py-3 text-left">
              <SortHeader label="Amount" field="amount" sort={sort} onSortChange={onSortChange} />
            </th>
            <th className="px-4 py-3 text-left">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Owner</span>
            </th>
            <th className="px-4 py-3 text-left">
              <SortHeader label="Last Activity" field="lastActivity" sort={sort} onSortChange={onSortChange} />
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {exceptions.map(exception => (
            <tr
              key={exception.id}
              onClick={() => onSelect(exception.id)}
              className={clsx(
                'cursor-pointer transition-colors',
                selectedId === exception.id
                  ? 'bg-primary-50'
                  : 'hover:bg-gray-50',
                exception.agingDays >= 10 && 'border-l-4 border-l-danger-500',
                exception.agingDays >= 5 && exception.agingDays < 10 && 'border-l-4 border-l-warning-500'
              )}
            >
              <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                <input type="checkbox" className="rounded border-gray-300" />
              </td>
              <td className="px-4 py-3">
                <div>
                  <p className="font-medium text-gray-900">{exception.invoiceNumber}</p>
                  <p className="text-sm text-gray-500">{exception.region}</p>
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium text-gray-600">
                    {exception.vendor.code.substring(0, 2)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{exception.vendor.name}</p>
                    <p className="text-xs text-gray-500">{exception.vendor.code}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <p className="text-sm text-gray-900">{getExceptionReasonLabel(exception.exceptionReason)}</p>
                {exception.missingInputField && (
                  <p className="text-xs text-gray-500">Missing: {exception.missingInputField}</p>
                )}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={exception.status} />
              </td>
              <td className="px-4 py-3">
                <AgingBadge days={exception.agingDays} />
              </td>
              <td className="px-4 py-3">
                <p className="font-medium text-gray-900">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: exception.currency }).format(exception.amount)}
                </p>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-medium">
                    {exception.owner.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <span className="text-sm text-gray-700">{exception.owner.name}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-500">
                {formatDistanceToNow(exception.lastActivityAt, { addSuffix: true })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
