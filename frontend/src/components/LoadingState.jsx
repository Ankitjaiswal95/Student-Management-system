export default function LoadingState({ label = 'Loading records...' }) {
  return <div className="loading-state" role="status"><span className="spinner" />{label}</div>;
}
