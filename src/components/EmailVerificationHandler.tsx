
import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import LoadingSpinner from '@/components/LoadingSpinner';
import { CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const EmailVerificationHandler = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEmailVerification = async () => {
      try {
        const token = searchParams.get('token');
        const type = searchParams.get('type');
        
        if (!token || !type) {
          setVerificationStatus('error');
          setMessage('Invalid verification link');
          return;
        }

        // Exchange the token for a session
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: type as any,
        });

        if (error) {
          console.error('Verification error:', error);
          setVerificationStatus('error');
          setMessage(error.message || 'Email verification failed');
          
          toast({
            title: "Verification Failed",
            description: error.message || "There was an error verifying your email.",
            variant: "destructive",
          });
          return;
        }

        if (data.user) {
          setVerificationStatus('success');
          setMessage('Email verified successfully! Redirecting to homepage...');
          
          toast({
            title: "Email Verified!",
            description: "Your email has been verified successfully. Welcome to NotiKeep!",
          });

          // Redirect to homepage after a short delay
          setTimeout(() => {
            navigate('/', { replace: true });
          }, 2000);
        }
      } catch (error: any) {
        console.error('Verification error:', error);
        setVerificationStatus('error');
        setMessage('An unexpected error occurred during verification');
        
        toast({
          title: "Verification Error",
          description: "An unexpected error occurred. Please try again.",
          variant: "destructive",
        });
      }
    };

    handleEmailVerification();
  }, [searchParams, navigate, toast]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-blue-50/20 dark:to-blue-950/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6 text-center">
          {verificationStatus === 'loading' && (
            <>
              <LoadingSpinner size="lg" text="Verifying your email..." />
            </>
          )}
          
          {verificationStatus === 'success' && (
            <>
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-green-600 mb-2">Email Verified!</h2>
              <p className="text-gray-600 dark:text-gray-400">{message}</p>
            </>
          )}
          
          {verificationStatus === 'error' && (
            <>
              <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-red-600 mb-2">Verification Failed</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">{message}</p>
              <button
                onClick={() => navigate('/auth')}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                Go to Sign In
              </button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailVerificationHandler;
