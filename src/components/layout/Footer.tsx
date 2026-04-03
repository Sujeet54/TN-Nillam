import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-secondary text-white">
      <div className="max-w-container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-heading font-bold text-white mb-4">TN Nillam</h3>
            <p className="text-gray-400 text-sm">
              Buy and sell commercial, residential, and farm lands across Tamil Nadu. Zero brokerage, direct connections.
            </p>
          </div>
          <div>
            <h4 className="font-heading font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/map" className="text-gray-400 hover:text-white text-sm transition-colors">Browse Properties</Link></li>
              <li><Link to="/sell" className="text-gray-400 hover:text-white text-sm transition-colors">Sell Property</Link></li>
              <li><Link to="/area-converter" className="text-gray-400 hover:text-white text-sm transition-colors">Area Converter</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-semibold text-white mb-4">Property Types</h4>
            <ul className="space-y-2">
              <li><Link to="/map?type=commercial" className="text-gray-400 hover:text-white text-sm transition-colors">Commercial Land</Link></li>
              <li><Link to="/map?type=residential" className="text-gray-400 hover:text-white text-sm transition-colors">Residential Plots</Link></li>
              <li><Link to="/map?type=farm_land" className="text-gray-400 hover:text-white text-sm transition-colors">Farm Land</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>support@tnnillam.com</li>
              <li>+91 70921 07035</li>
              <li>Tamil Nadu, India</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} TN Nillam. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-gray-400 hover:text-white text-sm transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-gray-400 hover:text-white text-sm transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
