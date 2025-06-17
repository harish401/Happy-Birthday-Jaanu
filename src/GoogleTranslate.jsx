import React, { useEffect } from 'react';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

const GoogleTranslate = () => {
  useEffect(() => {
    // Define the callback function for Google Translate
    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,ml,ta,hi,ar',
          layout: window.google.translate.TranslateElement.InlineLayout.HORIZONTAL,
          autoDisplay: false,
        },
        'google_translate_element'
      );
    };

    // Load Google Translate script
    const script = document.createElement('script');
    script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);

    // Add basic CSS to improve appearance
    const style = document.createElement('style');
    style.textContent = `
      /* Basic styling for Google Translate */
      #google_translate_element select {
        background-color: white;
        color: black;
        border: 1px solid #ddd;
        border-radius: 4px;
        padding: 6px 8px;
        font-size: 14px;
        outline: none;
      }
      
      #google_translate_element {
        display: inline-flex;
        align-items: center;
        margin-left: 8px;
      }
      
      .goog-te-gadget {
        font-family: inherit !important;
        font-size: 0 !important;
      }
      
      .goog-te-gadget .goog-te-combo {
        margin: 0 !important;
      }
      
      .goog-te-gadget-simple {
        background-color: transparent !important;
        border: none !important;
        padding: 0 !important;
      }
      
      .goog-te-gadget span {
        display: none;
      }
      
      .goog-te-menu-value span {
        display: none;
      }
      
      .goog-te-menu-value span:first-child {
        display: inline;
      }
    `;
    document.head.appendChild(style);

    return () => {
      if (script.parentNode) {
        document.body.removeChild(script);
      }
      if (style.parentNode) {
        document.head.removeChild(style);
      }
      delete window.googleTranslateElementInit;
    };
  }, []);

  return (
    <div className="flex items-center">
      <Button variant="ghost" size="icon" className="mr-1">
        <Globe className="h-4 w-4" />
      </Button>
      <div id="google_translate_element"></div>
    </div>
  );
};

export default GoogleTranslate;