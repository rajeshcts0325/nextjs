import Link from 'next/link';
import './style.css';

export const metadata = {
  title: 'Odisha Rising Foundation',
  description:
    'Advancing the growth stories of Odisha to the globe.',
};

export default function RootLayout({ children }) {

  return (
    <html lang="en">

      <body>

        <header className="site-header">

          <div className="wrap">

            <Link href="/" className="site-brand">
              Odisha Rising Foundation
            </Link>

            <nav>
              <Link href="/">Home</Link>
              <Link href="/about">About Us</Link>
            </nav>

          </div>

        </header>

        <main>
          {children}
        </main>

      </body>

    </html>
  );
}
