import '@/styles/globals.css';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import AnimatedBackground from '@/components/AnimatedBackground';
import Head from 'next/head';

export default function App({ Component, pageProps }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || typeof window === 'undefined') {
    return (
      <div className="flex items-center justify-center min-h-screen relative z-10">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!Component) {
    return null;
  }

  return (
    <>
      <Head>
        <title>QA Website</title>
        <meta name="description" content="Question & Answer Website" />
      </Head>
      <AnimatedBackground />
      <div className="relative z-10">
        <Component {...pageProps} />
      </div>
      <Toaster position="top-right" />
    </>
  );
}

