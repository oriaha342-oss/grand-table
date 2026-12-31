import './PhoneFrame.css';

// במחשב: מסגרת 390 על 844, שמתקצרת בחלון נמוך בלי להקטין טקסט. בטלפון: מסך מלא
export default function PhoneFrame({ children, ...rest }) {
  return (
    <div className="frame-stage">
      <div className="frame">
        <div className="frame__screen" {...rest}>{children}</div>
      </div>
    </div>
  );
}
