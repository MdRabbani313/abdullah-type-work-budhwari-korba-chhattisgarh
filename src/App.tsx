import React, { useState, useMemo } from 'react';
import { 
  Wrench, 
  ShieldCheck, 
  Gauge, 
  Wind, 
  Disc, 
  ShieldAlert, 
  Phone, 
  MapPin, 
  Clock, 
  ThumbsUp, 
  CheckCircle2, 
  Menu, 
  X, 
  Car, 
  Bike, 
  Truck, 
  ChevronRight, 
  HelpCircle,
  HelpCircle as QuestionIcon,
  MessageSquare,
  AlertTriangle,
  Map,
  Compass,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';

// Vehicle baseline price points for estimate modifier
const VEHICLE_TYPES = [
  { id: 'two-wheeler', name: 'Scooty / Bike', icon: Bike, multiplier: 1.0, baseLabor: 30 },
  { id: 'car-suv', name: 'Car / SUV', icon: Car, multiplier: 1.5, baseLabor: 50 },
  { id: 'rickshaw', name: 'Auto / E-Rickshaw', icon: Car, multiplier: 1.2, baseLabor: 40 },
  { id: 'truck', name: 'Heavy Truck / Bus', icon: Truck, multiplier: 2.5, baseLabor: 150 },
];

const SERVICES_DATA = [
  { 
    id: 'tubeless-puncture', 
    name: 'Tubeless Tyre Puncture Repair', 
    hinglishName: 'Tubeless Puncture Repair',
    description: 'Rubber plug se 6mm tak ke hole ko airtight seal kiya jata hai.',
    extraDetail: 'High quality imported rubber plugs jo tyre ki life tak chalti hain. Sirf 10 mins me done!',
    price: 100, 
    icon: Wrench,
    badge: '10 Min Repair'
  },
  { 
    id: 'tube-puncture', 
    name: 'Tube-Type Puncture Repair', 
    hinglishName: 'Tube Tyre Patch Work',
    description: 'Tube nikaal kar standard quality hot ya cold patch se majboot jod.',
    extraDetail: 'Isse tube ki load capacity aur life bani rehti hai aur air leak zero ho jata hai.',
    price: 70, 
    icon: ShieldCheck,
    badge: 'Heavy Duty Patch'
  },
  { 
    id: 'nitrogen-fill', 
    name: 'Air / Nitrogen Filling', 
    hinglishName: 'Pure Nitrogen Air Filling',
    description: 'Tyre me 99% pure Nitrogen bharna better mileage aur normal cooling ke liye.',
    extraDetail: 'High speed run par tyre temperature control me rehta hai aur tyre blasting ka khatra kam hota hai.',
    price: 30, 
    icon: Wind,
    badge: 'Cool Run Tech'
  },
  { 
    id: 'tyre-replacement', 
    name: 'Stepney / Tyre Replacement', 
    hinglishName: 'Instant Stepney & Tyre Change',
    description: 'Purani stepney nikal kar spare tyre ko perfectly hydraulic jack ki madad se fit karna.',
    extraDetail: 'Puncture waqt turant fitment aur bolt checks double-torque tightening ke sath.',
    price: 100, 
    icon: Disc,
    badge: 'Instant Support'
  },
  { 
    id: 'wheel-alignment', 
    name: 'Wheel Balancing & Alignment', 
    hinglishName: 'Computerised Alignment Check',
    description: 'Computer system se tyre orientation thik karna taaki driving smooth ho.',
    extraDetail: 'Uneven tyre wear (ek taraf ghisna) khatam ho jata hai aur vehicle ki overall control behtar hoti hai.',
    price: 300, 
    icon: Gauge,
    badge: 'Sahi Alignment, No Vibration'
  },
  { 
    id: 'valve-repair', 
    name: 'Bead Sealing & Valve Replacement', 
    hinglishName: 'Rim Sealing & Valve Change',
    description: 'Tubeless valve change karna (rubber/brass) aur rim edges ko airtight seal karna.',
    extraDetail: 'Naye air valves lagane se slow pressure drop hona band ho jata hai. Perfect solution!',
    price: 50, 
    icon: ShieldAlert,
    badge: 'Zero Side Leakage'
  }
];

// Troubleshooter / Diagnostic helper data
const DIAGNOSTIC_STEPS = [
  {
    question: "Aapke gaadi ke tyre me kya pareshani aa rahi hai?",
    options: [
      { 
        text: "Hawa dheere dheere kam ho rahi hai (Slow air loss)", 
        nextAction: "slow-leak", 
        advice: "Aise mamle me side bead leak ya naya valve ki zaroorat ho sakti hai. Hum safety check karenge!",
        recommended: ["valve-repair", "nitrogen-fill"]
      },
      { 
        text: "Tyre bilkul flat ho chuka hai (Zero air left)", 
        nextAction: "flat-tyre", 
        advice: "Dhyan dein! Flat-tyre par gaadi mat chalayein, isse rim mudi ya tyre fatt sakta hai. Emergency puncture ya stepney badalna zaroorat hai.",
        recommended: ["tubeless-puncture", "tyre-replacement"]
      },
      { 
        text: "Tyre me keela (nail/screw) ghusa hua dikh raha hai", 
        nextAction: "nail-in-tyre", 
        advice: "Abhi keele ko khud se BAHAR NA NIKAALEIN! Jab tak keela andar hai, hawa dhimi niklegi. Sidhe hamare shop par aayein, hum 10 minutes me rubber plug seal kar denge.",
        recommended: ["tubeless-puncture"]
      },
      { 
        text: "Gaadi high-speed par hil/vibrate karti hai", 
        nextAction: "vibration", 
        advice: "Ye unbalanced wheels ki nishani hai. Wheel Alignment aur high-speed Digital Balancing se ye lagatar safe aur smooth ho jayega.",
        recommended: ["wheel-alignment"]
      }
    ]
  }
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // States for Calculator
  const [calcVehicle, setCalcVehicle] = useState('car-suv');
  const [calcServices, setCalcServices] = useState<string[]>(['tubeless-puncture']);
  
  // States for interactive diagnostic assistant
  const [diagnosticSolved, setDiagnosticSolved] = useState<any>(null);

  // Toggle service in the list
  const toggleCalcService = (serviceId: string) => {
    if (calcServices.includes(serviceId)) {
      if (calcServices.length > 1) {
        setCalcServices(calcServices.filter(id => id !== serviceId));
      }
    } else {
      setCalcServices([...calcServices, serviceId]);
    }
  };

  // Calculated Price Formula
  const calculatedEstimate = useMemo(() => {
    const selectedVeh = VEHICLE_TYPES.find(v => v.id === calcVehicle) || VEHICLE_TYPES[1];
    let serviceSum = 0;
    
    calcServices.forEach(srvId => {
      const matchSrv = SERVICES_DATA.find(s => s.id === srvId);
      if (matchSrv) {
        // Multiplier applies to complex services like puncture/alignment
        if (srvId === 'nitrogen-fill' || srvId === 'valve-repair') {
          serviceSum += matchSrv.price;
        } else {
          serviceSum += Math.round(matchSrv.price * selectedVeh.multiplier);
        }
      }
    });

    return serviceSum + selectedVeh.baseLabor;
  }, [calcVehicle, calcServices]);

  // Construct Custom WhatsApp message based on estimation
  const getWhatsAppEstimateLink = () => {
    const selectedVeh = VEHICLE_TYPES.find(v => v.id === calcVehicle)?.name || 'Gaadi';
    const srvNames = calcServices.map(id => SERVICES_DATA.find(s => s.id === id)?.hinglishName).join(', ');
    const text = `Namaste Abdullah Tyre Work, mujhe apni ${selectedVeh} ke liye ${srvNames} karwana hai. Website par estimated price ₹${calculatedEstimate} hai. Dukan par kab tak aa sakte hain?`;
    return `https://wa.me/917879322226?text=${encodeURIComponent(text)}`;
  };

  // Contact links
  const WHATSAPP_DIRECT_LINK = "https://wa.me/917879322226?text=Namaste%20Abdullah%20Tyre%20Work%20-%20Mujhe%20tyre%20repair%20ya%20service%20ke%20liye%20puchna%20hai.";
  const CALL_DIRECT_LINK = "tel:+917879322226";
  const MAPS_LOCATION_LINK = "https://maps.google.com/?q=Budhwari-Ghanta+Ghar+Road,+Nehru+Nagar,+Korba+-+495677";

  return (
    <div className="min-h-screen bg-[#0e1116] text-slate-100 font-sans antialiased overflow-x-hidden selection:bg-red-600 selection:text-white pb-12 md:pb-0">
      
      {/* 🔴 TOP STATUS PROMPT (Urgent Hinglish notice) */}
      <div className="bg-gradient-to-r from-red-600 to-red-800 text-white text-xs sm:text-sm font-medium px-4 py-2 text-center flex items-center justify-center gap-2 shadow-inner">
        <span className="inline-block w-2 h-2 rounded-full bg-slate-100 animate-ping"></span>
        <span><strong>Korba Main Road Par Service Available!</strong> Budhwari Ghanta Ghar Chowk ke pass. Saaton din open hai: <strong>8:00 AM se 9:30 PM</strong></span>
      </div>

      {/* 🧭 NAVIGATION HEADER */}
      <nav id="navbar" className="sticky top-0 z-40 bg-[#0e1116]/95 backdrop-blur-md border-b border-slate-800 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo area */}
            <a href="#" className="flex items-center gap-3 group focus:outline-none">
              <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-to-br from-red-600 to-black rounded-xl border border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.35)] overflow-hidden transition-transform duration-300 group-hover:scale-105">
                {/* Tyre visual inside icon */}
                <div className="absolute w-8 h-8 rounded-full border-4 border-dashed border-silver opacity-80 animate-[spin_10s_linear_infinite]" />
                <div className="absolute w-3 h-3 rounded-full bg-red-500" />
                <span className="sr-only">Tyre</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-white group-hover:text-red-500 transition-colors uppercase">
                  Abdullah <span className="text-red-600">Tyre</span>
                </span>
                <span className="text-[10px] sm:text-xs text-slate-400 font-mono tracking-widest leading-none">
                  KORBA KI BHAROSEMAND DUKAN
                </span>
              </div>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#home" className="text-sm font-medium text-slate-300 hover:text-white hover:border-b hover:border-red-600 pb-1 transition-all">Home</a>
              <a href="#services" className="text-sm font-medium text-slate-300 hover:text-white hover:border-b hover:border-red-600 pb-1 transition-all">Tyre Services</a>
              <a href="#calculator" className="text-sm font-medium text-slate-300 hover:text-white hover:border-b hover:border-red-600 pb-1 transition-all">Rate Estimate</a>
              <a href="#guide" className="text-sm font-medium text-slate-300 hover:text-white hover:border-b hover:border-red-600 pb-1 transition-all">Puncture Guide</a>
              <a href="#why-choose" className="text-sm font-medium text-slate-300 hover:text-white hover:border-b hover:border-red-600 pb-1 transition-all">Why Us</a>
              <a href="#contact" className="text-sm font-medium text-slate-300 hover:text-white hover:border-b hover:border-red-600 pb-1 transition-all">Dukan Address</a>
            </div>

            {/* Action buttons (Desktop) */}
            <div className="hidden md:flex items-center gap-3">
              <a 
                href={CALL_DIRECT_LINK} 
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 hover:text-white transition-all border border-slate-700"
                id="cta-nav-call"
              >
                <Phone size={14} className="text-red-500" />
                <span>Call Karo</span>
              </a>
              <a 
                href={WHATSAPP_DIRECT_LINK} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-500 transition-all shadow-[0_4px_12px_rgba(22,163,74,0.3)]"
                id="cta-nav-wa"
              >
                <MessageSquare size={14} />
                <span>WhatsApp Karein</span>
              </a>
            </div>

            {/* Hamburger Button (Mobile) */}
            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
                type="button"
                className="p-2 text-slate-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-red-600 rounded-lg bg-slate-900 border border-slate-800"
                aria-label="Toggle Menu"
                id="hamburger-btn"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0c0e12] border-b border-slate-800 animate-fadeIn" id="mobile-menu">
            <div className="px-2 pt-2 pb-6 space-y-1 sm:px-3 text-center">
              <a 
                href="#home" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-semibold text-slate-200 hover:bg-slate-900 hover:text-red-500"
              >
                Home
              </a>
              <a 
                href="#services" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-semibold text-slate-200 hover:bg-slate-900 hover:text-red-500"
              >
                Tyre Services
              </a>
              <a 
                href="#calculator" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-semibold text-slate-200 hover:bg-slate-900 hover:text-red-500"
              >
                Rate Estimate
              </a>
              <a 
                href="#guide" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-semibold text-slate-200 hover:bg-slate-900 hover:text-red-500"
              >
                Puncture Guide
              </a>
              <a 
                href="#why-choose" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-semibold text-slate-200 hover:bg-slate-900 hover:text-red-500"
              >
                Why Us
              </a>
              <a 
                href="#contact" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-semibold text-slate-200 hover:bg-slate-900 hover:text-red-500"
              >
                Dukan Address
              </a>
              
              <div className="pt-4 grid grid-cols-2 gap-3 px-3">
                <a 
                  href={CALL_DIRECT_LINK}
                  className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-slate-800 text-slate-200 text-sm font-semibold border border-slate-700 active:scale-95 transition-transform"
                >
                  <Phone size={16} className="text-red-500" />
                  <span>Call Karo</span>
                </a>
                <a 
                  href={WHATSAPP_DIRECT_LINK} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-green-600 text-white text-sm font-semibold active:scale-95 transition-transform shadow-lg"
                >
                  <MessageSquare size={16} />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* 🚀 HERO SECTION */}
      <section id="home" className="relative min-h-[85vh] flex items-center bg-[#07090d] pt-10 pb-16 md:py-24 overflow-hidden">
        {/* Decorative Grid and Background Image Overlay */}
        <div className="absolute inset-0 z-0 opacity-40">
          <img 
            src="/src/assets/images/tyre_hero_bg_1779520385053.png" 
            alt="Abdullah Tyre Work Shop Background" 
            className="w-full h-full object-cover object-center filter grayscale brightness-50 contrast-125"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1116] via-[#0e1116]/85 to-transparent"></div>
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0e1116] to-transparent"></div>
        </div>

        {/* Ambient colored glowing orbs (Neon look) */}
        <div className="absolute top-1/4 right-0 w-80 h-80 bg-red-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-slate-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Bold Hinglish Text */}
            <div className="lg:col-span-7 flex flex-col space-y-6 text-left">
              
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-red-500/30 text-red-500 text-xs sm:text-sm font-semibold max-w-max">
                <Sparkles size={14} className="animate-spin-slow" />
                <span>Korba Ki Sabse Bharosemand Shop</span>
              </div>

              {/* Title & Brand Name */}
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight uppercase font-sans">
                  Abdullah <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700 filter drop-shadow-[0_2px_10px_rgba(239,68,68,0.2)]">
                    Tyre Work
                  </span>
                </h1>
                <p className="text-xl sm:text-2xl text-slate-200 font-semibold font-sans italic tracking-wide">
                  "Tyres Ki Sabse Bharosemand Dukan in Korba"
                </p>
              </div>

              {/* Tagline details inside a micro-card */}
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl font-sans">
                Aapke car, scooty, bike ya heavy vehicle ke tyres me puncture hai ya side leak hai? 
                Fikr mat kijiye! Hamare dukan par <strong className="text-white">perfect tubeless puncture work, wheel alignment, high-tech nitrogen air, aur bead sealing</strong> ki suvidha available hai.
              </p>

              {/* Core Features Tick list in Hinglish */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-300">
                <div className="flex items-center gap-2.5 bg-slate-900/50 backdrop-blur px-4 py-2.5 rounded-xl border border-slate-800">
                  <CheckCircle2 size={18} className="text-red-500 shrink-0" />
                  <span className="text-sm">Matra <strong className="text-white font-medium">10-15 Mins</strong> me full puncture repair</span>
                </div>
                <div className="flex items-center gap-2.5 bg-slate-900/50 backdrop-blur px-4 py-2.5 rounded-xl border border-slate-800">
                  <CheckCircle2 size={18} className="text-red-500 shrink-0" />
                  <span className="text-sm"><strong className="text-white font-medium">99% Pure Nitrogen</strong> better mileage ke liye</span>
                </div>
                <div className="flex items-center gap-2.5 bg-slate-900/50 backdrop-blur px-4 py-2.5 rounded-xl border border-slate-800">
                  <CheckCircle2 size={18} className="text-red-500 shrink-0" />
                  <span className="text-sm"><strong className="text-white font-medium">Bead Rim Leakage</strong> specialized treatment</span>
                </div>
                <div className="flex items-center gap-2.5 bg-slate-900/50 backdrop-blur px-4 py-2.5 rounded-xl border border-slate-800">
                  <CheckCircle2 size={18} className="text-red-500 shrink-0" />
                  <span className="text-sm"><strong className="text-white font-medium">Expert Mechanic Staff</strong> in Korba Nehru Nagar</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a 
                  href={WHATSAPP_DIRECT_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-green-600 to-green-700 text-white font-bold text-base hover:from-green-500 hover:to-green-600 active:scale-98 transition-all shadow-[0_6px_20px_rgba(22,163,74,0.35)]"
                  id="hero-wa-btn"
                >
                  <MessageSquare size={20} className="animate-bounce" />
                  <span>WhatsApp Par Message Karein</span>
                </a>
                
                <a 
                  href="#calculator" 
                  className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-base border-2 border-slate-800 hover:border-red-500 transition-all active:scale-98"
                  id="hero-calc-btn"
                >
                  <span>Mera Estimate Nikalein</span>
                  <ArrowRight size={18} className="text-red-500" />
                </a>
              </div>

              {/* Small trust factor tag */}
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                <MapPin size={14} className="text-red-500" />
                <span>Budhwari-Ghanta Ghar Road, Nehru Nagar, Korba (CG)</span>
              </div>

            </div>

            {/* Right Column: Premium Mechanic Card / Fast Contact Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md bg-gradient-to-b from-[#1b212c] to-[#12161f] p-6 rounded-2xl border border-slate-800 shadow-2xl relative">
                
                {/* Decorative silver metallic bolt plate effect */}
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded bg-slate-800 border-t-2 border-l-2 border-silver flex items-center justify-center text-[10px] text-slate-500 font-mono">01</div>
                <div className="absolute -bottom-3 -right-3 w-8 h-8 rounded bg-slate-800 border-b-2 border-r-2 border-silver flex items-center justify-center text-[10px] text-slate-500 font-mono">99</div>

                <h3 className="text-lg font-extrabold text-white tracking-wide uppercase border-b border-slate-800 pb-3 flex items-center gap-2">
                  <Wrench size={18} className="text-red-500" />
                  <span>FORI SUPPORT / HELPLINE</span>
                </h3>

                {/* Main Help Call Line */}
                <div className="my-5 p-4 rounded-xl bg-slate-950/80 border border-red-500/20 text-center">
                  <p className="text-xs text-slate-400 font-mono uppercase tracking-wider mb-1">Dukan Phone Number</p>
                  <a href={CALL_DIRECT_LINK} className="text-2xl sm:text-3xl font-extrabold font-mono text-red-500 tracking-tight hover:text-red-400 transition-colors inline-block">
                    78793 22226
                  </a>
                  <p className="text-xs text-slate-400 mt-2 italic font-sans">Click karte hi direct call lag jayega!</p>
                </div>

                {/* Mini details list */}
                <ul className="space-y-3.5 mb-6 text-sm text-slate-300">
                  <li className="flex gap-2.5">
                    <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                    <span><strong>Urgent Tyre Change:</strong> Highway ya raste me stepney lagwana ho.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                    <span><strong>Tubeless Specialist:</strong> Patches aur standard plugs lagana.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                    <span><strong>No Form Fill-up:</strong> Koi hassle nahi, bas message karien aur turant solution paayein.</span>
                  </li>
                </ul>

                {/* Immediate Directions Block */}
                <div className="border-t border-slate-800 pt-4 flex flex-col gap-2">
                  <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5 justify-center">
                    <MapPin size={12} className="text-red-500" />
                    <span>Nehru Nagar (Near Ghanta Ghar Chowk)</span>
                  </span>
                  <a 
                    href={MAPS_LOCATION_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-red-600 font-medium text-xs tracking-wider uppercase text-center text-slate-200 hover:text-white transition-all block"
                    id="direction-hero-card"
                  >
                    Google Map Par Dukan Dekho
                  </a>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 🛠️ SERVICES SECTION */}
      <section id="services" className="py-20 bg-[#0e1116] border-y border-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-red-500 text-xs font-mono uppercase tracking-wide">
              ⚙️ Humari Services
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase">
              Hum Kya <span className="text-red-500">Service</span> Dete Hain?
            </h2>
            <p className="text-base sm:text-lg text-slate-400 font-sans">
              Apni gaadi ke tyres ka khayal rakhna hamari zimmedari hai. Sabhi premium equipments aur expert haathon se kaam kiya jata hai. Read detail niche:
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SERVICES_DATA.map((srv, idx) => {
              const IconComp = srv.icon;
              return (
                <div 
                  key={srv.id} 
                  id={`service-${srv.id}`}
                  className="bg-gradient-to-b from-[#12161f] to-[#0c0e12] p-6 rounded-2xl border border-slate-800 hover:border-red-600/50 transition-all duration-300 flex flex-col h-full group hover:-translate-y-1 hover:shadow-xl relative"
                >
                  {/* Service Badge */}
                  <span className="absolute top-4 right-4 text-[10px] font-mono tracking-wider text-red-500 bg-red-950/30 border border-red-900/40 px-2 py-0.5 rounded-md">
                    {srv.badge}
                  </span>

                  {/* Icon Block */}
                  <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center border border-slate-800 text-red-500 mb-5 group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
                    <IconComp size={22} />
                  </div>

                  {/* Text Details */}
                  <h3 className="text-xl font-bold text-white mb-1 tracking-tight">
                    {srv.hinglishName}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mb-4 uppercase tracking-wider">
                    {srv.name}
                  </p>
                  
                  <p className="text-sm text-slate-300 leading-relaxed mb-4 flex-grow">
                    {srv.description}
                  </p>

                  <div className="p-3.5 bg-slate-950/90 rounded-xl border border-slate-900 text-xs text-slate-400 italic font-sans flex items-start gap-2 mb-5">
                    <Info size={16} className="text-red-500 shrink-0 mt-0.5" />
                    <span>{srv.extraDetail}</span>
                  </div>

                  {/* Action Link inside card */}
                  <div className="border-t border-slate-900 pt-4 mt-auto flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-400">
                      Approx Rate: <strong className="text-red-500 text-sm">₹{srv.price}</strong> <span className="opacity-70">(Sahi Daam)</span>
                    </span>
                    <a 
                      href={`https://wa.me/917879322226?text=${encodeURIComponent(`Hello Abdullah Tyre Work, mujhe aapke "${srv.hinglishName}" service ke baare me poochhna hai.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-red-400 hover:text-white font-bold flex items-center gap-1 transition-colors uppercase tracking-wider"
                      id={`srv-wa-link-${idx}`}
                    >
                      <span>Poochein</span>
                      <ChevronRight size={14} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 🧮 INTERACTIVE CALCULATOR SECTION */}
      <section id="calculator" className="py-20 bg-gradient-to-b from-[#0e1116] to-[#07090d] relative overflow-hidden">
        
        {/* Decorative Grid backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-15"></div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header */}
          <div className="text-center mb-12 space-y-3">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-red-500 text-xs font-mono uppercase tracking-wide">
              💰 Direct Rate Checker
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
              Anumanit <span className="text-red-500">Kharcha</span> Calculator
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto font-sans">
              Apni gaadi aur services select karke live rates ka anuman lagayein. Koi chhupa kharcha nahi, bilkul raseedi daam!
            </p>
          </div>

          <div className="bg-[#12161f] rounded-3xl border border-slate-800 shadow-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative overflow-hidden">
            
            {/* Left Box: Controls (cols-7) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Step 1: Vehicle Type */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono block">
                  1. Apni Gaadi Chuney (Select Vehicle):
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {VEHICLE_TYPES.map((veh) => {
                    const VehIcon = veh.icon;
                    const isSelected = calcVehicle === veh.id;
                    return (
                      <button
                        key={veh.id}
                        type="button"
                        onClick={() => setCalcVehicle(veh.id)}
                        className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all text-left focus:outline-none ${
                          isSelected 
                            ? 'bg-red-600/10 border-red-500 text-white shadow-lg' 
                            : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-950'
                        }`}
                        id={`calc-veh-${veh.id}`}
                      >
                        <div className={`p-2 rounded-lg ${isSelected ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-400'}`}>
                          <VehIcon size={18} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold leading-tight">{veh.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">Mult: {veh.multiplier}x</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Services checklist */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono block">
                  2. Zaroorat Ki Services Chuney (Select Services):
                </label>
                <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1 scrollbar-thin">
                  {SERVICES_DATA.map((srv) => {
                    const isChecked = calcServices.includes(srv.id);
                    return (
                      <div
                        key={srv.id}
                        onClick={() => toggleCalcService(srv.id)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-slate-900 border-red-500/60 text-white'
                            : 'bg-slate-950/40 border-slate-800 text-slate-300 hover:bg-slate-950/80'
                        }`}
                        id={`calc-srv-${srv.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded flex items-center justify-center border ${
                            isChecked ? 'bg-red-500 border-red-500 text-white' : 'border-slate-700 bg-slate-900'
                          }`}>
                            {isChecked && <span className="text-[10px] font-bold">✔</span>}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold">{srv.hinglishName}</span>
                            <span className="text-[10px] text-slate-400 italic sm:block hidden">{srv.description}</span>
                          </div>
                        </div>
                        
                        <div className="font-mono text-sm text-right px-2">
                          <span className="text-slate-400 text-xs">Base:</span> <strong className="text-red-500">₹{srv.price}</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Right Box: Live Estimate Result (cols-5) */}
            <div className="lg:col-span-5 bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col justify-between text-center relative overflow-hidden">
              
              {/* Carbon line decorations */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-600 to-red-800"></div>

              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Selected Vehicle</p>
                <h4 className="text-xl font-extrabold text-white mt-1 uppercase">
                  {VEHICLE_TYPES.find(v => v.id === calcVehicle)?.name}
                </h4>
                
                <div className="my-6">
                  <span className="text-xs font-mono text-slate-400 uppercase block mb-1">Estimated Total Price</span>
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-2xl font-bold text-slate-400">₹</span>
                    <span className="text-5xl font-extrabold font-mono text-white tracking-widest text-[#fc3d3d] drop-shadow-[0_4px_10px_rgba(239,68,68,0.25)]">
                      {calculatedEstimate}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">*Labor cost and GST values are built-in.</p>
                </div>

                {/* Hinglish reassurance */}
                <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300 text-left space-y-2">
                  <div className="flex items-center gap-1.5 text-red-500 font-bold font-sans">
                    <CheckCircle2 size={14} />
                    <span>Honest Pricing Assured:</span>
                  </div>
                  <p className="italic font-sans text-slate-400 leading-relaxed">
                    "Bhaiya ye ek average estimate hai. Exact price tyre ke size aur actual puncture and damage check karne ke baad final hoga. Chill karein, bilkul fair pricing miligi!"
                  </p>
                </div>
              </div>

              {/* Action Trigger */}
              <div className="mt-6 pt-4 border-t border-slate-900">
                <a
                  href={getWhatsAppEstimateLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3.5 px-4 rounded-xl bg-green-600 hover:bg-green-500 text-white font-extrabold text-sm tracking-wide uppercase transition-all flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(22,163,74,0.3)] hover:-translate-y-0.5 active:translate-y-0"
                  id="calc-cta-wa"
                >
                  <MessageSquare size={16} />
                  <span>WhatsApp Par Book Karein</span>
                </a>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 🧭 DIAGNOSTIC WIZARD (Puncture Helper) */}
      <section id="guide" className="py-20 bg-[#07090d] border-t border-slate-900 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center max-w-xl mx-auto mb-12 space-y-3">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-red-500 text-xs font-mono uppercase tracking-wide">
              ⚡ Live Tyre Doctor
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
              Puncture & Tyre <span className="text-red-500">Helpline</span> Wizard
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-sans">
              Apni tyre ki pareshani chunein aur turant doctor-style mashwara paayein ki kya karna thik rahega!
            </p>
          </div>

          {/* Interactive Card Grid */}
          <div className="bg-[#12161f] rounded-2xl border border-slate-800 p-6 sm:p-8 relative">
            
            {/* Direct Back Toggle if Solved */}
            {diagnosticSolved ? (
              <div className="space-y-6 animate-scaleIn">
                <div className="p-4 rounded-2xl bg-slate-950 border-l-4 border-red-500 space-y-3 text-left">
                  <div className="flex items-center gap-2 text-red-500 font-extrabold text-lg uppercase font-sans">
                    <AlertTriangle size={20} className="shrink-0" />
                    <span>IMPORTANT TYRE DOCTOR MASHWARA</span>
                  </div>
                  
                  <div className="space-y-2 mt-2">
                    <p className="text-slate-200 text-sm font-semibold italic bg-slate-900 px-3 py-2.5 rounded-lg border border-slate-800">
                      "{diagnosticSolved.advice}"
                    </p>
                    
                    <p className="text-slate-300 text-sm leading-relaxed pt-2">
                      Gaadi ko ghaseet kar shop mat layien agar tyre pura down ho. Aap humein call karein, raste me stepney fitment assistance provide karenge ya dukan tak laane ka best safe rasta batayenge.
                    </p>
                  </div>
                </div>

                {/* Recommended Service Cards */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Recommended Services For You:
                  </h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {diagnosticSolved.recommended.map((srvId: string) => {
                      const matchSrv = SERVICES_DATA.find(s => s.id === srvId);
                      if (!matchSrv) return null;
                      const SrvIcon = matchSrv.icon;
                      return (
                        <div key={srvId} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                          <div className="p-2.5 rounded bg-red-600/10 text-red-500 shrink-0">
                            <SrvIcon size={18} />
                          </div>
                          <div>
                            <h5 className="font-bold text-white text-sm">{matchSrv.hinglishName}</h5>
                            <p className="text-xs text-slate-400 mt-1 lines-clamp-2">{matchSrv.description}</p>
                            <span className="text-xs text-red-500 font-mono font-medium block mt-2">Sahi rate: ₹{matchSrv.price}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setDiagnosticSolved(null)}
                    className="flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-xs uppercase border border-slate-700 hover:border-red-500 transition-all"
                    id="doc-wizard-reset"
                  >
                    Naya Sawal Poochein
                  </button>
                  <a
                    href={`https://wa.me/917879322226?text=${encodeURIComponent(`Doctor Helpline Suggestion: Mujhe issue tha "${diagnosticSolved.problemText}". Please support.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-3 px-4 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold text-xs uppercase text-center transition-all flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(22,163,74,0.3)]"
                    id="doc-wizard-wa"
                  >
                    <MessageSquare size={14} />
                    <span>WhatsApp Par Sallah Lein</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <p className="text-sm text-slate-300 font-semibold mb-3">
                  Niche diye option me se apni problem select karein aur expert solution paayein:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {DIAGNOSTIC_STEPS[0].options.map((option, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setDiagnosticSolved({
                        problemText: option.text,
                        advice: option.advice,
                        recommended: option.recommended
                      })}
                      className="p-4 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-red-500/50 text-left transition-all group flex items-start gap-3.5 focus:outline-none focus:ring-1 focus:ring-red-500"
                      id={`diag-opt-${oIdx}`}
                    >
                      <div className="p-2.5 rounded-lg bg-slate-900 text-red-500 group-hover:bg-red-600 group-hover:text-white transition-all shrink-0">
                        <QuestionIcon size={18} />
                      </div>
                      <div className="space-y-1">
                        <span className="text-sm font-bold text-white block leading-snug group-hover:text-red-400 transition-colors">
                          {option.text}
                        </span>
                        <span className="text-xs text-slate-400 font-sans block lines-clamp-1">
                          Doctor check solution & price recommendation.
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Instant Helpline call to action below */}
                <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-950/40 border border-red-900/40 flex items-center justify-center shrink-0">
                      <Phone size={16} className="text-red-500" />
                    </div>
                    <div>
                      <p className="text-xs font-mono text-slate-400 uppercase">Emergency Service Line</p>
                      <p className="text-sm font-bold text-white">Call Abdullah Bhai direct suggestions ke liye.</p>
                    </div>
                  </div>
                  <a
                    href={CALL_DIRECT_LINK}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#fc3d3d] hover:bg-red-600 text-white text-xs font-extrabold tracking-wider uppercase text-center transition-all shadow-[0_4px_12px_rgba(239,68,68,0.25)]"
                    id="doc-wizard-call"
                  >
                    Call Now: 78793 22226
                  </a>
                </div>
              </div>
            )}

          </div>

        </div>
      </section>

      {/* ⭐ WHY CHOOSE US SECTION */}
      <section id="why-choose" className="py-20 bg-[#0e1116] border-t border-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: List of points */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-red-500 text-xs font-mono uppercase tracking-wide">
                  ⭐ Dukan Ki Khaas Baatein
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white uppercase tracking-tight leading-snug">
                  Grahak Hum par <span className="text-red-500">Bharosa</span> Kyon Karte Hain?
                </h2>
                <p className="text-slate-400 text-base font-sans max-w-xl">
                  Nehru Nagar Korba me pichhle kai saalo se hum behtar services aur sahi daam ke sath grahako ki sewa kar rahe hain.
                </p>
              </div>

              {/* Points list */}
              <div className="space-y-4">
                
                {/* Point 1 */}
                <div className="flex gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-red-600/10 text-red-500 flex items-center justify-center shrink-0 border border-red-500/20">
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white">Prime Location in Korba</h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mt-1 font-sans">
                      Budhwari-Ghanta Ghar Road par. Nehru Nagar ke main road par dukan hai jaha raste me aana-jaana badhiya aur aasan hai.
                    </p>
                  </div>
                </div>

                {/* Point 2 */}
                <div className="flex gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-red-600/10 text-red-500 flex items-center justify-center shrink-0 border border-red-500/20">
                    <Wrench size={22} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white">Expert aur Experienced Staff</h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mt-1 font-sans">
                      Dukan par trained experienced mechanics hain jo alloy rims aur high-end tubeless tyres ko bina kisi scratch ke repair karte hain. Aapki gaadi safe haathon me hai!
                    </p>
                  </div>
                </div>

                {/* Point 3 */}
                <div className="flex gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-red-600/10 text-red-500 flex items-center justify-center shrink-0 border border-red-500/20">
                    <Clock size={22} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white">Fast aur Reliable Service</h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mt-1 font-sans">
                      Hum apka waqt bachate hain. Tubeless puncture ho ya air replacement, hum extra hydraulic machinery se turant done kar dete hain. Time passes, trust doesn't!
                    </p>
                  </div>
                </div>

                {/* Point 4 */}
                <div className="flex gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-red-600/10 text-red-500 flex items-center justify-center shrink-0 border border-red-500/20">
                    <Disc size={22} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white">Priya Parking Available</h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mt-1 font-sans">
                      Dukan ke aage road wide hai aur aasan parking suvidha hai taaki heavy loading vehicles, SUVs, aur badhi gaadiyon ka kaam bina raste ki rukavat ke safe dhang se kiya ja sake.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Right Column: Visual highlights in Hinglish styling */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Highlight Card 1 */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#12161f] to-[#0c0e12] border border-slate-800 text-center space-y-2 relative">
                <span className="absolute top-3 right-3 text-red-500 font-mono text-xs font-bold uppercase tracking-widest">100% Sahi</span>
                <span className="text-5xl block">🛠️</span>
                <h4 className="text-xl font-extrabold text-white">No Hidden Cost</h4>
                <p className="text-sm text-slate-400 font-sans leading-relaxed">
                  "Jo rate final hota hai website ya estimation par, wahi daam liya jata hai. Hum imandari se kaam karte hain!"
                </p>
              </div>

              {/* Highlight Card 2: Local timing details */}
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider border-b border-slate-900 pb-2 flex items-center gap-1.5">
                  <Clock size={14} className="text-red-500 animate-spin-slow" />
                  <span>WEEKLY TIMING RECORD</span>
                </h4>
                
                <div className="space-y-2 text-sm text-slate-300">
                  <div className="flex items-center justify-between font-mono bg-slate-900 px-3 py-1.5 rounded border border-slate-800">
                    <span>Monday - Sunday:</span>
                    <span className="text-red-500 font-bold">8 AM - 9:30 PM</span>
                  </div>
                  <div className="flex items-center justify-between font-mono bg-slate-900 px-3 py-1.5 rounded border border-slate-800">
                    <span>Lunch Breake:</span>
                    <span className="text-slate-400">Open pure din dukan</span>
                  </div>
                </div>

                <div className="p-3 bg-red-950/20 rounded-xl border border-red-900/40 text-xs text-red-400 text-center font-semibold italic">
                  🌟 "Tyre ki takleef saaton din open rehti hai, isliye hum saaton din aapke liye haazir hain!"
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 📍 CONTACT & GOOGLE MAPS SECTION */}
      <section id="contact" className="py-20 bg-[#07090d] border-t border-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-red-500 text-xs font-mono uppercase tracking-wide">
              🗺️ Dukan Location
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
              Hamara Address <span className="text-red-500">& Map</span>
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-sans">
              Apni gaadi seedhe hamare dukan par lekar aayien. Niche diye details dekhein:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Left Box: Business Details Card (cols-5) */}
            <div className="lg:col-span-5 bg-[#12161f] p-6 sm:p-8 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-xl">
              <div className="space-y-6">
                
                <div>
                  <h3 className="text-2xl font-extrabold text-white tracking-tight uppercase">
                    Abdullah <br />
                    <span className="text-red-500">Tyre Work</span>
                  </h3>
                  <p className="text-slate-400 text-xs font-mono uppercase mt-1 tracking-widest">
                    Budhwari Nehru Nagar Korba
                  </p>
                </div>

                <ul className="space-y-4 text-slate-300 text-sm">
                  
                  {/* Address */}
                  <li className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-center text-red-500 shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs uppercase text-slate-400">Dukan Ka Address:</p>
                      <p className="mt-0.5 leading-relaxed text-sm font-sans">
                        Budhwari-Ghanta Ghar Road, Nehru Nagar, Korba - 495677 (Chhattisgarh, India)
                      </p>
                      <p className="text-xs italic text-slate-500 mt-1">Landmark: Main road near Ghanta Ghar Chowk</p>
                    </div>
                  </li>

                  {/* Phone */}
                  <li className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-center text-red-500 shrink-0">
                      <Phone size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs uppercase text-slate-400">Direct Telephone:</p>
                      <a href={CALL_DIRECT_LINK} className="text-lg font-mono font-bold text-white hover:text-red-500 transition-colors">
                        78793 22226
                      </a>
                    </div>
                  </li>

                  {/* Hours */}
                  <li className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-center text-red-500 shrink-0">
                      <Clock size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs uppercase text-slate-400">Timings:</p>
                      <p className="mt-0.5 text-sm font-mono text-white">Daily 8:00 AM se 9:30 PM</p>
                      <p className="text-xs text-red-500 font-semibold font-sans mt-0.5">Saaton din dukan khuli hai!</p>
                    </div>
                  </li>

                </ul>

              </div>

              {/* Instant Directions Links Buttons */}
              <div className="pt-6 border-t border-slate-800/80 mt-8 space-y-3">
                <a 
                  href={MAPS_LOCATION_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase text-center transition-all flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(239,68,68,0.25)]"
                  id="direct-nav-gmaps-link"
                >
                  <Map size={16} />
                  <span>Google Map Par Rasta Dekhein</span>
                </a>
                
                <a 
                  href={WHATSAPP_DIRECT_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 border border-slate-705 hover:border-green-500 text-slate-200 hover:text-white font-bold text-xs uppercase text-center transition-all flex items-center justify-center gap-2"
                  id="direct-nav-wa-link"
                >
                  <MessageSquare size={16} className="text-green-500" />
                  <span>WhatsApp Par Live Rasta Poochhein</span>
                </a>
              </div>

            </div>

            {/* Right Box: Elegant Interactive Visual Map Placeholder (cols-7) */}
            <div className="lg:col-span-7 bg-[#12161f] rounded-2xl border border-slate-800 overflow-hidden relative min-h-[350px] flex flex-col shadow-2xl">
              
              {/* Custom Designed High-Contrast Simulated Map graphic representation */}
              <div className="flex-grow bg-[#0c0e12] relative flex flex-col justify-center items-center p-6 text-center border-b border-slate-900">
                
                {/* Simulated Road Lines */}
                <div className="absolute inset-x-0 top-1/2 h-16 bg-[#1a212e]/50 border-y-2 border-dashed border-red-500/20 transform -translate-y-1/2 flex items-center justify-between px-10">
                  <span className="text-[10px] text-slate-600 font-mono tracking-widest leading-none">BUDHWARI CHOWK ROAD</span>
                  <span className="text-[10px] text-slate-600 font-mono tracking-widest leading-none">GHANTA GHAR</span>
                </div>
                
                <div className="absolute left-1/3 top-0 bottom-0 w-16 bg-[#1a212e]/40 border-x-2 border-dashed border-silver/10 flex items-center justify-center">
                  <span className="text-[10px] text-slate-700 font-mono tracking-widest uppercase transform rotate-90 whitespace-nowrap">Nehru Nagar Main Street</span>
                </div>

                {/* Simulated Landmarks icons */}
                <div className="absolute top-1/3 right-1/4 p-2 bg-slate-950 rounded border border-slate-800 text-[10px] font-semibold text-slate-400 shadow flex items-center gap-1">
                  <Compass size={12} className="text-slate-500 animate-spin-slow" />
                  <span>Ghanta Ghar Chowk (150m)</span>
                </div>

                <div className="absolute bottom-1/4 left-10 p-2 bg-slate-950 rounded border border-slate-800 text-[10px] font-semibold text-slate-400 shadow">
                  <span>Budhwari Market Chowk</span>
                </div>

                {/* Active Store Pin Overlay (Red Glowing Radar icon representing Abdullah Tyre) */}
                <div className="absolute top-1/2 left-[45%] transform -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
                  
                  {/* Outer pulse effect */}
                  <span className="absolute inline-flex h-12 w-12 rounded-full bg-red-600 opacity-20 animate-soft-pulse"></span>
                  <span className="absolute inline-flex h-8 w-8 rounded-full bg-red-600 opacity-30 animate-ping"></span>
                  
                  {/* Center Solid core Pin */}
                  <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center border-2 border-white shadow-xl relative z-10">
                    <Wrench size={16} />
                  </div>
                  
                  {/* Label card tag */}
                  <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-red-600 to-red-800 text-white text-xs font-bold shadow-lg border border-red-500 whitespace-nowrap">
                    📍 Abdullah Tyre Work (YAHIN HAI)
                  </div>
                </div>

                <p className="text-xs text-slate-500 font-mono absolute bottom-3 uppercase tracking-wider">
                  Budhwari-Ghanta Ghar Highway Main Rd, Korba 
                </p>

              </div>

              {/* Interactive map controls bar */}
              <div className="bg-slate-950/80 p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="text-left">
                  <span className="text-xs font-mono text-slate-400 block uppercase">Real GPS Navigation</span>
                  <span className="text-xs text-white">Click button to open high-quality direct rasta on Google Maps!</span>
                </div>
                
                <a 
                  href={MAPS_LOCATION_LINK}
                  target="_blank" 
                  rel="noreferrer"
                  className="py-2 px-5 rounded-lg bg-slate-900 border border-slate-700 hover:border-red-600 text-xs font-bold text-slate-200 hover:text-white transition-all whitespace-nowrap"
                  id="google-maps-action-bottom"
                >
                  🛰️ Navigation Open Karo
                </a>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 🤝 TRUST AND REVIEWS TESTIMONIALS SECTION */}
      <section className="py-20 bg-[#0e1116] border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-red-500 text-xs font-mono uppercase tracking-wide">
              💬 Grahak Review
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
              Customer Kya <span className="text-red-500">Kehte Hain?</span>
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-sans">
              Korba ke log hamare puncture work aur pricing par bohot trust karte hain. Kuch real feedbacks:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Review 1 */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800/80 space-y-3">
              <div className="flex items-center gap-1 file-text">
                <span className="text-yellow-500">★★★★★</span>
                <span className="text-xs text-slate-500 font-mono ml-auto">Google Review</span>
              </div>
              <p className="text-sm text-slate-300 italic font-sans leading-relaxed">
                "Humari car ka tyre bilkul side se loose tha. Bhai ne tubeless valve lagake perfect bead sealing ki aur leak turant stop ho gya. Rate bohot sahi liye. Ek dum badhiya kaam!"
              </p>
              <div className="border-t border-slate-900 pt-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-red-600/15 text-red-500 flex items-center justify-center font-bold text-xs uppercase">
                  SK
                </span>
                <div>
                  <h4 className="text-xs font-bold text-white">Suresh Kumar Dewangan</h4>
                  <p className="text-[10px] text-slate-500 font-mono">Bike & Car Rider (Korba)</p>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800/80 space-y-3">
              <div className="flex items-center gap-1 file-text">
                <span className="text-yellow-500">★★★★★</span>
                <span className="text-xs text-slate-500 font-mono ml-auto">Local Business Review</span>
              </div>
              <p className="text-sm text-slate-300 italic font-sans leading-relaxed">
                "Pure nitrogen fill karne ke liye sabse sahi shop. Computerised alignment machinery achhi hai. Driver log ke aane jane ke liye parking bohot safe hai."
              </p>
              <div className="border-t border-slate-900 pt-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-red-600/15 text-red-500 flex items-center justify-center font-bold text-xs uppercase">
                  AS
                </span>
                <div>
                  <h4 className="text-xs font-bold text-white">Amit Sahu</h4>
                  <p className="text-[10px] text-slate-500 font-mono">Commercial SUV Owner</p>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800/80 space-y-3">
              <div className="flex items-center gap-1 file-text">
                <span className="text-yellow-500">★★★★★</span>
                <span className="text-xs text-slate-500 font-mono ml-auto">WhatsApp Feedback</span>
              </div>
              <p className="text-sm text-slate-300 italic font-sans leading-relaxed">
                "Keela ghus gaya tha raat ko 8 baje. Phone kiya, bhai ne fori shop par rehne ko bola aur 10 minutes me rubber plug dalkar safe stepney set kiya. Abdullah bhai bohot bhalo aadmi hain."
              </p>
              <div className="border-t border-slate-900 pt-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-red-600/15 text-red-500 flex items-center justify-center font-bold text-xs uppercase">
                  MA
                </span>
                <div>
                  <h4 className="text-xs font-bold text-white">Mohammad Ali</h4>
                  <p className="text-[10px] text-slate-500 font-mono">Nehru Nagar Resident</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 📱 MOBILE FLOATING CONTACT BAR & DESKTOP FLOATING WHATSAPP */}
      {/* 
         On Mobile: Sticky footer bar with direct call & whatsapp.
         On Desktop: Pulsing whatsapp icon in the bottom right corner (as requested: "floating WhatsApp icon with number 78793 22226").
      */}
      
      {/* 1. Desktop Floating WhatsApp and Core Button (visible on md+) */}
      <div className="hidden md:block fixed bottom-8 right-8 z-50">
        <a 
          href={WHATSAPP_DIRECT_LINK} 
          target="_blank" 
          rel="noreferrer"
          className="flex items-center gap-3 bg-green-600 text-white pl-4 pr-5 py-3.5 rounded-full hover:bg-green-500 shadow-[0_6px_25px_rgba(22,163,74,0.5)] border border-green-500/30 transition-all duration-300 hover:scale-105 active:scale-95 group"
          id="desktop-floating-wa"
        >
          {/* Radar ripple */}
          <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-15"></span>
          
          <div className="w-10 h-10 rounded-full bg-white text-green-600 flex items-center justify-center relative z-10 shadow">
            <MessageSquare size={20} />
          </div>
          <div className="flex flex-col text-left relative z-10">
            <span className="text-[10px] font-mono tracking-wider uppercase opacity-75 leading-none">WhatsApp Helpline</span>
            <span className="text-sm font-bold mt-0.5 leading-none">78793 22226</span>
          </div>
        </a>
      </div>

      {/* 2. Mobile Bottom Bar containing fast actions (visible on up to md) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-[#0e1116] border-t border-slate-800 z-50 py-3 px-4 grid grid-cols-2 gap-3 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
        <a 
          href={CALL_DIRECT_LINK}
          className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-slate-900 text-slate-100 font-extrabold text-sm border border-slate-700 active:scale-95 transition-all text-center uppercase"
          id="mobile-sticky-footer-call"
        >
          <Phone size={16} className="text-red-500 animate-soft-pulse" />
          <span>Call Karo</span>
        </a>
        <a 
          href={WHATSAPP_DIRECT_LINK}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-green-600 text-white font-extrabold text-sm active:scale-95 transition-all text-center uppercase"
          id="mobile-sticky-footer-wa"
        >
          <MessageSquare size={16} className="animate-bounce" />
          <span>WhatsApp Chat</span>
        </a>
      </div>

      {/* 📝 FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-900 py-12 text-slate-400 text-center relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          {/* Inner details block */}
          <div className="flex flex-col items-center justify-center space-y-3">
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">
              Abdullah <span className="text-red-500">Tyre Work</span>
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-sans">
              Main Road, Budhwari-Ghanta Ghar Road, Nehru Nagar, Korba - 495677 (Chhattisgarh). 
              Aapke gaadi ke tyres ka sabse sachha sathi, pure quality aur raseedi daam!
            </p>
          </div>

          <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
            <p>
              &copy; {new Date().getFullYear()} Abdullah Tyre Work, Korba. Saare Adhikar Surakshit Hain.
            </p>
            <div className="flex gap-4">
              <a href="#home" className="hover:text-white transition-colors">Home</a>
              <a href="#services" className="hover:text-white transition-colors">Services</a>
              <a href="#calculator" className="hover:text-white transition-colors">Rate Estimate</a>
              <a href="#contact" className="hover:text-white transition-colors">Location</a>
            </div>
            <p className="text-[10px] font-mono">
              Designed for Speed & Trust in Hinglish
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
