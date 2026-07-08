import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineShieldExclamation, HiOutlineEmojiSad, HiOutlineExclamationCircle } from 'react-icons/hi';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center text-center p-6 space-y-4">
      <HiOutlineEmojiSad className="h-16 w-16 text-slate-400" />
      <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">404 - Page Not Found</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      <button
        onClick={() => navigate('/dashboard')}
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        Go to Dashboard
      </button>
    </div>
  );
};

export const Unauthorized: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center text-center p-6 space-y-4">
      <HiOutlineShieldExclamation className="h-16 w-16 text-red-500" />
      <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">403 - Forbidden Access</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
        You do not have administrative privileges or permissions to access this screen. Please contact your system administrator.
      </p>
      <button
        onClick={() => navigate('/dashboard')}
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        Return to Dashboard
      </button>
    </div>
  );
};

export const ServerError: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center text-center p-6 space-y-4">
      <HiOutlineExclamationCircle className="h-16 w-16 text-amber-500" />
      <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">500 - Server Error</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
        An unexpected internal server error occurred. Please check network connectivity or try again later.
      </p>
      <button
        onClick={() => navigate('/dashboard')}
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        Go to Dashboard
      </button>
    </div>
  );
};
