import { useState, useEffect } from 'react';
import {
  Shield, Key, Lock, CheckCircle, BookOpen, Hash, ChevronDown, ChevronRight,
  Copy, ExternalLink, Play, Pause, Info, FileText, Zap, Database
} from 'lucide-react';
import { Button } from './ui/button';

interface AnimationStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  details: string[];
}

const encryptionSteps: AnimationStep[] = [
  {
    id: 'input',
    title: 'Original Key Data',
    description: 'Your sensitive key data starts as plain text',
    icon: <FileText className="w-6 h-6" />,
    color: 'bg-gray-100 text-gray-700',
    details: [
      'API keys, passwords, certificates',
      'Sensitive configuration data',
      'Authentication tokens'
    ]
  },
  {
    id: 'salt',
    title: 'Salt Generation',
    description: 'A unique random salt is generated for each key',
    icon: <Zap className="w-6 h-6" />,
    color: 'bg-yellow-100 text-yellow-700',
    details: [
      'Cryptographically secure random bytes',
      'Prevents rainbow table attacks',
      'Unique for every encryption operation'
    ]
  },
  {
    id: 'aes',
    title: 'AES-256-GCM Encryption',
    description: 'Data is encrypted using quantum-resistant AES-256-GCM',
    icon: <Lock className="w-6 h-6" />,
    color: 'bg-blue-100 text-blue-700',
    details: [
      'Advanced Encryption Standard with 256-bit keys',
      'Galois/Counter Mode for authenticated encryption',
      'Provides both confidentiality and integrity'
    ]
  },
  {
    id: 'kyber',
    title: 'ML-KEM-768 Key Encapsulation',
    description: 'Encryption key is protected using post-quantum cryptography',
    icon: <Shield className="w-6 h-6" />,
    color: 'bg-purple-100 text-purple-700',
    details: [
      'CRYSTALS-Kyber quantum-resistant algorithm',
      'NIST-standardized post-quantum cryptography',
      'Protects against quantum computer attacks'
    ]
  },
  {
    id: 'signature',
    title: 'ML-DSA-65 Digital Signature',
    description: 'Data integrity verified with quantum-resistant signatures',
    icon: <CheckCircle className="w-6 h-6" />,
    color: 'bg-green-100 text-green-700',
    details: [
      'CRYSTALS-Dilithium signature algorithm',
      'Ensures data authenticity and non-repudiation',
      'Quantum-resistant digital signatures'
    ]
  },
  {
    id: 'storage',
    title: 'Secure Database Storage',
    description: 'Encrypted data is safely stored in PostgreSQL',
    icon: <Database className="w-6 h-6" />,
    color: 'bg-indigo-100 text-indigo-700',
    details: [
      'Multiple layers of encryption protection',
      'Metadata stored separately from key data',
      'Audit trail and access logging'
    ]
  }
];

interface NotionBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'callout' | 'toggle' | 'code' | 'divider' | 'algorithm-card';
  content: string;
  level?: number;
  icon?: React.ReactNode;
  color?: string;
  expanded?: boolean;
  children?: NotionBlock[];
  algorithm?: {
    name: string;
    description: string;
    features: string[];
    usage: string;
    icon: React.ReactNode;
  };
}

