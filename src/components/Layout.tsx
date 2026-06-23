import { Link, Outlet, useLocation } from 'react-router-dom';

export default function Layout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="flex min-h-screen min-h-[100dvh] flex-col bg-amazon-bg">
      <header className="safe-top bg-amazon-navy text-white shadow-md">
        <div className="mx-auto flex max-w-[1500px] items-stretch px-2 py-2.5 sm:px-4 sm:py-3 md:px-6">
          <nav className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:items-center sm:gap-1 sm:ml-auto">
            <Link
              to="/"
              className={`min-h-[44px] rounded-md px-2 py-2 text-center text-xs font-medium leading-tight transition sm:min-h-0 sm:px-5 sm:py-2.5 sm:text-sm ${
                !isAdmin
                  ? 'bg-amazon-navy-light text-white ring-1 ring-white/10'
                  : 'text-slate-200 hover:bg-amazon-navy-light hover:text-amazon-orange'
              }`}
            >
              Products
            </Link>
            <Link
              to="/admin"
              className={`min-h-[44px] rounded-md px-2 py-2 text-center text-xs font-medium leading-tight transition sm:min-h-0 sm:px-5 sm:py-2.5 sm:text-sm ${
                isAdmin
                  ? 'bg-amazon-navy-light text-white ring-1 ring-white/10'
                  : 'text-slate-200 hover:bg-amazon-navy-light hover:text-amazon-orange'
              }`}
            >
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full min-w-0 max-w-[1500px] flex-1 px-2 py-3 sm:px-4 sm:py-6 md:px-6">
        <Outlet />
      </main>

      <footer className="safe-bottom mt-auto border-t border-amazon-navy/20 bg-amazon-navy py-6 text-center text-white sm:py-10">
        <p className="px-2 text-[13px] font-semibold leading-snug tracking-tight sm:px-4 sm:text-lg">
          Amazon Product Intelligence Platform
        </p>
        <p className="mx-auto mt-2 max-w-md px-3 text-[11px] leading-relaxed text-slate-300 sm:px-4 sm:text-sm">
          Monitor your catalog, competitors, and price history in one place
        </p>
      </footer>
    </div>
  );
}
