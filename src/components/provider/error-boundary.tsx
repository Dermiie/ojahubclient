import { authKeys } from '@/api/auth/authApi';
import { queryClient } from '@/lib/queryClient';
import { isRouteErrorResponse, useRouteError } from 'react-router';

function GoHomeLink() {
  const isSignedIn = Boolean(queryClient.getQueryData(authKeys.me));
  return (
    <a
      href={isSignedIn ? '/dashboard' : '/'}
      className="mt-4 text-sm underline"
    >
      {isSignedIn ? 'Go to dashboard' : 'Go home'}
    </a>
  );
}

export default function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-2 text-center px-4">
        <h1 className="text-4xl font-bold">{error.status}</h1>
        <p className="text-muted-foreground">{error.statusText}</p>
        {error.data && (
          <p className="text-sm text-muted-foreground max-w-md">{error.data}</p>
        )}
        <GoHomeLink />
      </div>
    );
  }

  if (error instanceof Error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-2 text-center px-4">
        <h1 className="text-2xl font-bold">Unexpected Error</h1>
        <p className="text-muted-foreground">{error.message}</p>
        <GoHomeLink />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-2 text-center px-4">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <GoHomeLink />
    </div>
  );
}
