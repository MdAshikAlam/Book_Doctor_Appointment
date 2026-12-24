import Link from 'next/link';
import Image from 'next/image';
import { Heart, EnvelopeSimple, Phone, MapPin } from '@phosphor-icons/react/dist/ssr';
import { FaFacebookF, FaXTwitter, FaInstagram, FaLinkedinIn } from 'react-icons/fa6';

const Footer = () => {
  return (
    <footer className="bg-[#063B33] text-white border-t border-[#0e7c66]/30 pt-16 pb-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">

          {/* Brand Info */}
          <div className="space-y-4 lg:col-span-2">
            <Link href="/" className="flex items-center space-x-2 -mt-10 -mb-8">
              <Image
                src="/logoAndIcon/logo.png"
                alt="BookMyDoctor"
                width={350}
                height={100}
                className="h-24 md:h-28 w-auto object-contain brightness-0 invert"
              />
            </Link>
            <p className="text-emerald-100/70 text-sm leading-relaxed max-w-sm font-semibold pl-7">
              BookMyDoctor helps patients discover trusted doctors and clinics nearby while making healthcare access simpler, faster, and more transparent.
              We connect patients with healthcare providers through an easy-to-use appointment booking platform.
            </p>
            <div className="flex space-x-3 pl-7">
              <a href="#" aria-label="Facebook" className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-emerald-100/70 hover:bg-[#0E7C66] hover:border-[#0E7C66] hover:text-white transition-all">
                <FaFacebookF size={14} />
              </a>
              <a href="#" aria-label="X" className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-emerald-100/70 hover:bg-[#0E7C66] hover:border-[#0E7C66] hover:text-white transition-all">
                <FaXTwitter size={14} />
              </a>
              <a href="#" aria-label="Instagram" className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-emerald-100/70 hover:bg-[#0E7C66] hover:border-[#0E7C66] hover:text-white transition-all">
                <FaInstagram size={15} />
              </a>
              <a href="#" aria-label="LinkedIn" className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-emerald-100/70 hover:bg-[#0E7C66] hover:border-[#0E7C66] hover:text-white transition-all">
                <FaLinkedinIn size={14} />
              </a>
            </div>
          </div>

          {/* Column 2: Patients */}
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-wider mb-6">Patients</h3>
            <ul className="space-y-4 font-bold text-sm">
              <li><Link href="/specialties" className="text-emerald-100/70 hover:text-white transition-colors">Search Doctors</Link></li>
              <li><Link href="/specialties" className="text-emerald-100/70 hover:text-white transition-colors">Browse Specialties</Link></li>
              <li><Link href="/appointments" className="text-emerald-100/70 hover:text-white transition-colors">My Appointments</Link></li>
              <li><Link href="/profile" className="text-emerald-100/70 hover:text-white transition-colors">Patient Profile</Link></li>
            </ul>
          </div>

          {/* Column 3: Doctors & Clinics */}
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-wider mb-6">Partners</h3>
            <ul className="space-y-4 font-bold text-sm">
              <li><a href="/contact" className="text-emerald-100/70 hover:text-white transition-colors">For Doctors</a></li>
              <li><a href="/contact" className="text-emerald-100/70 hover:text-white transition-colors">For Clinics</a></li>
              <li><a href="/contact" className="text-emerald-100/70 hover:text-white transition-colors">Clinic Registration</a></li>
              <li><a href="/contact" className="text-emerald-100/70 hover:text-white transition-colors">Software Solutions</a></li>
            </ul>
          </div>

          {/* Column 4: Support & Contact */}
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-wider mb-6">Support</h3>
            <ul className="space-y-4 font-bold text-sm">
              <li><Link href="/contact" className="text-emerald-100/70 hover:text-white transition-colors">Contact Support</Link></li>
              <li><Link href="/about" className="text-emerald-100/70 hover:text-white transition-colors">About BookMyDoctor</Link></li>
              <li className="pt-2 border-t border-[#0e7c66]/20 flex items-center gap-2 text-emerald-100/60 text-xs font-semibold">
                <EnvelopeSimple size={15} weight="duotone" className="text-emerald-100/60" />
                <a href="mailto:support@example.com" className="hover:underline">support@example.com</a>
              </li>
              <li className="flex items-center gap-2 text-emerald-100/60 text-xs font-semibold">
                <Phone size={15} weight="duotone" className="text-emerald-100/60" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-2 text-emerald-100/60 text-xs font-semibold leading-tight">
                <MapPin size={15} weight="duotone" className="text-emerald-100/60 shrink-0 mt-0.5" />
                <span>Sector 62, Noida, Uttar Pradesh, 201301</span>
              </li>
            </ul>
          </div>

        </div>

        <div className="border-t border-[#0e7c66]/20 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-emerald-100/40 text-xs text-center md:text-left font-bold pl-7">
            &copy; {new Date().getFullYear()} BookMyDoctor India. Proudly built for digital healthcare accessibility.
          </p>
          <div className="flex items-center text-xs text-emerald-100/40 font-bold">
            Made with <Heart size={13} weight="fill" className="mx-1 text-rose-500" /> in India.
          </div>
          <div className="flex space-x-6 font-bold">
            <Link href="/privacy" className="text-emerald-100/40 hover:text-white text-xs">Privacy Policy</Link>
            <Link href="/terms" className="text-emerald-100/40 hover:text-white text-xs">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
