function AttackCard({ attack }) {
  return (
    <div className='card'>
      <h3>{attack.attack}</h3>
      <p>IP: {attack.ip}</p>
      <p>Time: {attack.time}</p>
      <p>Source: {attack.source || 'IDS Sensor'}</p>
    </div>
  );
}

export default AttackCard;
