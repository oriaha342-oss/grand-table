const STEP = { ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1 }; // ב-RTL שמאלה הוא קדימה

// ניווט בחיצים בתוך קבוצת בחירה. Tab עוצר פעם אחת, על הפריט עם tabIndex 0
export default function RadioGroup({ label, children, ...rest }) {
  const onKeyDown = (event) => {
    const step = STEP[event.key];
    if (!step) return;
    const radios = [...event.currentTarget.querySelectorAll('[role="radio"]:not(:disabled)')];
    const at = radios.indexOf(document.activeElement);
    if (at < 0) return;
    event.preventDefault();
    const next = radios[(at + step + radios.length) % radios.length];
    next.focus();
    next.click();
  };
  return <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} {...rest}>{children}</div>;
}
