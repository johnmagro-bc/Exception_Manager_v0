import { NavLink } from 'react-router-dom'
import { 
  FileText, 
  Home, 
  CreditCard, 
  BarChart3, 
  Settings, 
  HelpCircle,
  ChevronDown,
  Building2
} from 'lucide-react'
import { useState } from 'react'
import clsx from 'clsx'

interface NavItem {
  label: string
  path?: string
  icon: React.ReactNode
  children?: { label: string; path: string }[]
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: <Home className="w-5 h-5" />,
  },
  {
    label: 'Invoices',
    icon: <FileText className="w-5 h-5" />,
    children: [
      { label: 'All Invoices', path: '/invoices/all' },
      { label: 'Holds', path: '/invoices/holds' },
      { label: 'Processed', path: '/invoices/processed' },
    ],
  },
  {
    label: 'Payments',
    path: '/payments',
    icon: <CreditCard className="w-5 h-5" />,
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: <BarChart3 className="w-5 h-5" />,
  },
  {
    label: 'Vendors',
    path: '/vendors',
    icon: <Building2 className="w-5 h-5" />,
  },
]

const bottomNavItems: NavItem[] = [
  {
    label: 'Settings',
    path: '/settings',
    icon: <Settings className="w-5 h-5" />,
  },
  {
    label: 'Help & Support',
    path: '/help',
    icon: <HelpCircle className="w-5 h-5" />,
  },
]

export default function Sidebar() {
  const [expandedItems, setExpandedItems] = useState<string[]>(['Invoices'])

  const toggleExpand = (label: string) => {
    setExpandedItems(prev =>
      prev.includes(label)
        ? prev.filter(item => item !== label)
        : [...prev, label]
    )
  }

  const renderNavItem = (item: NavItem) => {
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedItems.includes(item.label)

    if (hasChildren) {
      return (
        <div key={item.label}>
          <button
            onClick={() => toggleExpand(item.label)}
            className={clsx(
              'w-full flex items-center justify-between px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors',
              isExpanded && 'bg-gray-100'
            )}
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span className="font-medium text-sm">{item.label}</span>
            </div>
            <ChevronDown
              className={clsx(
                'w-4 h-4 transition-transform',
                isExpanded && 'rotate-180'
              )}
            />
          </button>
          {isExpanded && (
            <div className="ml-8 mt-1 space-y-1">
              {item.children?.map(child => (
                <NavLink
                  key={child.path}
                  to={child.path}
                  className={({ isActive }) =>
                    clsx(
                      'block px-3 py-2 rounded-lg text-sm transition-colors',
                      isActive
                        ? 'bg-primary-50 text-primary-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    )
                  }
                >
                  {child.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      )
    }

    return (
      <NavLink
        key={item.path}
        to={item.path!}
        className={({ isActive }) =>
          clsx(
            'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
            isActive
              ? 'bg-primary-50 text-primary-700 font-medium'
              : 'text-gray-700 hover:bg-gray-100'
          )
        }
      >
        {item.icon}
        <span className="font-medium text-sm">{item.label}</span>
      </NavLink>
    )
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="text-lg font-semibold text-gray-900">BlueCargo</span>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Manage Spend
        </p>
        {navItems.map(renderNavItem)}
      </nav>

      {/* Bottom Navigation */}
      <div className="p-4 border-t border-gray-200 space-y-1">
        {bottomNavItems.map(renderNavItem)}
      </div>
    </aside>
  )
}
