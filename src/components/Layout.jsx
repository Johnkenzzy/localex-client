// components/Layout.jsx
export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gray-800 text-white p-4">Local Needs Exchange</header>
      <main className="flex-1 p-6">{children}</main>
      <footer className="bg-gray-800 text-white p-4 text-center">© 2025</footer>
    </div>
  );
}
