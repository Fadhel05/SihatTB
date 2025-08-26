import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, Smartphone, Globe, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SihatGuideProps {
  isOpen: boolean;
  onClose: () => void;
  isIOS: boolean;
  shortcutUrl: string;
}

export function SihatGuide({ isOpen, onClose, isIOS, shortcutUrl }: SihatGuideProps) {
  const handleRetryShortcut = () => {
    try {
      window.location.href = shortcutUrl;
    } catch (error) {
      console.log('Shortcut retry failed');
    }
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
  };

  const modalVariants = {
    hidden: { 
      opacity: 0,
      scale: 0.8,
      y: 20
    },
    visible: { 
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 25
      }
    },
    exit: {
      opacity: 0,
      scale: 0.8,
      y: 20,
      transition: {
        duration: 0.2
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "bg-white rounded-xl shadow-2xl max-w-sm w-full",
              "border border-gray-200 overflow-hidden"
            )}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-sihat-blue to-sihat-teal text-white p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mic className="w-5 h-5" />
                  <h3 className="font-semibold">Sihat Voice Mode</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-white hover:bg-white/10 p-1 h-auto"
                  data-testid="button-close-guide"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
              {isIOS ? (
                // iOS-specific guide
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-sihat-blue/10 rounded-full flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-sihat-blue" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">iOS Shortcuts</h4>
                      <p className="text-sm text-gray-600">
                        Shortcut "Start a voice conversation" akan membuka Voice Mode langsung di app ChatGPT.
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-sm text-yellow-800">
                      <strong>Jika tidak terbuka:</strong> Pastikan app ChatGPT sudah terinstall dan Shortcuts diizinkan.
                    </p>
                  </div>

                  <Button
                    onClick={handleRetryShortcut}
                    className="w-full bg-sihat-blue hover:bg-sihat-dark-blue"
                    data-testid="button-retry-shortcut"
                  >
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Coba Lagi Shortcuts
                  </Button>
                </div>
              ) : (
                // Web guide
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-sihat-teal/10 rounded-full flex items-center justify-center">
                      <Globe className="w-5 h-5 text-sihat-teal" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Web ChatGPT</h4>
                      <p className="text-sm text-gray-600">
                        Halaman ChatGPT sudah terbuka dengan prompt siap.
                      </p>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Mic className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-900">Langkah selanjutnya:</span>
                    </div>
                    <p className="text-sm text-blue-800">
                      Klik <strong>ikon Voice (mikrofon)</strong> di sebelah kanan kotak input untuk memulai percakapan suara.
                    </p>
                  </div>

                  {/* Visual guide */}
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-600">
                      <span className="text-sm">Cari ikon ini:</span>
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                        <Mic className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Button
                variant="outline"
                onClick={onClose}
                className="w-full"
                data-testid="button-got-it"
              >
                Mengerti
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}