class AttackLog {
  constructor(attack, ip, time, source = 'IDS Sensor') {
    this.attack = attack;
    this.ip = ip;
    this.time = time;
    this.source = source;
  }
}

module.exports = AttackLog;
