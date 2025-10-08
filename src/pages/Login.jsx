import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { GraduationCap, ArrowLeft, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import authService from '@/lib/authService';

const Login = () => {
  // States for login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // States for forgot password flow
  const [view, setView] = useState('login'); // login, forgotPassword, verifyOtp, resetPassword
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isEmailValid, setIsEmailValid] = useState(false);
  
  const otpInputs = useRef([]);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.5,
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    },
    exit: { 
      opacity: 0,
      y: -20,
      transition: { duration: 0.3 }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };
  
  // Email validation
  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setIsEmailValid(emailRegex.test(email));
  }, [email]);
  
  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" />;
  }
  
  // Handle login form submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      await login(email, password);
    } catch (error) {
      console.error('Login error:', error);
      setError('Invalid email or password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle forgot password request
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);
    
    try {
      const response = await authService.requestPasswordReset(email);
      setMessage(response.message);
      setView('verifyOtp');
    } catch (error) {
      console.error('Forgot password error:', error);
      setError(error.response?.data?.message || 'Failed to send reset code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle OTP verification
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);
    
    const otpValue = otp.join('');
    
    try {
      const response = await authService.verifyOtp(email, otpValue);
      setResetToken(response.token);
      setMessage('OTP verified successfully. Please set your new password.');
      setView('resetPassword');
    } catch (error) {
      console.error('OTP verification error:', error);
      setError(error.response?.data?.message || 'Invalid or expired code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle password reset
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);
    
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      setIsSubmitting(false);
      return;
    }
    
    try {
      const response = await authService.resetPassword(email, resetToken, newPassword);
      setMessage(response.message + ' You can now login with your new password.');
      setTimeout(() => {
        setView('login');
      }, 3000);
    } catch (error) {
      console.error('Password reset error:', error);
      setError(error.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle OTP input
  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      value = value.charAt(0);
    }
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto-focus next input
    if (value && index < 5) {
      otpInputs.current[index + 1].focus();
    }
  };
  
  // Handle backspace in OTP input
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1].focus();
    }
  };
  
  // Render login view
  const renderLoginView = () => (
    <motion.div
      key="login"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex flex-col items-center mb-8">
        <motion.div 
          className=" rounded-2xl  items-center justify-center mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1, rotate: 360 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
           <img
            src="https://www.uniquementors.com/logo.svg"
            alt="Unique Mentors Logo"
            className="h-42 w-42 mb-4 animate-bounce-in"
          />
          <motion.p variants={itemVariants} className="text-muted-foreground ">Sign in to your account</motion.p>
        </motion.div>
  
      </motion.div>
      
      {error && (
        <motion.div variants={itemVariants}>
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </motion.div>
      )}
      
      <form onSubmit={handleLogin}>
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="password">Password</Label>
              <button 
                type="button" 
                onClick={() => setView('forgotPassword')}
                className="text-xs text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              type="submit" 
              className="w-full mt-5"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : 'Sign in'}
            </Button>
          </motion.div>
        </motion.div>
      </form>
      
     
    </motion.div>
  );
  
  // Render forgot password view
  const renderForgotPasswordView = () => (
    <motion.div
      key="forgotPassword"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex flex-col items-center mb-8">
        <motion.div 
          className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <Mail className="h-8 w-8 text-white" />
        </motion.div>
        <motion.h1 variants={itemVariants} className="text-2xl font-heading font-bold">Forgot Password</motion.h1>
        <motion.p variants={itemVariants} className="text-muted-foreground mt-1 text-center">
          Enter your email address and we'll send you a code to reset your password
        </motion.p>
      </motion.div>
      
      {error && (
        <motion.div variants={itemVariants}>
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </motion.div>
      )}
      
      {message && (
        <motion.div variants={itemVariants}>
          <Alert className="mb-4 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{message}</AlertDescription>
          </Alert>
        </motion.div>
      )}
      
      <form onSubmit={handleForgotPassword}>
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reset-email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                id="reset-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`pl-10 ${isEmailValid ? 'border-green-500' : email ? 'border-red-500' : ''}`}
                required
              />
            </div>
            <motion.p 
              variants={itemVariants}
              className={`text-sm ${isEmailValid ? 'text-green-600' : 'text-red-600'}`}
            >
              {email ? (isEmailValid ? 'Valid email' : 'Invalid email format') : ''}
            </motion.p>
          </div>
          
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              type="submit" 
              className="w-full"
              disabled={isSubmitting || !isEmailValid}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : 'Send Reset Code'}
            </Button>
          </motion.div>
          
          <motion.div variants={itemVariants} className="text-center">
            <button
              type="button"
              onClick={() => setView('login')}
              className="inline-flex items-center text-sm text-primary hover:underline"
            >
              <ArrowLeft className="mr-1 h-3 w-3" />
              Back to login
            </button>
          </motion.div>
        </motion.div>
      </form>
    </motion.div>
  );
  
  // Render OTP verification view
  const renderVerifyOtpView = () => (
    <motion.div
      key="verifyOtp"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex flex-col items-center mb-8">
        <motion.div 
          className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <Lock className="h-8 w-8 text-white" />
        </motion.div>
        <motion.h1 variants={itemVariants} className="text-2xl font-heading font-bold">Verify Code</motion.h1>
        <motion.p variants={itemVariants} className="text-muted-foreground mt-1 text-center">
          Enter the 6-digit code sent to your email
        </motion.p>
      </motion.div>
      
      {error && (
        <motion.div variants={itemVariants}>
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </motion.div>
      )}
      
      {message && (
        <motion.div variants={itemVariants}>
          <Alert className="mb-4 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{message}</AlertDescription>
          </Alert>
        </motion.div>
      )}
      
      <form onSubmit={handleVerifyOtp}>
        <motion.div variants={itemVariants} className="space-y-6">
          <div className="flex justify-center space-x-2">
          {otp.map((digit, index) => (
              <Input
                key={index}
                ref={(el) => (otpInputs.current[index] = el)}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                className="w-12 h-12 text-center text-lg font-bold"
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                required
              />
            ))}
          </div>
          
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              type="submit" 
              className="w-full"
              disabled={isSubmitting || otp.some(digit => !digit)}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : 'Verify Code'}
            </Button>
          </motion.div>
          
          <motion.div variants={itemVariants} className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Didn't receive the code?
            </p>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-sm text-primary hover:underline"
              disabled={isSubmitting}
            >
              Resend Code
            </button>
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center text-sm text-primary hover:underline"
              >
                <ArrowLeft className="mr-1 h-3 w-3" />
                Back to login
              </button>
            </div>
          </motion.div>
        </motion.div>
      </form>
    </motion.div>
  );
  
  // Render reset password view
  const renderResetPasswordView = () => (
    <motion.div
      key="resetPassword"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex flex-col items-center mb-8">
        <motion.div 
          className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <Lock className="h-8 w-8 text-white" />
        </motion.div>
        <motion.h1 variants={itemVariants} className="text-2xl font-heading font-bold">Reset Password</motion.h1>
        <motion.p variants={itemVariants} className="text-muted-foreground mt-1 text-center">
          Create a new password for your account
        </motion.p>
      </motion.div>
      
      {error && (
        <motion.div variants={itemVariants}>
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </motion.div>
      )}
      
      {message && (
        <motion.div variants={itemVariants}>
          <Alert className="mb-4 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{message}</AlertDescription>
          </Alert>
        </motion.div>
      )}
      
      <form onSubmit={handleResetPassword}>
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="pl-10"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                id="confirm-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pl-10"
                required
                minLength={6}
              />
            </div>
          </div>
          
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              type="submit" 
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Resetting...
                </>
              ) : 'Reset Password'}
            </Button>
          </motion.div>
          
          <motion.div variants={itemVariants} className="text-center">
            <button
              type="button"
              onClick={() => setView('login')}
              className="inline-flex items-center text-sm text-primary hover:underline"
            >
              <ArrowLeft className="mr-1 h-3 w-3" />
              Back to login
            </button>
          </motion.div>
        </motion.div>
      </form>
    </motion.div>
  );
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 overflow-hidden">
      <div className="bg-card rounded-xl shadow-xl p-8 w-full max-w-md relative overflow-hidden">
        {/* Background animated elements */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-xl" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-primary/10 rounded-full blur-xl" />
        
        <AnimatePresence mode="wait">
          {view === 'login' && renderLoginView()}
          {view === 'forgotPassword' && renderForgotPasswordView()}
          {view === 'verifyOtp' && renderVerifyOtpView()}
          {view === 'resetPassword' && renderResetPasswordView()}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Login;