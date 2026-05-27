import '../styles/toolbar-button.css';

const BASE_BACKGROUND = '#333';
const ACTIVE_BACKGROUND = '#666';

export default function ToolbarButton({ onClick, children, disabled, testId }) {
  return (
    <button
      type="button"
      className="toolbar-button"
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      aria-label={typeof children === 'string' ? children : undefined}
      style={{
        backgroundColor: BASE_BACKGROUND,
        color: '#fff',
        border: '1px solid #555',
        borderRadius: '6px',
        padding: '10px 20px',
        fontSize: '14px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background-color 0.15s ease, transform 0.1s ease',
        userSelect: 'none',
        opacity: disabled ? 0.6 : 1,
      }}
      onMouseDown={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor = ACTIVE_BACKGROUND;
        e.currentTarget.style.transform = 'scale(0.96)';
      }}
      onMouseUp={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor = BASE_BACKGROUND;
        e.currentTarget.style.transform = 'scale(1)';
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor = BASE_BACKGROUND;
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      {children}
    </button>
  );
}
