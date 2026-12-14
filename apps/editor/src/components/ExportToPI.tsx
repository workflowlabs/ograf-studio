import type { Composition, Project } from '@ograf-editor/scene-model';
import { useEffect, useState } from 'react';
import { createCertifiedProjectPackage } from '../state/exportPackage';
import { isEmbeddedInPi, sendOgrafToPi } from '../state/piExport';

export function ExportToPI({
  project,
  composition,
  disabled,
}: {
  project: Project;
  composition: Composition;
  disabled?: boolean;
}) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(null), 10_000);
    return () => window.clearTimeout(timer);
  }, [error]);

  if (!isEmbeddedInPi()) {
    return null;
  }

  const exportToPI = async () => {
    if (exporting) return;
    setExporting(true);
    setError(null);
    try {
      const { blob } = await createCertifiedProjectPackage(project, composition);
      sendOgrafToPi(blob, `${project.name || 'untitled'}.ograf.zip`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not export certified package.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <div>
        <button type="button" disabled={disabled || exporting} onClick={() => void exportToPI()}>
          {exporting ? 'Exporting…' : 'Export To PI'}
        </button>
        <p>
          {error ? (
            <span role="alert" style={{ color: 'red' }}>
              {error}
            </span>
          ) : null}
        </p>
      </div>
    </>
  );
}
