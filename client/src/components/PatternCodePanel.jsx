import { GRID_SIZE } from '../utils/gridConstants.js';
import { CELL_SIZE, GAP } from '../constants/ui.js';

export default function PatternCodePanel({ encodedPattern, onCopy, copyError, copySuccess }) {
  return (
    <div
      style={{
        marginTop: '16px',
        width: '100%',
        maxWidth: `${GRID_SIZE * (CELL_SIZE + GAP)}px`,
      }}
    >
      <label style={{ display: 'block', color: '#888', fontSize: '12px', marginBottom: '4px' }}>
        Pattern code
      </label>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <div
          data-testid="share-field"
          style={{
            flex: 1,
            background: '#111',
            border: '1px solid #333',
            borderRadius: '6px',
            color: encodedPattern ? '#fff' : '#888',
            padding: '8px 12px',
            fontSize: '12px',
            fontFamily: 'monospace',
            boxSizing: 'border-box',
            minHeight: '32px',
            userSelect: 'text',
            overflowWrap: 'anywhere',
          }}
        >
          {encodedPattern || 'No pattern yet'}
        </div>
        <button
          data-testid="share-copy-button"
          onClick={onCopy}
          disabled={!encodedPattern}
          style={{
            backgroundColor: '#333',
            color: '#fff',
            border: '1px solid #555',
            borderRadius: '6px',
            padding: '8px 16px',
            fontSize: '12px',
            cursor: encodedPattern ? 'pointer' : 'not-allowed',
            whiteSpace: 'nowrap',
            opacity: encodedPattern ? 1 : 0.6,
          }}
        >
          Copy
        </button>
      </div>
      {copyError && (
        <div
          data-testid="share-copy-error"
          style={{ color: '#ff6b6b', fontSize: '12px', marginTop: '4px' }}
        >
          {copyError}
        </div>
      )}
      {copySuccess && (
        <div
          data-testid="share-copy-success"
          style={{ color: '#2a8b2a', fontSize: '12px', marginTop: '4px' }}
        >
          Pattern copied!
        </div>
      )}
    </div>
  );
}
