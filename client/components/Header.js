export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">🦉</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">OwlMind</h1>
              <p className="text-sm text-gray-500">AI Study Assistant</p>
            </div>
          </div>
          
          <nav className="hidden md:flex space-x-6">
            <a href="#" className="text-gray-600 hover:text-primary-600 transition-colors">
              Home
            </a>
            <a href="#" className="text-gray-600 hover:text-primary-600 transition-colors">
              History
            </a>
            <a href="#" className="text-gray-600 hover:text-primary-600 transition-colors">
              About
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}