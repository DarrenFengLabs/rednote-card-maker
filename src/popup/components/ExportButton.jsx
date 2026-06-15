import { useState } from 'react';
import { exportCards } from '../../utils/exporter.js';

const STATE = { IDLE: 'idle', EXPORTING: 'exporting', SUCCESS: 'success', ERROR: 'error' };

export default function ExportButton({ cards, theme, source, watermark }) {
  const [state, setState] = useState(STATE.IDLE);
  const [progress, setProgress] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleExport = async () => {
    if (state === STATE.EXPORTING) return;

    setState(STATE.EXPORTING);
    setProgress({ current: 0, total: cards.length });

    try {
      await exportCards(cards, theme, {
        source,
        watermark,
        onProgress: (current, total) => setProgress({ current, total }),
      });
      setState(STATE.SUCCESS);
      setTimeout(() => setState(STATE.IDLE), 2000);
    } catch (err) {
      setErrorMsg(err.message);
      setState(STATE.ERROR);
      setTimeout(() => setState(STATE.IDLE), 3000);
    }
  };

  let label = `导出全部 ${cards.length} 张`;
  let btnClass = 'btn-export';

  if (state === STATE.EXPORTING) {
    label = progress
      ? `正在导出 ${progress.current} / ${progress.total}...`
      : '准备导出...';
    btnClass += ' btn-loading';
  } else if (state === STATE.SUCCESS) {
    label = '✓ 导出完成';
    btnClass += ' btn-success';
  } else if (state === STATE.ERROR) {
    label = '导出失败，请重试';
    btnClass += ' btn-error';
  }

  return (
    <div className="export-bar">
      <button
        className={btnClass}
        onClick={handleExport}
        disabled={state === STATE.EXPORTING}
        aria-label={label}
      >
        {state === STATE.EXPORTING && <span className="btn-spinner" aria-hidden="true" />}
        {label}
      </button>
      {state === STATE.ERROR && errorMsg && (
        <p className="export-error-msg">{errorMsg}</p>
      )}
    </div>
  );
}