export function EncryptionGuide() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [expandedBlocks, setExpandedBlocks] = useState<Set<string>>(new Set(['overview', 'algorithms']));

  useEffect(() => {
    if (autoPlay && !isAnimating) {
      const timer = setTimeout(() => {
        setCurrentStep((prev) => (prev + 1) % encryptionSteps.length);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentStep, autoPlay, isAnimating]);

  const handleStepClick = (index: number) => {
    if (!isAnimating) {
      setIsAnimating(true);
      setCurrentStep(index);
      setTimeout(() => setIsAnimating(false), 500);
    }
  };

  const nextStep = () => {
    if (!isAnimating) {
      handleStepClick((currentStep + 1) % encryptionSteps.length);
    }
  };

  const toggleBlock = (blockId: string) => {
    setExpandedBlocks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(blockId)) {
        newSet.delete(blockId);
      } else {
        newSet.add(blockId);
      }
      return newSet;
    });
  };

  const currentStepData = encryptionSteps[currentStep];

  // Notion-like block renderer
  const renderBlock = (block: NotionBlock, depth = 0) => {
    const isExpanded = expandedBlocks.has(block.id);
    const paddingLeft = depth * 24;

    switch (block.type) {
      case 'heading':
        const level = block.level || 1;
        const headingClass = `
          font-bold text-gray-900 mb-2 group-hover:bg-gray-50 px-2 py-1 rounded cursor-pointer transition-colors
          ${level === 1 ? 'text-3xl' : level === 2 ? 'text-2xl' : 'text-xl'}
        `;

        return (
          <div key={block.id} style={{ paddingLeft }} className="group">
            {level === 1 && (
              <h1 className={headingClass}>
                {block.icon && <span className="mr-2">{block.icon}</span>}
                {block.content}
              </h1>
            )}
            {level === 2 && (
              <h2 className={headingClass}>
                {block.icon && <span className="mr-2">{block.icon}</span>}
                {block.content}
              </h2>
            )}
            {level === 3 && (
              <h3 className={headingClass}>
                {block.icon && <span className="mr-2">{block.icon}</span>}
                {block.content}
              </h3>
            )}
          </div>
        );

      case 'paragraph':
        return (
          <div key={block.id} style={{ paddingLeft }} className="group">
            <p className="text-gray-700 leading-relaxed mb-3 group-hover:bg-gray-50 px-2 py-1 rounded transition-colors">
              {block.content}
            </p>
          </div>
        );

      case 'callout':
        return (
          <div key={block.id} style={{ paddingLeft }} className="group">
            <div className={`
              border-l-4 pl-4 py-3 mb-4 rounded-r-lg group-hover:bg-gray-50 transition-colors
              ${block.color === 'blue' ? 'border-blue-500 bg-blue-50' :
                block.color === 'green' ? 'border-green-500 bg-green-50' :
                block.color === 'yellow' ? 'border-yellow-500 bg-yellow-50' :
                'border-gray-500 bg-gray-50'}
            `}>
              <div className="flex items-start space-x-2">
                {block.icon && <span className="mt-0.5">{block.icon}</span>}
                <p className="text-gray-800 text-sm">{block.content}</p>
              </div>
            </div>
          </div>
        );

      case 'toggle':
        return (
          <div key={block.id} style={{ paddingLeft }} className="mb-2">
            <div
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded transition-colors"
              onClick={() => toggleBlock(block.id)}
            >
              {isExpanded ?
                <ChevronDown className="w-4 h-4 text-gray-500" /> :
                <ChevronRight className="w-4 h-4 text-gray-500" />
              }
              <span className="font-medium text-gray-900">{block.content}</span>
            </div>
            {isExpanded && block.children && (
              <div className="mt-2">
                {block.children.map(child => renderBlock(child, depth + 1))}
              </div>
            )}
          </div>
        );

      case 'algorithm-card':
        return (
          <div key={block.id} style={{ paddingLeft }} className="mb-6">
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow bg-white">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  {block.algorithm?.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">{block.algorithm?.name}</h3>
                  <p className="text-gray-600 text-sm mb-3">{block.algorithm?.description}</p>
                  <div className="space-y-1 mb-3">
                    {block.algorithm?.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                        <span className="text-sm text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-800">
                      <strong>Usage:</strong> {block.algorithm?.usage}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'divider':
        return (
          <div key={block.id} style={{ paddingLeft }} className="my-6">
            <hr className="border-gray-200" />
          </div>
        );

      default:
        return null;
    }
  };

  // Define the Notion-like content structure
  const notionBlocks: NotionBlock[] = [
    {
      id: 'title',
      type: 'heading',
      level: 1,
      content: 'Post-Quantum Cryptography Documentation',
      icon: <Shield className="w-8 h-8" />
    },
    {
      id: 'subtitle',
      type: 'paragraph',
      content: 'A comprehensive guide to the cryptographic algorithms protecting your digital keys against quantum computer attacks.'
    },
    {
      id: 'overview-callout',
      type: 'callout',
      content: 'This system uses four complementary algorithms to create multiple layers of quantum-resistant security.',
      color: 'blue',
      icon: <Info className="w-4 h-4 text-blue-600" />
    },
    {
      id: 'divider1',
      type: 'divider',
      content: ''
    },
    {
      id: 'algorithms-toggle',
      type: 'toggle',
      content: '🔐 Cryptographic Algorithms',
      children: [
        {
          id: 'ml-kem',
          type: 'algorithm-card',
          content: '',
          algorithm: {
            name: 'ML-KEM-768 (CRYSTALS-Kyber)',
            description: 'Quantum-resistant key encapsulation mechanism for establishing shared secrets.',
            features: [
              'Based on lattice-based cryptography (Learning With Errors)',
              'NIST-standardized post-quantum algorithm',
              '768-bit security level (equivalent to AES-192)',
              'Efficient key generation and encapsulation'
            ],
            usage: 'Used to securely establish shared secrets that are then used to derive symmetric encryption keys via PBKDF2.',
            icon: <Key className="w-6 h-6 text-gray-700" />
          }
        },
        {
          id: 'ml-dsa',
          type: 'algorithm-card',
          content: '',
          algorithm: {
            name: 'ML-DSA-65 (CRYSTALS-Dilithium)',
            description: 'Quantum-resistant digital signature algorithm for data integrity and authenticity.',
            features: [
              'Based on lattice-based cryptography (Module-LWE)',
              'NIST-standardized post-quantum signature scheme',
              'Security level 5 (highest NIST category)',
              'Fast signature generation and verification'
            ],
            usage: 'Signs encrypted data to ensure integrity and authenticity, preventing tampering and providing non-repudiation.',
            icon: <CheckCircle className="w-6 h-6 text-gray-700" />
          }
        },
        {
          id: 'aes',
          type: 'algorithm-card',
          content: '',
          algorithm: {
            name: 'AES-256-GCM',
            description: 'Symmetric encryption algorithm for fast and secure data encryption with authentication.',
            features: [
              '256-bit key length for maximum security',
              'Galois/Counter Mode for authenticated encryption',
              'Provides both confidentiality and integrity',
              'Quantum-resistant with sufficient key length'
            ],
            usage: 'Encrypts the actual key data using keys derived from ML-KEM-768 shared secrets, providing fast symmetric encryption.',
            icon: <Lock className="w-6 h-6 text-gray-700" />
          }
        },
        {
          id: 'pbkdf2',
          type: 'algorithm-card',
          content: '',
          algorithm: {
            name: 'PBKDF2-HMAC-SHA256',
            description: 'Key derivation function to convert shared secrets into strong symmetric encryption keys.',
            features: [
              '100,000 iterations for brute-force resistance',
              'HMAC-SHA256 for cryptographic strength',
              'Salt-based to prevent rainbow table attacks',
              'Standardized key derivation method'
            ],
            usage: 'Derives AES-256 keys from ML-KEM-768 shared secrets, adding computational cost to prevent brute-force attacks.',
            icon: <Hash className="w-6 h-6 text-gray-700" />
          }
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Notion-like header */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-gray-900">Cryptography Documentation</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <Copy className="w-4 h-4 mr-1" />
                Copy link
              </Button>
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Render Notion-like blocks */}
        <div className="space-y-1">
          {notionBlocks.map(block => renderBlock(block))}
        </div>

        {/* Interactive Encryption Process */}
        <div className="mt-12 border border-gray-200 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Play className="w-5 h-5 text-gray-700" />
            <h2 className="text-xl font-bold text-gray-900">Interactive Encryption Process</h2>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <p className="text-sm text-gray-700 mb-3">
              Watch how your digital keys are protected through our multi-layered encryption process:
            </p>

            {/* Step indicators */}
            <div className="flex items-center space-x-4 mb-4">
              {encryptionSteps.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center space-x-2 cursor-pointer px-3 py-2 rounded-lg transition-colors ${
                    index === currentStep
                      ? 'bg-gray-900 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={() => handleStepClick(index)}
                >
                  <span className="text-xs font-medium">{index + 1}</span>
                  <span className="text-xs">{step.title}</span>
                </div>
              ))}
            </div>

            {/* Current step display */}
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  {currentStepData.icon}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{currentStepData.title}</h3>
                  <p className="text-sm text-gray-600">{currentStepData.description}</p>
                </div>
              </div>

              <div className="space-y-2">
                {currentStepData.details.map((detail, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></div>
                    <span className="text-sm text-gray-700">{detail}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mt-4">
              <Button
                onClick={() => setAutoPlay(!autoPlay)}
                variant="outline"
                size="sm"
                className="text-gray-700"
              >
                {autoPlay ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
                {autoPlay ? 'Pause' : 'Play'}
              </Button>

              <div className="flex items-center space-x-2">
                <Button
                  onClick={() => handleStepClick((currentStep - 1 + encryptionSteps.length) % encryptionSteps.length)}
                  variant="outline"
                  size="sm"
                  className="text-gray-700"
                >
                  Previous
                </Button>
                <Button
                  onClick={nextStep}
                  variant="outline"
                  size="sm"
                  className="text-gray-700"
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Security Summary */}
        <div className="mt-8 border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Security Summary
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Quantum Resistance</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">ML-KEM-768 lattice-based encryption</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">ML-DSA-65 quantum-resistant signatures</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">NIST-standardized algorithms</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Classical Security</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">AES-256-GCM authenticated encryption</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">PBKDF2 with 100,000 iterations</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">Cryptographically secure random salts</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
