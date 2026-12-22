const CURRENT_YEAR = new Date().getFullYear();

function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E7E5E4] bg-[#FAF8F5]">
      <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-2 px-6 py-8 text-sm text-[#57534E] sm:flex-row sm:items-center">
        <p>© {CURRENT_YEAR} Keibo. All rights reserved.</p>
        <p>Share your thoughts. Stay anonymous.</p>
      </div>
    </footer>
  );
}

export default Footer;
