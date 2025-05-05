import React, { createContext, useContext, useState } from 'react';

const TermsContext = createContext(undefined);

export const TermsProvider = ({ children }) => {
  const [termsAndConditions, setTermsAndConditions] = useState(false);

  return (
    <TermsContext.Provider value={{ termsAndConditions, setTermsAndConditions }}>
      {children}
    </TermsContext.Provider>
  );
};

export const useTerms = () => {
  const context = useContext(TermsContext);
  if (!context) {
    throw new Error('useTerms must be used within a TermsProvider');
  }
  return context;
};