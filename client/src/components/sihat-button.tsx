import { Button } from '@/components/ui/button';
import { MessageCircle } from 'lucide-react';

export function SihatButton() {
  const sihatUrl = import.meta.env.VITE_SIHAT_URL || 'https://chatgpt.com';

  const handleSihatClick = () => {
    window.open(sihatUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Button
      onClick={handleSihatClick}
      className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-sihat-blue hover:bg-sihat-dark-blue shadow-lg z-50"
      size="icon"
      data-testid="button-sihat"
      title="Tanya Sihat AI"
    >
      <MessageCircle className="h-6 w-6" />
    </Button>
  );
}