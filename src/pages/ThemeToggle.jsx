// src/components/ThemeToggle.jsx
import React from 'react';

const ThemeToggle = () => {
  const [theme, setTheme] = React.useState('light');

  const handleThemeChange = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <button onClick={handleThemeChange}>
      {theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
    </button>
  );
};

export default ThemeToggle;