import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div>
          <Link className="logo footer-logo" href="/">
            <span className="logo-mark" aria-hidden="true"><i /><i /><i /></span>
            <span className="logo-text">VIBE<span>BUZZ</span></span>
          </Link>
          <p>Feel the vibe know the buzz.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/#media">Videos &amp; pictures</Link>
          <Link href="/stories">All stories</Link>
          <Link href="/stories?category=music">Music</Link>
          <Link href="/stories?category=movies">Movies &amp; TV</Link>
          <Link href="/stories?category=culture">Culture</Link>
          <Link href="/admin">Account</Link>
        </nav>
        <p className="copyright">© 2026 Vibe Buzz. Made for the curious.</p>
      </div>
    </footer>
  );
}
