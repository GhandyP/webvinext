import Link from "vinext/shims/link";

import { NAV_ITEMS, SITE_NAME } from "../lib/site-config";

interface SiteHeaderProps {
  currentPath?: string | null;
}

export function SiteHeader({ currentPath = "/" }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <nav className="site-header__nav" aria-label="Primary navigation">
        <Link href="/" className="site-header__brand" aria-label={`${SITE_NAME} home`}>
          <span className="site-header__logo">
            <span className="site-header__brand-mark">{SITE_NAME}</span>
          </span>
        </Link>

        <ul className="site-header__links">
          {NAV_ITEMS.map((item) => {
            const isCurrentPage = item.href === currentPath;
            const isSectionActive =
              item.href !== "/" &&
              typeof currentPath === "string" &&
              currentPath.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrentPage ? "page" : undefined}
                  data-section-active={isSectionActive ? "true" : undefined}
                  className={`site-header__link${isCurrentPage || isSectionActive ? " site-header__link--active" : ""}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
