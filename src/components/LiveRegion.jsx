export default function LiveRegion({ announcement }) {
  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      <span key={announcement.id}>{announcement.text}</span>
    </div>
  );
}
