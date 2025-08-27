import { Button } from '@/components/ui/Button';
import logoUrl from '@assets/logo sihat_1756214582354.png';

export function SihatButton() {
  const sihatUrl = import.meta.env.VITE_SIHAT_URL || 'https://chatgpt.com/?model=o1&voice=shimmer';

  const handleSihatClick = () => {
    try {
      const opened = window.open(sihatUrl, '_blank', 'noopener,noreferrer');
      
      if (!opened || opened.closed || typeof opened.closed === 'undefined') {
        // Popup blocked - open in same tab
        window.location.href = sihatUrl;
      }
    } catch (error) {
      // Fallback - open in same tab
      console.error('Error opening Sihat URL:', error);
      window.location.href = sihatUrl;
    }
  };

  return (
    <Button
      onClick={handleSihatClick}
      className="fixed bottom-3 left-1/2 transform -translate-x-1/2 h-24 w-24 rounded-full bg-gradient-to-br from-sihat-blue to-sihat-teal hover:from-sihat-dark-blue hover:to-sihat-blue shadow-xl border-2 border-white/20 z-50 p-2"
      size="icon"
      data-testid="button-sihat"
      title="Tanya Sihat AI"
    >
      <img 
        src={logoUrl} 
        alt="Sihat AI" 
        className="w-full h-full object-contain"
      />
    </Button>
  );
}