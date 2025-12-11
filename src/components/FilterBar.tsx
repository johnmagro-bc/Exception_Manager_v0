import { Search, Filter, X, Calendar, ChevronDown } from 'lucide-react'
import { FilterState, ExceptionReason, getExceptionReasonLabel, User, Vendor } from '../types'
import { useState, useRef, useEffect } from 'react'
import clsx from 'clsx'

interface FilterBarProps {
  filters: FilterState
  onFilterChange: (key: keyof FilterState, value: string | null) => void
  onClearFilters: () => void
  vendors: Vendor[]
  regions: string[]
  owners: User[]
}

const exceptionReasons: ExceptionReason[] = [
  'missing_po_number',
  'rate_discrepancy',
  'duplicate_invoice',
  'missing_documentation',
  'quantity_mismatch',
  'unauthorized_charges',
  'contract_violation',
  'pricing_error',
]

interface DropdownProps {
  label: string
  value: string | null
  options: { value: string; label: string }[]
  onChange: (value: string | null) => void
  placeholder?: string
}

function Dropdown({ label, value, options, onChange, placeholder = 'All' }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedOption = options.find(o => o.value === value)

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          'flex items-center gap-2 px-3 py-2 border rounded-lg text-sm transition-colors',
          value
            ? 'border-primary-300 bg-primary-50 text-primary-700'
            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
        )}
      >
        <span className="text-gray-500 text-xs font-medium">{label}:</span>
        <span className="font-medium">{selectedOption?.label || placeholder}</span>
        <ChevronDown className={clsx('w-4 h-4 transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1 max-h-64 overflow-auto">
          <button
            onClick={() => {
              onChange(null)
              setIsOpen(false)
            }}
            className={clsx(
              'w-full text-left px-3 py-2 text-sm hover:bg-gray-50',
              !value && 'bg-primary-50 text-primary-700'
            )}
          >
            {placeholder}
          </button>
          {options.map(option => (
            <button
              key={option.value}
              onClick={() => {
                onChange(option.value)
                setIsOpen(false)
              }}
              className={clsx(
                'w-full text-left px-3 py-2 text-sm hover:bg-gray-50',
                value === option.value && 'bg-primary-50 text-primary-700'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function FilterBar({
  filters,
  onFilterChange,
  onClearFilters,
  vendors,
  regions,
  owners,
}: FilterBarProps) {
  const hasActiveFilters = Object.values(filters).some(v => v !== null && v !== '')

  return (
    <div className="px-6 py-4 bg-white border-b border-gray-200">
      <div className="flex items-center gap-4 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search or filter..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value || null)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        {/* Filter Icon */}
        <div className="flex items-center gap-2 text-gray-400">
          <Filter className="w-4 h-4" />
        </div>

        {/* Vendor Filter */}
        <Dropdown
          label="Vendor"
          value={filters.vendor}
          options={vendors.map(v => ({ value: v.id, label: v.name }))}
          onChange={(value) => onFilterChange('vendor', value)}
        />

        {/* Region Filter */}
        <Dropdown
          label="Region"
          value={filters.region}
          options={regions.map(r => ({ value: r, label: r }))}
          onChange={(value) => onFilterChange('region', value)}
        />

        {/* Exception Reason Filter */}
        <Dropdown
          label="Reason"
          value={filters.exceptionReason}
          options={exceptionReasons.map(r => ({ value: r, label: getExceptionReasonLabel(r) }))}
          onChange={(value) => onFilterChange('exceptionReason', value as ExceptionReason | null)}
        />

        {/* Owner Filter */}
        <Dropdown
          label="Owner"
          value={filters.owner}
          options={owners.map(o => ({ value: o.id, label: o.name }))}
          onChange={(value) => onFilterChange('owner', value)}
        />

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
            Clear filters
          </button>
        )}

        {/* Options Menu (placeholder for additional actions) */}
        <div className="ml-auto flex items-center gap-2">
          <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <Calendar className="w-4 h-4" />
          </button>
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors">
            Options
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
