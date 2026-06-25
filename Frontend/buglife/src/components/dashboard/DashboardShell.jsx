import { NAVIGATION_ITEMS } from '../../constants/appConstants'
import { DASHBOARD_TEXT } from '../../constants/uiText'

export function DashboardShell({
  activeDashboardView,
  children,
  onNavigateDashboard,
  onSignOut,
}) {
  const activeNavigationItem = NAVIGATION_ITEMS.find(
    (navigationItem) => navigationItem.id === activeDashboardView,
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-mark">{DASHBOARD_TEXT.BRAND_MARK}</div>
          <div>
            <p className="eyebrow">{DASHBOARD_TEXT.BRAND_EYEBROW}</p>
            <strong>{DASHBOARD_TEXT.BRAND_NAME}</strong>
          </div>
        </div>

        <nav className="side-nav" aria-label="Dashboard sections">
          {NAVIGATION_ITEMS.map((navigationItem) => (
            <button
              className={
                navigationItem.id === activeDashboardView
                  ? 'nav-item active'
                  : 'nav-item'
              }
              key={navigationItem.id}
              type="button"
              onClick={() => onNavigateDashboard(navigationItem.id)}
            >
              <span>{navigationItem.label}</span>
              <small>{navigationItem.eyebrow}</small>
            </button>
          ))}
        </nav>

        <div className="sidebar-note">
          <span>{DASHBOARD_TEXT.TOKEN_AUTH_LABEL}</span>
          <strong>{DASHBOARD_TEXT.TOKEN_AUTH_TITLE}</strong>
          <p>{DASHBOARD_TEXT.TOKEN_AUTH_BODY}</p>
        </div>
      </aside>

      <main className="dashboard">
        <header className="topbar">
          <div>
            <p className="eyebrow">{activeNavigationItem?.eyebrow}</p>
            <h1>{activeNavigationItem?.label}</h1>
          </div>
          <div className="topbar-actions">
            <button type="button" className="ghost-button" onClick={onSignOut}>
              {DASHBOARD_TEXT.SIGN_OUT_BUTTON}
            </button>
          </div>
        </header>

        {children}
      </main>
    </div>
  )
}
