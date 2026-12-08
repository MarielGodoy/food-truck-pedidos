import Icon from './Icon.jsx';

export default function FeedbackMessage({ kind = 'info', children }) {
  return <div className={'feedback feedback-' + kind} role={kind === 'error' ? 'alert' : 'status'}>
    <Icon name={kind === 'error' ? 'alert' : kind === 'success' ? 'check' : 'clock'} />
    <div>{children}</div>
  </div>;
}
