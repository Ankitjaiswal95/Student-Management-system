import { FiUsers } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function EmptyState({ title, description, actionLabel, actionTo }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><FiUsers /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && <Link className="button button--primary" to={actionTo}>{actionLabel}</Link>}
    </div>
  );
}
