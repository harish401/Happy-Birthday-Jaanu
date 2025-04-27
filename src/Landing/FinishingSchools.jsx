
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Book, ArrowRight } from 'lucide-react';

const FinishingSchool = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight">
              Welcome to the Future of Learning!
            </h1>
            <p className="text-xl text-muted-foreground">
              With over 10 years of experience in transforming careers through medical licensure exam training.
            </p>
            <Button size="lg" className="animate-fade-in">
              CHECK OUR PROGRAMS <ArrowRight className="ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6 space-y-4">
                <h3 className="text-2xl font-semibold">Personal Development</h3>
                <ul className="space-y-2">
                  <li>• Confidence Building</li>
                  <li>• Stress Relief Techniques</li>
                  <li>• Time Management</li>
                  <li>• Behavioral Training</li>
                  <li>• Peer Handling</li>
                  <li>• Teen Support</li>
                </ul>
              </CardContent>
            </Card>

            {/* Additional program cards */}
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6 space-y-4">
                <h3 className="text-2xl font-semibold">Professional Skills</h3>
                <ul className="space-y-2">
                  <li>• Communication Skills</li>
                  <li>• Group Discussion</li>
                  <li>• Interview Preparation</li>
                  <li>• Financial Discipline</li>
                  <li>• Mock Interviews</li>
                  <li>• Practical Life Skills</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6 space-y-4">
                <h3 className="text-2xl font-semibold">Etiquette Training</h3>
                <ul className="space-y-2">
                  <li>• Global Etiquette</li>
                  <li>• Dining Etiquette</li>
                  <li>• Cultural Awareness</li>
                  <li>• Professional Grooming</li>
                  <li>• Social Skills</li>
                  <li>• Cross-Cultural Training</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary/5">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <h3 className="text-4xl font-bold text-primary">500+</h3>
              <p className="text-muted-foreground">Batches</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-bold text-primary">10000+</h3>
              <p className="text-muted-foreground">Students</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-bold text-primary">20+</h3>
              <p className="text-muted-foreground">Courses</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-bold text-primary">8000+</h3>
              <p className="text-muted-foreground">Success</p>
            </div>
          </div>
        </div>
      </section>

      {/* App Download Section - Added to both pages */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="text-center space-y-8">
            <h2 className="text-3xl font-bold">Start Learning By Downloading Our Apps</h2>
            <div className="flex justify-center gap-4">
              <Link to="https://play.google.com" target="_blank" rel="noopener noreferrer">
                <img 
                  src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" 
                  alt="Get it on Google Play"
                  className="h-16"
                />
              </Link>
              <Link to="https://apps.apple.com" target="_blank" rel="noopener noreferrer">
                <img 
                  src="https://developer.apple.com/app-store/marketing/guidelines/images/badge-download-on-the-app-store.svg"
                  alt="Download on the App Store"
                  className="h-16"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FinishingSchool;