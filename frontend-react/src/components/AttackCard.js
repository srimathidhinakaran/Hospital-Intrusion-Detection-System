function AttackCard({ attack, isAudited, onAudit }) {
  return (
    <div className='card' style={{ borderLeft: isAudited ? '5px solid #fbc02d' : '5px solid #d32f2f' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ margin: '0 0 10px 0', color: isAudited ? '#fbc02d' : '#d32f2f' }}>{attack.attack}</h3>
          <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#666' }}>IP Address: <strong style={{ fontFamily: 'monospace' }}>{attack.ip}</strong></p>
          <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#666' }}>Detection Source: {attack.source || 'IDS Sensor'}</p>
          <p style={{ margin: 0, fontSize: '12px', color: '#999' }}>Timestamp: {new Date(attack.time).toLocaleString()}</p>
        </div>
        <div>
          {isAudited ? (
            <span
              style={{
                backgroundColor: '#fbc02d',
                color: '#333',
                padding: '6px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: '600',
                display: 'inline-block',
              }}
            >
              Under Audit
            </span>
          ) : (
            <button
              onClick={onAudit}
              style={{
                margin: 0,
                padding: '6px 12px',
                fontSize: '12px',
                background: '#fbc02d',
                color: '#333',
                border: '1px solid #d4af37',
                borderRadius: '4px',
              }}
            >
              Audit IP
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AttackCard;
