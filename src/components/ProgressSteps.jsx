import './ProgressSteps.css';

const STEPS = ['סניף', 'שולחן', 'מנות', 'סיכום'];

export default function ProgressSteps({ current }) {
  return (
    <div className="steps" role="img" aria-label={`שלב ${current + 1} מתוך ${STEPS.length}: ${STEPS[current]}`}>
      {STEPS.map((step, i) => (
        <span key={step} className={`steps__dot ${i < current ? 'is-done' : i === current ? 'is-current' : ''}`} />
      ))}
    </div>
  );
}
