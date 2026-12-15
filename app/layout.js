import './globals.css';

export const metadata = {
  title: 'EuroWeld & Skilled Trades | International Recruitment Portal',
  description: 'Verified European workforce for Welding, Construction, Electrical, Transport, HoReCa & Manufacturing.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
