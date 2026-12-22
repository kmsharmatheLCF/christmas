import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="footer-top">
        <Link className="brand" href="/">
          <span className="brand-mark">✳</span>
          <span>
            CHRISTMAS<span className="brand-small">SECRET SANTA</span>
          </span>
        </Link>
        <p>
          May your days be merry,
          <br />
          your nights be bright.
        </p>
        <Link href="/#home" className="back-top">
          BACK TO THE STARS <ArrowRight size={14} />
        </Link>
      </div>
      <div className="footer-bottom">
        <span>© {year} CHRISTMAS WONDERLAND</span>
        <span>
          MADE WITH LOVE &amp; CHRISTMAS MAGIC <b>♥</b>
        </span>
        <span>
          <Link href="/login?mode=admin" className="hover:text-[#e2c58c] transition-colors">
            ORGANIZER ADMIN
          </Link>
        </span>
      </div>
      <div className="footer-stars">✦ &nbsp; ✧ &nbsp; ✦</div>
    </footer>
  );
}
