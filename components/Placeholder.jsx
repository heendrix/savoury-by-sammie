export default function Placeholder({ className = "" }) {
  return (
    <div className={`flex items-center justify-center bg-blush ${className}`}>
      <span className="font-serif text-4xl text-pink/70">SBS</span>
    </div>
  );
}
