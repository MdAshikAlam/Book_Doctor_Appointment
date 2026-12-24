import { ArrowRight, Check } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

const Hero = () => {
  return (
    <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-gradient-to-b from-[#FFFFFF] to-[#F6FCFA] pt-10 pb-16">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0v60M0 30h60' stroke='%230E7C66' stroke-width='2' fill='none'/%3E%3C/svg%3E")`,
        backgroundSize: '40px 40px'
      }} />

      {/* Ambient Glowing Orbs */}
      <div className="absolute top-10 left-1/4 w-72 h-72 bg-[#0E7C66]/10 rounded-full filter blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-16">
          {/* Left Content */}
          <div className="max-w-2xl text-center lg:text-left">
            {/* Heading */}
            <h1 className="font-h1 text-slate-900 mb-6">
              Find the Right <br />
              <span className="text-[#0E7C66]">Doctor</span> <br />
              Near You
            </h1>

            {/* Sub Heading */}
            <p className="font-body-primary text-slate-500 mb-8 max-w-xl">
              Book appointments instantly with verified doctors and clinics across India. Search by specialty, symptoms, clinic, doctor name, or location.
            </p>

            {/* Benefits list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 mb-8 w-fit mx-auto lg:mx-0">
              {[
                'Verified Doctors',
                'Verified Clinics',
                'Instant Appointment Booking',
                'Nearby Healthcare Services',
                'Secure Patient Experience',
                'Real-Time Slot Availability'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-2.5 justify-start">
                  <div className="w-5 h-5 rounded-full bg-[#0E7C66]/10 flex items-center justify-center text-[#0E7C66] shrink-0">
                    <Check size={12} weight="bold" />
                  </div>
                  <span className="text-xs font-bold text-slate-600">{benefit}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center mb-4">
              <Link 
                href="/specialties#doctor-listings"
                className="btn-primary-custom w-full sm:w-auto"
              >
                Find Doctors Near Me <ArrowRight size={16} weight="bold" />
              </Link>
              <Link 
                href="/specialties"
                className="btn-secondary-custom w-full sm:w-auto"
              >
                Browse Specialties
              </Link>
            </div>

            {/* Clinic Partner Network Prompt */}
            <div className="flex items-center gap-2 justify-center mt-2 mb-12 text-xs font-bold text-slate-500">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0E7C66]/60 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0E7C66]" />
              </span>
              <span>Are you a clinic or healthcare provider?</span>
              <Link 
                href="/contact" 
                className="text-[#0E7C66] hover:underline font-black flex items-center gap-0.5 group"
              >
                Join our network
                <ArrowRight size={12} weight="bold" className="transform group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Right Content - Visuals */}
          <div className="relative w-full lg:w-1/2 lg:pt-2">
            <div className="relative z-10 w-full max-w-[500px] mx-auto lg:ml-auto">
              {/* Main Doctor Image Container */}
              <div className="relative rounded-[3rem] overflow-hidden bg-white p-2 shadow-[0_30px_60px_rgba(0,0,0,0.12)] ring-[16px] ring-[#0E7C66]/8">
                <div className="rounded-[2.5rem] overflow-hidden aspect-[4/5] relative">
                  <img
                    src="/image/pexels-pavel-danilyuk-5998466.jpg"
                    alt="Doctor"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E7C66]/20 to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
