import { Nav } from 'react-bootstrap';
import { NavLink, useLocation } from 'react-router-dom';
import logo from '../../assets/img/logo.png'; // Make sure you have a logo image

export default function Header() {
  const location = useLocation();
  return (
    <nav className="bg-gray-900 text-white shadow-md">
      <div className="max-w-screen-xl mx-auto px-4 py-2 flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center space-x-3">
          <img src={logo} alt="Logo" className="h-8 w-auto" /> {/* Replace with your logo */}
          <span className="text-xl font-semibold">Prehypertension Detector</span>
        </div>

        {/* Navbar Links */}
        <div className="hidden md:flex space-x-6">
          <NavLink
            to="/"
            className="text-gray-300 hover:text-white transition-colors"
            activeClassName="text-white"
          >
            Home
          </NavLink>
          <NavLink
            to="/about"
            className="text-gray-300 hover:text-white transition-colors"
            activeClassName="text-white"
          >
            About
          </NavLink>
          <NavLink
            to="/contact"
            className="text-gray-300 hover:text-white transition-colors"
            activeClassName="text-white"
          >
            Contact Us
          </NavLink>
        </div>

        {/* Button for specific routes */}
        {location.pathname !== '/' && location.pathname !== '/predict' && (
          <div>
            <NavLink
              to="/predict"
              className="bg-gray-800 text-white hover:bg-gray-700 py-2 px-4 rounded-md"
            >
              Check Condition
            </NavLink>
          </div>
        )}

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button
            className="text-white focus:outline-none"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Collapse Menu */}
      <div className="collapse navbar-collapse" id="navbarNav">
        <Nav className="ml-auto space-y-4 md:hidden">
          <NavLink
            to="/"
            className="block py-2 text-gray-300 hover:text-white transition-colors"
            activeClassName="text-white"
          >
            Home
          </NavLink>
          <NavLink
            to="/about"
            className="block py-2 text-gray-300 hover:text-white transition-colors"
            activeClassName="text-white"
          >
            About
          </NavLink>
          <NavLink
            to="/contact"
            className="block py-2 text-gray-300 hover:text-white transition-colors"
            activeClassName="text-white"
          >
            Contact Us
          </NavLink>
          {location.pathname !== '/' && location.pathname !== '/predict' && (
            <NavLink
              to="/predict"
              className="block py-2 bg-blue-600 text-white hover:bg-blue-700 px-4 rounded-md"
            >
              Check Condition
            </NavLink>
          )}
        </Nav>
      </div>
    </nav>
  );
}
