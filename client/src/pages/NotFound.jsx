import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-start px-6 py-20">
      <p className="text-sm font-medium text-[#0F766E]">404</p>
      <h1 className="mt-2 text-4xl font-normal text-[#1C1917]">Page not found</h1>
      <p className="mt-3 text-sm text-[#57534E]">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292524]"
      >
        Return home
      </Link>
    </main>
  );
}

export default NotFound;
