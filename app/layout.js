import "./globals.css";

export const metadata = {
  title: "Agentic Todos",
  description: "A minimal Next.js Todo app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
