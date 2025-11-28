import { useRouter } from 'next/router';

export function useBackWithFallback(fallback: string = '/') {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== 'undefined') {
      if (window.history.length > 1) {
        router.back();
      } else {
        router.push(fallback);
      }
    }
  };

  return handleBack;
}
