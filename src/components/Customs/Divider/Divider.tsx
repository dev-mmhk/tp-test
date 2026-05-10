// components/Divider.tsx
import "./Divider.scss";

export default function Divider() {
  return (
    <div className="divider-wrapper">
      <div className="stripe left-stripe" />
      <div className="divider-text">or</div>
      <div className="stripe right-stripe" />
    </div>
  );
}