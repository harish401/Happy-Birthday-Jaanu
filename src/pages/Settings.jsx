import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/components/ui/use-toast';
import { MoonIcon, SunIcon, PaletteIcon, TypeIcon, LayoutIcon } from 'lucide-react';

const Settings = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('appearance');
  
  // Theme settings
  const [isDarkMode, setIsDarkMode] = useState(
    document.documentElement.classList.contains('dark')
  );
  
  // Font settings
  const [fontFamily, setFontFamily] = useState(
    localStorage.getItem('font-family') || 'system-ui'
  );
  const [fontSize, setFontSize] = useState(
    parseInt(localStorage.getItem('font-size') || '16')
  );
  
  // Color settings
  const [primaryColor, setPrimaryColor] = useState(
    localStorage.getItem('primary-color') || '#3b82f6'
  );
  const [secondaryColor, setSecondaryColor] = useState(
    localStorage.getItem('secondary-color') || '#10b981'
  );
  
  // Available font options
  const fontOptions = [
    { value: 'system-ui', label: 'System Default' },
    { value: 'inter', label: 'Inter' },
    { value: 'roboto', label: 'Roboto' },
    { value: 'poppins', label: 'Poppins' },
    { value: 'montserrat', label: 'Montserrat' },
    { value: 'open-sans', label: 'Open Sans' },
  ];

  // Handle dark mode toggle
  const handleDarkModeToggle = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
    
    toast({
      title: `${newMode ? 'Dark' : 'Light'} mode activated`,
      description: `Theme has been changed to ${newMode ? 'dark' : 'light'} mode.`,
    });
  };

  // Handle font family change
  const handleFontFamilyChange = (value) => {
    setFontFamily(value);
    localStorage.setItem('font-family', value);
    document.documentElement.style.setProperty('--font-family', value);
    
    toast({
      title: 'Font updated',
      description: `Font has been changed to ${fontOptions.find(font => font.value === value)?.label}.`,
    });
  };

  // Handle font size change
  const handleFontSizeChange = (value) => {
    const newSize = value[0];
    setFontSize(newSize);
    localStorage.setItem('font-size', newSize.toString());
    document.documentElement.style.fontSize = `${newSize}px`;
  };

  // Convert hex to HSL for CSS variables
  const hexToHSL = (hex) => {
    // Remove the # if it exists
    hex = hex.replace(/^#/, '');
    
    // Parse the hex values
    let r = parseInt(hex.substring(0, 2), 16) / 255;
    let g = parseInt(hex.substring(2, 4), 16) / 255;
    let b = parseInt(hex.substring(4, 6), 16) / 255;
    
    // Find the min and max values to compute the luminance
    let max = Math.max(r, g, b);
    let min = Math.min(r, g, b);
    let l = (max + min) / 2;
    let s = 0;
    let h = 0;
    
    if (max !== min) {
      let d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
        default: break;
      }
      
      h /= 6;
    }
    
    // Convert to degrees
    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);
    
    return [h, s, l];
  };

  // Handle primary color change
  const handlePrimaryColorChange = (e) => {
    const newColor = e.target.value;
    setPrimaryColor(newColor);
    localStorage.setItem('primary-color', newColor);
    
    const [h, s, l] = hexToHSL(newColor);
    document.documentElement.style.setProperty('--primary', `${h} ${s}% ${l}%`);
    document.documentElement.style.setProperty('--primary-dark', `${h} ${s}% ${l - 8}%`);
    document.documentElement.style.setProperty('--primary-light', `${h} ${s}% ${l + 20}%`);
  };

  // Handle secondary color change
  const handleSecondaryColorChange = (e) => {
    const newColor = e.target.value;
    setSecondaryColor(newColor);
    localStorage.setItem('secondary-color', newColor);
    
    const [h, s, l] = hexToHSL(newColor);
    document.documentElement.style.setProperty('--secondary', `${h} ${s}% ${l}%`);
    document.documentElement.style.setProperty('--secondary-dark', `${h} ${s + 10}% ${l - 9}%`);
  };

  // Reset to default settings
  const handleResetSettings = () => {
    // Reset theme
    setIsDarkMode(false);
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
    
    // Reset font
    setFontFamily('system-ui');
    localStorage.setItem('font-family', 'system-ui');
    document.documentElement.style.setProperty('--font-family', 'system-ui');
    
    // Reset font size
    setFontSize(16);
    localStorage.setItem('font-size', '16');
    document.documentElement.style.fontSize = '16px';
    
    // Reset colors
    setPrimaryColor('#3b82f6');
    setSecondaryColor('#10b981');
    localStorage.setItem('primary-color', '#3b82f6');
    localStorage.setItem('secondary-color', '#10b981');
    
    const [primaryH, primaryS, primaryL] = hexToHSL('#3b82f6');
    const [secondaryH, secondaryS, secondaryL] = hexToHSL('#10b981');
    
    document.documentElement.style.setProperty('--primary', `${primaryH} ${primaryS}% ${primaryL}%`);
    document.documentElement.style.setProperty('--primary-dark', `${primaryH} ${primaryS}% ${primaryL - 8}%`);
    document.documentElement.style.setProperty('--primary-light', `${primaryH} ${primaryS}% ${primaryL + 20}%`);
    document.documentElement.style.setProperty('--secondary', `${secondaryH} ${secondaryS}% ${secondaryL}%`);
    document.documentElement.style.setProperty('--secondary-dark', `${secondaryH} ${secondaryS + 10}% ${secondaryL - 9}%`);
    
    toast({
      title: 'Settings reset',
      description: 'All settings have been reset to default values.',
    });
  };

  // Apply saved settings on component mount
  useEffect(() => {
    // Apply theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    }
    
    // Apply font family
    const savedFontFamily = localStorage.getItem('font-family');
    if (savedFontFamily) {
      document.documentElement.style.setProperty('--font-family', savedFontFamily);
    }
    
    // Apply font size
    const savedFontSize = localStorage.getItem('font-size');
    if (savedFontSize) {
      document.documentElement.style.fontSize = `${savedFontSize}px`;
    }
    
    // Apply colors
    const savedPrimaryColor = localStorage.getItem('primary-color');
    const savedSecondaryColor = localStorage.getItem('secondary-color');
    
    if (savedPrimaryColor) {
      const [h, s, l] = hexToHSL(savedPrimaryColor);
      document.documentElement.style.setProperty('--primary', `${h} ${s}% ${l}%`);
      document.documentElement.style.setProperty('--primary-dark', `${h} ${s}% ${l - 8}%`);
      document.documentElement.style.setProperty('--primary-light', `${h} ${s}% ${l + 20}%`);
    }
    
    if (savedSecondaryColor) {
      const [h, s, l] = hexToHSL(savedSecondaryColor);
      document.documentElement.style.setProperty('--secondary', `${h} ${s}% ${l}%`);
      document.documentElement.style.setProperty('--secondary-dark', `${h} ${s + 10}% ${l - 9}%`);
    }
  }, []);

  return (
    <MainLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Settings</h1>
        <p className="text-muted-foreground">
          Customize your application preferences and appearance
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="mb-6">
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <PaletteIcon className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="typography" className="flex items-center gap-2">
            <TypeIcon className="h-4 w-4" />
            Typography
          </TabsTrigger>
          <TabsTrigger value="layout" className="flex items-center gap-2">
            <LayoutIcon className="h-4 w-4" />
            Layout
          </TabsTrigger>
        </TabsList>

        {/* Appearance Tab */}
        <TabsContent value="appearance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Theme Settings</CardTitle>
              <CardDescription>
                Customize the appearance of the application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Dark Mode</Label>
                  <div className="text-sm text-muted-foreground">
                    Toggle between light and dark mode
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <SunIcon className="h-4 w-4 text-muted-foreground" />
                  <Switch 
                    checked={isDarkMode} 
                    onCheckedChange={handleDarkModeToggle}
                  />
                  <MoonIcon className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <div className="flex items-center gap-4">
                    <div 
                      className="h-6 w-6 rounded-full border" 
                      style={{ backgroundColor: primaryColor }}
                    />
                    <Input
                      id="primary-color"
                      type="color"
                      value={primaryColor}
                      onChange={handlePrimaryColorChange}
                      className="h-10 w-full"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondary-color">Secondary Color</Label>
                  <div className="flex items-center gap-4">
                    <div 
                      className="h-6 w-6 rounded-full border" 
                      style={{ backgroundColor: secondaryColor }}
                    />
                    <Input
                      id="secondary-color"
                      type="color"
                      value={secondaryColor}
                      onChange={handleSecondaryColorChange}
                      className="h-10 w-full"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleResetSettings} variant="outline" className="mr-2">
              Reset to Defaults
            </Button>
            <Button onClick={() => {
              toast({
                title: "Settings saved",
                description: "Your appearance settings have been saved successfully.",
              });
            }}>
              Save Changes
            </Button>
          </div>
        </TabsContent>

        {/* Typography Tab */}
        <TabsContent value="typography" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Typography Settings</CardTitle>
              <CardDescription>
                Customize fonts and text appearance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="font-family">Font Family</Label>
                <Select
                  value={fontFamily}
                  onValueChange={handleFontFamilyChange}
                >
                  <SelectTrigger id="font-family" className="w-full">
                    <SelectValue placeholder="Select a font" />
                  </SelectTrigger>
                  <SelectContent>
                    {fontOptions.map((font) => (
                      <SelectItem 
                        key={font.value} 
                        value={font.value}
                        style={{ fontFamily: font.value }}
                      >
                        {font.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="font-size">Font Size: {fontSize}px</Label>
                </div>
                <Slider
                  id="font-size"
                  min={12}
                  max={24}
                  step={1}
                  value={[fontSize]}
                  onValueChange={handleFontSizeChange}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground pt-1">
                  <span>Small</span>
                  <span>Medium</span>
                  <span>Large</span>
                </div>
              </div>

              <div className="space-y-2 bg-muted p-4 rounded-md">
                <p className="text-lg font-semibold">Preview</p>
                <div 
                  style={{ 
                    fontFamily: fontFamily,
                    fontSize: `${fontSize}px` 
                  }}
                  className="space-y-2"
                >
                  <h1 className="text-2xl font-bold">Heading Example</h1>
                  <p>This is an example paragraph showing how your text will appear with the selected font and size settings.</p>
                  <ul className="list-disc pl-5">
                    <li>List item one</li>
                    <li>List item two</li>
                    <li>List item three</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleResetSettings} variant="outline" className="mr-2">
              Reset to Defaults
            </Button>
            <Button onClick={() => {
              toast({
                title: "Settings saved",
                description: "Your typography settings have been saved successfully.",
              });
            }}>
              Save Changes
            </Button>
          </div>
        </TabsContent>

        {/* Layout Tab */}
        <TabsContent value="layout" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Layout Settings</CardTitle>
              <CardDescription>
                Customize the layout and spacing of the application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Compact Mode</Label>
                  <div className="text-sm text-muted-foreground">
                    Reduce the spacing between elements
                  </div>
                </div>
                <Switch />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Sidebar Collapsed</Label>
                  <div className="text-sm text-muted-foreground">
                    Start with the sidebar collapsed
                  </div>
                </div>
                <Switch />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content-width">Content Width</Label>
                <Select defaultValue="default">
                  <SelectTrigger id="content-width" className="w-full">
                    <SelectValue placeholder="Select content width" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="narrow">Narrow</SelectItem>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="wide">Wide</SelectItem>
                    <SelectItem value="full">Full Width</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleResetSettings} variant="outline" className="mr-2">
              Reset to Defaults
            </Button>
            <Button onClick={() => {
              toast({
                title: "Settings saved",
                description: "Your layout settings have been saved successfully.",
              });
            }}>
              Save Changes
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </MainLayout>
  );
};

export default Settings;