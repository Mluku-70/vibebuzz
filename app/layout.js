import '../styles.css';
import SearchProvider from '@/components/SearchProvider';
import ThemeCustomizer from '@/components/ThemeCustomizer';
import ToastProvider from '@/components/ToastProvider';

const themeScript = `
(function () {
  try {
    var theme = localStorage.getItem('vibebuzz-theme');
    if (theme === 'light' || theme === 'dark') {
      document.documentElement.dataset.theme = theme;
    }
    var saved = JSON.parse(localStorage.getItem('vibebuzz-accent') || 'null');
    if (saved && saved.hex) {
      document.documentElement.style.setProperty('--pink', saved.hex);
    }
  } catch (error) {}
})();
`;

export const metadata = {
  metadataBase: new URL('https://vibebuzz.local'),
  title: {
    default: 'Vibe Buzz — Feel the vibe know the buzz.',
    template: '%s — Vibe Buzz'
  },
  description: 'Vibe Buzz — Feel the vibe know the buzz. Music, movies, celebrity, culture and the stories shaping entertainment.',
  applicationName: 'Vibe Buzz',
  icons: {
    icon: '/favicon.svg'
  },
  openGraph: {
    type: 'website',
    siteName: 'Vibe Buzz',
    title: 'Vibe Buzz — Feel the vibe know the buzz.',
    description: 'Feel the vibe know the buzz.',
    images: ['https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1400&q=80']
  }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#111126'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <ToastProvider>
          <SearchProvider>
            {children}
            <ThemeCustomizer />
          </SearchProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
