import { Github, ArrowRight } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import AuthLayout from '@/components/AuthLayout';
import { useAuth } from '@/lib/AuthContext';
import { authServer } from '@/lib/githubAuth';
import { safeReturnTo } from '@/lib/authReturnTo';

export default function GithubLogin() {
  const { isAuthenticated, authError, checkUserAuth } = useAuth();
  const returnTo = safeReturnTo();
  if (isAuthenticated) return <Navigate to={returnTo === '/login' ? '/' : returnTo} replace />;
  const failed = new URLSearchParams(window.location.search).has('error');
  return <AuthLayout icon={Github} title="Build together." subtitle="Sign in to CodeRoom with your GitHub account."
    footer={<Link to="/">Back to CodeRoom <ArrowRight className="inline h-3 w-3" /></Link>}>
    {(failed || authError) && <p role="alert" className="mb-4 text-sm text-red-300">
      {failed ? 'GitHub sign-in was cancelled or could not finish. Please try again.' : authError.message}
      {authError && <button className="ml-2 underline" onClick={checkUserAuth}>Retry</button>}
    </p>}
    <a href={`${authServer}/api/auth/github?returnTo=${encodeURIComponent(returnTo)}`}
      className="flex w-full items-center justify-center gap-3 rounded-md bg-white px-4 py-3 text-sm font-medium text-black hover:bg-neutral-200 focus-visible:outline focus-visible:outline-offset-4">
      <Github size={18} /> Continue with GitHub
    </a>
    <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Use your GitHub identity when collaborating. Signing in does not grant CodeRoom access to your repositories.</p>
  </AuthLayout>;
}
