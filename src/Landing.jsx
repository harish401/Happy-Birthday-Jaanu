import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { GraduationCap, Users, Book, Award, ArrowRight, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navigate } from 'react-router-dom';
import ServicesCarousel from './Landing/ServicesCarousel';
import VideoSection from './Landing/VideoSection';
import {motion} from 'framer-motion';
const Landing = () => {
  const { isAuthenticated,user } = useAuth();
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };
  
  const staggerContainer = {
    visible: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  if (isAuthenticated && user) {
    if (user.role === 'admin') {
      return <Navigate to="/dashboard" />;
    } else if (user.role === 'student') {
      return <Navigate to="/student-profile" />;
    } else if (user.role === 'staff') {
      return <Navigate to="/staff-profile" />;
    }
  }
  return (
    <div className="min-h-screen bg-background">
      {/* Header with glass effect */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border"
      >

        <nav className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-xl font-heading font-bold">UniqueMentors</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link to="/login">
              <Button>Get Started</Button>
            </Link>
          </div>
        </nav>
      </motion.header>

      {/* Hero Section with Fullscreen Background */}
      <motion.section 
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="min-h-screen relative flex items-center justify-center bg-cover bg-center"
        style={{
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7)), url(https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&q=80)',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 py-32">
          <motion.div 
            className="max-w-4xl mx-auto text-center space-y-8"
            variants={fadeInUp}
          >
            <motion.h1 
              className="text-5xl md:text-7xl font-heading font-bold tracking-tight text-white drop-shadow-lg"
              variants={fadeInUp}
            >
              Master Your Global Healthcare Career with
              <motion.span 
                className="text-primary block mt-2"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                UniqueMentors
              </motion.span>
            </motion.h1>
            <motion.p 
              className="text-xl md:text-2xl text-white/90 drop-shadow-md"
              variants={fadeInUp}
            >
              Expert training and guidance for overseas medical licensure exams, 
              dataflow processes, and professional development.
            </motion.p>
            <motion.div 
              className="flex flex-wrap justify-center gap-4"
              variants={fadeInUp}
            >
             <div className="flex flex-wrap justify-center gap-4">
              <Link to="/login">
                <Button size="lg" className="gap-2 animate-scale-in">
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="gap-2">
                Learn More
                <Globe className="h-4 w-4" />
              </Button>
            </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section with Medical Background */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="py-20 relative"
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.95)), url(https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80)',
          backgroundAttachment: 'fixed',
          backgroundSize: 'cover'
        }}
      >
        <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <Link to="/finishing-school" className="block">
              <div className="bg-background p-6 rounded-lg border border-border transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Book className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Finishing School</h3>
                <p className="text-muted-foreground">
                  Join our finishing school programs for comprehensive personal and professional development.
                </p>
              </div>
            </Link>
            
            <Link to="/professional-services" className="block">
              <div className="bg-background p-6 rounded-lg border border-border transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Professional Services</h3>
                <p className="text-muted-foreground">
                  Expert assistance with resume building and council registrations.
                </p>
              </div>
            </Link>
            
            <div className="bg-background p-6 rounded-lg border border-border transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Award className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Global Processing</h3>
              <p className="text-muted-foreground">
                Expert assistance with dataflow and licensing procedures worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>
      </motion.section>

      {/* Services Carousel with Parallax Background */}
      <motion.div 
        className="relative py-20"
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.9)), url(https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80)',
          backgroundAttachment: 'fixed',
          backgroundSize: 'cover'
        }}
      >
        <ServicesCarousel />
      </motion.div>

      {/* Video Section */}
      <VideoSection />

    {/* App Download Section */}
    <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="py-20 relative"
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.92)), url(https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80)',
          backgroundAttachment: 'fixed',
          backgroundSize: 'cover'
        }}
      >
      <div className="container mx-auto px-6">
        <div className="text-center space-y-8">
          <h2 className="text-3xl font-bold">Start Learning By Downloading Our Apps</h2>
          <div className="flex justify-center gap-4">
            <a href="https://play.google.com" target="_blank" rel="noopener noreferrer">
              <img 
                src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" 
                alt="Get it on Google Play"
                className="h-16"
              />
            </a>
            <a href="https://apps.apple.com" target="_blank" rel="noopener noreferrer">
              <img 
                src="https://developer.apple.com/app-store/marketing/guidelines/images/badge-download-on-the-app-store.svg"
                alt="Download on the App Store"
                className="h-16"
              />
            </a>
          </div>
        </div>
      </div>

      </motion.section>

    {/* Footer */}
    <motion.footer 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="py-12 bg-muted/80 backdrop-blur-sm border-t border-border"
      >
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="font-heading font-bold">UniqueMentors</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Empowering healthcare professionals for global success.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary">About Us</a></li>
              <li><a href="#" className="hover:text-primary">Services</a></li>
              <li><a href="#" className="hover:text-primary">Contact</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Services</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary">Licensing Exams</a></li>
              <li><a href="#" className="hover:text-primary">Finishing School</a></li>
              <li><a href="#" className="hover:text-primary">Global Processing</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Email: info@uniquementors.com</li>
              <li>Phone: +1 234 567 890</li>
              <li>Location: Global Reach</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} UniqueMentors. All rights reserved.</p>
        </div>
      </div>
    </motion.footer>
  </div>
  );
};

export default Landing;
