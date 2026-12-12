import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';

interface MigasMentorProps {
  nombreEmprendimiento: string;
}

export const MigasMentor: React.FC<MigasMentorProps> = ({ nombreEmprendimiento }) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link
          to="/mentor"
          className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-semibold"
        >
          Mis emprendimientos
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-800 dark:text-slate-100 font-semibold">
          {nombreEmprendimiento}
        </span>
      </nav>

      <Link
        to="/mentor"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Volver
      </Link>
    </div>
  );
};
