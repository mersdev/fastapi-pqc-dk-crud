import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Shield, Zap, Lock, CheckCircle, AlertTriangle, Cpu } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';

interface CarouselSlide {
  id: string;
  title: string;
  subtitle: string;
  content: string[];
  icon: React.ReactNode;
  color: string;
  bgGradient: string;
}

const pqcSlides: CarouselSlide[] = [
  {
    id: 'threat',
    title: 'The Quantum Threat',
    subtitle: 'Why Current Encryption is at Risk',
    content: [
      'Quantum computers will break RSA and ECC encryption using Shor\'s algorithm',
      'Current cryptographic methods rely on mathematical problems quantum computers can solve easily',
      'Sensitive data encrypted today could be decrypted when quantum computers arrive',
      'Organizations need quantum-resistant solutions to protect long-term data security'
    ],
    icon: <AlertTriangle className="w-8 h-8" />,
    color: 'text-red-600',
    bgGradient: 'from-red-50 to-orange-50'
  },
  {
    id: 'solution',
    title: 'Post-Quantum Cryptography',
    subtitle: 'The Future-Proof Solution',
    content: [
      'PQC uses mathematical problems believed to be resistant to quantum attacks',
      'NIST has standardized quantum-resistant algorithms for widespread adoption',
      'Includes lattice-based, hash-based, code-based, and multivariate cryptography',
      'Can be implemented on current computer systems for immediate protection'
    ],
    icon: <Shield className="w-8 h-8" />,
    color: 'text-blue-600',
    bgGradient: 'from-blue-50 to-indigo-50'
  },
  {
    id: 'algorithms',
    title: 'Our PQC Implementation',
    subtitle: 'NIST-Standardized Algorithms',
    content: [
      'ML-KEM-768 (CRYSTALS-Kyber) for quantum-resistant key encapsulation',
      'ML-DSA-65 (CRYSTALS-Dilithium) for post-quantum digital signatures',
      'AES-256-GCM for symmetric encryption with authenticated encryption',
      'PBKDF2-HMAC-SHA256 for secure key derivation from shared secrets'
    ],
    icon: <Cpu className="w-8 h-8" />,
    color: 'text-purple-600',
    bgGradient: 'from-purple-50 to-pink-50'
  },
  {
    id: 'process',
    title: 'Encryption Process',
    subtitle: 'How Your Keys Are Protected',
    content: [
      'Generate cryptographically secure random salt for each encryption',
      'Use ML-KEM-768 to establish quantum-resistant shared secret',
      'Derive symmetric key using PBKDF2 with 100,000 iterations',
      'Encrypt data with AES-256-GCM and sign with ML-DSA-65'
    ],
    icon: <Lock className="w-8 h-8" />,
    color: 'text-green-600',
    bgGradient: 'from-green-50 to-emerald-50'
  },
  {
    id: 'benefits',
    title: 'Key Benefits',
    subtitle: 'Why Choose Our Solution',
    content: [
      'Future-proof security against quantum computer attacks',
      'NIST-standardized algorithms ensure compliance and trust',
      'Seamless integration with existing systems and workflows',
      'Complete CRUD operations with real-time encryption and verification'
    ],
    icon: <CheckCircle className="w-8 h-8" />,
    color: 'text-emerald-600',
    bgGradient: 'from-emerald-50 to-teal-50'
  },
  {
    id: 'features',
    title: 'Product Features',
    subtitle: 'Comprehensive Key Management',
    content: [
      'Secure digital key creation with automatic PQC encryption',
      'Real-time decryption and signature verification',
      'Update keys with re-encryption and new digital signatures',
      'Safe deletion with enhanced confirmation dialogs'
    ],
    icon: <Zap className="w-8 h-8" />,
    color: 'text-orange-600',
    bgGradient: 'from-orange-50 to-yellow-50'
  }
];

export function PQCCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (isAutoPlaying) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % pqcSlides.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [isAutoPlaying]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % pqcSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + pqcSlides.length) % pqcSlides.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const currentSlideData = pqcSlides[currentSlide];

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur overflow-hidden">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Understanding Post-Quantum Cryptography
          </CardTitle>
          <CardDescription className="text-gray-600">
            Learn why PQC is essential for future cybersecurity
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Auto-play toggle */}
          <div className="flex justify-center">
            <Button
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              variant={isAutoPlaying ? "default" : "outline"}
              size="sm"
            >
              {isAutoPlaying ? 'Pause' : 'Play'} Auto-advance
            </Button>
          </div>

          {/* Main slide content */}
          <div className={`relative min-h-[400px] rounded-lg bg-gradient-to-br ${currentSlideData.bgGradient} p-8 transition-all duration-500`}>
            <div className="text-center space-y-6">
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-lg ${currentSlideData.color}`}>
                {currentSlideData.icon}
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {currentSlideData.title}
                </h3>
                <p className="text-lg text-gray-600 mb-6">
                  {currentSlideData.subtitle}
                </p>
              </div>

              <div className="max-w-2xl mx-auto">
                <ul className="space-y-3 text-left">
                  {currentSlideData.content.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Navigation controls */}
          <div className="flex items-center justify-between">
            <Button onClick={prevSlide} variant="outline" size="sm">
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>

            {/* Slide indicators */}
            <div className="flex space-x-2">
              {pqcSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentSlide ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <Button onClick={nextSlide} variant="outline" size="sm">
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          {/* Slide counter */}
          <div className="text-center text-sm text-gray-500">
            {currentSlide + 1} of {pqcSlides.length}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
