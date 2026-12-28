import { useEffect, useState } from 'react'

const NAV_LINKS = [
  { label: 'Company Search', href: '#search' },
  { label: 'Registry Summary', href: '#summary' },
  { label: 'Directory', href: '#directory' },
]

function Header({ onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLinkClick = (href) => {
    const sectionId = href.replace(/^#/, '')
    if (onNavigate && sectionId) {
      onNavigate(sectionId)
    }
  }

  useEffect(() => {
    if (!menuOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#search"
          onClick={() => handleLinkClick('#search')}
          className="flex items-center gap-2.5 text-navy-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-navy-900 text-white shadow-xs">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16" />
              <path d="M14 9h5a1 1 0 0 1 1 1v11" />
              <path d="M2 21h20" />
              <path d="M8 8h2" />
              <path d="M8 12h2" />
              <path d="M8 16h2" />
              <path d="M17 13h.01" />
              <path d="M17 17h.01" />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-navy-900">
              FileSure
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-slate-500">
              Corporate Registry
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => handleLinkClick(link.href)}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
            India MCA Dataset
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
        >
          {menuOpen ? (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setMenuOpen(false)
                  handleLinkClick(link.href)
                }}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-3 border-t border-slate-100 pt-3">
            <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
              India MCA Dataset
            </span>
          </div>
        </nav>
      )}
    </header>
  )
}

export default Header
