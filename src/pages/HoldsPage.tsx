import { useState, useMemo } from 'react'
import { 
  InvoiceException, 
  FilterState, 
  SortState
} from '../types'
import { mockExceptions, mockVendors, mockRegions, mockUsers } from '../data/mockData'
import ExceptionTable from '../components/ExceptionTable'
import ExceptionDetailPanel from '../components/ExceptionDetailPanel'
import FilterBar from '../components/FilterBar'
import { AlertCircle, Clock } from 'lucide-react'

type TabType = 'all' | 'needs_action' | 'pending';

export default function HoldsPage() {
  const [exceptions, setExceptions] = useState<InvoiceException[]>(mockExceptions)
  const [selectedExceptionId, setSelectedExceptionId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('all')
  const [filters, setFilters] = useState<FilterState>({
    vendor: null,
    region: null,
    exceptionReason: null,
    owner: null,
    status: null,
    search: '',
  })
  const [sort, setSort] = useState<SortState>({
    field: 'aging',
    direction: 'desc',
  })

  // Filter and sort exceptions
  const filteredExceptions = useMemo(() => {
    let result = [...exceptions]

    // Tab filter
    if (activeTab === 'needs_action') {
      result = result.filter(e => e.agingDays >= 5 || e.status === 'on_hold')
    } else if (activeTab === 'pending') {
      result = result.filter(e => e.status === 'on_hold')
    }

    // Apply filters
    if (filters.vendor) {
      result = result.filter(e => e.vendor.id === filters.vendor)
    }
    if (filters.region) {
      result = result.filter(e => e.region === filters.region)
    }
    if (filters.exceptionReason) {
      result = result.filter(e => e.exceptionReason === filters.exceptionReason)
    }
    if (filters.owner) {
      result = result.filter(e => e.owner.id === filters.owner)
    }
    if (filters.status) {
      result = result.filter(e => e.status === filters.status)
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      result = result.filter(e =>
        e.invoiceNumber.toLowerCase().includes(searchLower) ||
        e.vendor.name.toLowerCase().includes(searchLower) ||
        e.rootCause.toLowerCase().includes(searchLower)
      )
    }

    // Apply sort
    result.sort((a, b) => {
      let comparison = 0
      switch (sort.field) {
        case 'aging':
          comparison = a.agingDays - b.agingDays
          break
        case 'lastActivity':
          comparison = a.lastActivityAt.getTime() - b.lastActivityAt.getTime()
          break
        case 'amount':
          comparison = a.amount - b.amount
          break
        case 'vendor':
          comparison = a.vendor.name.localeCompare(b.vendor.name)
          break
        case 'invoiceNumber':
          comparison = a.invoiceNumber.localeCompare(b.invoiceNumber)
          break
      }
      return sort.direction === 'asc' ? comparison : -comparison
    })

    return result
  }, [exceptions, activeTab, filters, sort])

  // Get selected exception
  const selectedException = useMemo(() => {
    return exceptions.find(e => e.id === selectedExceptionId) || null
  }, [exceptions, selectedExceptionId])

  // Count exceptions needing action (aging > 5 days)
  const needsActionCount = useMemo(() => {
    return exceptions.filter(e => e.agingDays >= 5 && e.status === 'on_hold').length
  }, [exceptions])

  // Count pending exceptions
  const pendingCount = useMemo(() => {
    return exceptions.filter(e => e.status === 'on_hold').length
  }, [exceptions])

  // Handle exception update
  const handleUpdateException = (updatedException: InvoiceException) => {
    setExceptions(prev =>
      prev.map(e => (e.id === updatedException.id ? updatedException : e))
    )
  }

  // Handle filter changes
  const handleFilterChange = (key: keyof FilterState, value: string | null) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({
      vendor: null,
      region: null,
      exceptionReason: null,
      owner: null,
      status: null,
      search: '',
    })
  }

  const tabs = [
    { id: 'all' as TabType, label: 'All', count: exceptions.length, icon: null },
    { id: 'needs_action' as TabType, label: 'Needs action', count: needsActionCount, icon: <AlertCircle className="w-4 h-4" /> },
    { id: 'pending' as TabType, label: 'Pending', count: pendingCount, icon: <Clock className="w-4 h-4" /> },
  ]

  return (
    <div className="flex h-full">
      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-w-0 ${selectedException ? 'border-r border-gray-200' : ''}`}>
        {/* Page Header */}
        <div className="px-6 py-6 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Manage spend</p>
              <h1 className="text-2xl font-semibold text-gray-900">Holds</h1>
            </div>
            <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm">
              Export Report
            </button>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-6 border-b border-gray-200 -mb-px">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 pb-3 px-1 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                <span className="font-medium text-sm">{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Filter Bar */}
        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          vendors={mockVendors}
          regions={mockRegions}
          owners={mockUsers.filter(u => u.role === 'bc_team')}
        />

        {/* Exception Table */}
        <div className="flex-1 overflow-auto">
          <ExceptionTable
            exceptions={filteredExceptions}
            selectedId={selectedExceptionId}
            onSelect={setSelectedExceptionId}
            sort={sort}
            onSortChange={setSort}
          />
        </div>
      </div>

      {/* Detail Panel */}
      {selectedException && (
        <ExceptionDetailPanel
          exception={selectedException}
          onClose={() => setSelectedExceptionId(null)}
          onUpdate={handleUpdateException}
        />
      )}
    </div>
  )
}
