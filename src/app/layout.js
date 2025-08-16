import "./globals.scss";

export const metadata = {
  title: "Princess Birthday Quest",
  description: "A cute birthday adventure game 🎀",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
