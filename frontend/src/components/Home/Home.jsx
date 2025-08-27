import { Link } from 'react-router-dom';
import illustration from '../../assets/img/hypertension.png'; // Adjust the path as necessary
export default function Home() {
  document.title = "Home | Prehypertension Detector";

  return (
    <div className="min-h-screen bg-white px-4 py-12 flex items-center justify-center">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Text Section */}
        <div className="space-y-6">
          <h1 className="text-4xl sm:text-5xl font-bold text-primary-blue font-urbanist">
            Welcome to Prehypertension Detector
          </h1>

          <p className="text-lg text-gray-700 font-urbanist">
            Hypertension is a silent killer. It's hard to spot and even harder to treat once it takes hold.
            Early detection is key—but how can you detect something so elusive?
          </p>

          <p className="text-lg text-gray-700 font-urbanist">
            Presenting <span className="font-semibold text-primary-blue">Prehypertension Detector</span>, an AI-powered web
            application that delivers accurate and fast health insights—when they matter most.
          </p>

          <Link to="/predict">
            <button className="mt-4 bg-primary-blue hover:bg-blue-700 text-white text-lg font-medium px-6 py-2 rounded-2xl transition duration-300">
              Check your condition
            </button>
          </Link>
        </div>

        {/* Image Section */}
        <div className="hidden md:block">
          <img
            src={illustration} // Replace with actual image path
            alt="Health Detection Illustration"
            className="w-full h-auto max-h-[400px] object-contain"
          />
        </div>
      </div>
    </div>
  );
}