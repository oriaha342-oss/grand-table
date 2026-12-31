import { useEffect, useRef } from 'react';
import './PhoneFrame.css';

const MARGIN = 24;

// במחשב: מסגרת 390 על 844 שמוקטנת לפי גובה החלון. בטלפון: מסך מלא
export default function PhoneFrame({ children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const fit = () => {
      const el = ref.current;
      if (el) el.style.setProperty('--fit', Math.min(1, (window.innerHeight - MARGIN * 2) / el.offsetHeight));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return (
    <div className="frame-stage">
      <div className="frame" ref={ref}>
        <div className="frame__screen" {...rest}>{children}</div>
      </div>
    </div>
  );
}
