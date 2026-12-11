import { STATUS_LABELS } from '../utils/status';

export default function StatusBadge({ statut }) {
  return <span className={`badge badge-${statut}`}>{STATUS_LABELS[statut]}</span>;
}