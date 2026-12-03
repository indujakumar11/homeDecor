import React from 'react';
import { useSearchParams } from 'react-router-dom';
import Process from '../components/Process/Process';
import { PROCESS_TYPES } from '../data/processData';

// /process?type=interior (default) or /process?type=mural — the About page's
// process cards link straight to each.
const ProcessPage = ({ onOpenConsultation }) => {
  const [params, setParams] = useSearchParams();
  const requested = params.get('type');
  const type = PROCESS_TYPES.includes(requested) ? requested : 'interior';

  return (
    <main id="main-content" tabIndex={-1} className="subpage-layout">
      {/* Keyed so switching process remounts it, replaying its reveals. */}
      <Process
        key={type}
        type={type}
        onSelectType={(next) => setParams({ type: next })}
        onOpenConsultation={onOpenConsultation}
      />
    </main>
  );
};

export default ProcessPage;
