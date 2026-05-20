import React, { useEffect } from "react";
import App from './DentalClinic.jsx';

function MainApp() {
  useEffect(() => {
    // Prevent multiple script injections
    if (!window.googleTranslateElementInit) {
      window.googleTranslateElementInit = function() {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'it',
            includedLanguages: 'en,de,fr,es,it',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
          },
          'google_translate_element'
        );
      };

      const script = document.createElement("script");
      script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <>
      <div id="google_translate_element" style={{position: "fixed", top: 10, right: 10, zIndex: 9999}}></div>
      <App />
    </>
  );
}

export default MainApp;