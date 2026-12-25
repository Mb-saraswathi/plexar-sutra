export default function StatusBadge({ status }) {
  if (status === 'Approved') {
    return <span className="badge badge-success">Approved</span>;
  }
  if (status === 'Revision') {
    return <span className="badge badge-danger">Needs Revision</span>;
  }
  return <span className="badge badge-warning">Pending Review</span>;
}
