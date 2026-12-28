export const schema = [
  'accounts (id, team, enabled)',
  'events (seq, minute, actor, kind, outcome, mb)',
  'permits (actor, starts, ends)'
]
export function fixture(offset = 0) {
  return `
    CREATE TABLE accounts(id TEXT PRIMARY KEY, team TEXT, enabled INTEGER);
    CREATE TABLE events(seq INTEGER PRIMARY KEY, minute INTEGER, actor TEXT, kind TEXT, outcome TEXT, mb INTEGER);
    CREATE TABLE permits(actor TEXT, starts INTEGER, ends INTEGER);
    INSERT INTO accounts VALUES ('A','Support',1),('B','Sales',1),('C','Support',0),('D','Finance',1);
    INSERT INTO events VALUES
      (1,1,'A','login','denied',0),(2,2,'D','login','ok',0),
      (3,4,'A','login','denied',0),(4,5,'B','login','denied',0),
      (5,6,'A','login','ok',0),(6,7,'A','export','ok',12),
      (7,8,'B','export','denied',0),(8,9,'D','export','ok',18),
      (9,10,'C','login','ok',0),(10,11,'C','export','ok',4),
      (11,12,'A','export','ok',8),(12,15,'B','export','ok',24);
    INSERT INTO permits VALUES ('A',8,14),('D',9,10),('B',10,15);
    ${offset ? `UPDATE events SET seq=seq+100, mb=mb*2, actor=actor||'2';
      UPDATE accounts SET id=id||'2';
      UPDATE permits SET actor=actor||'2';
      INSERT INTO events VALUES (113,13,'B2','login','denied',0),(114,14,'D2','export','ok',2);` : ''}
  `
}
export const missions = [
  ['Triage','Return seq and actor for denied login events.','Filter kind and outcome together.',
    "SELECT seq,actor FROM events WHERE kind='login' AND outcome='denied'"],
  ['Repeat denials','Return actor and denied login count for actors with at least two denied logins.','Use GROUP BY and HAVING COUNT(*).',
    "SELECT actor,count(*) FROM events WHERE kind='login' AND outcome='denied' GROUP BY actor HAVING count(*)>=2"],
  ['Transfer volume','Return actor and total MB for each actor with successful exports.','Exclude denied events before summing.',
    "SELECT actor,sum(mb) FROM events WHERE kind='export' AND outcome='ok' GROUP BY actor"],
  ['Account review','Return seq and actor for successful events belonging to currently disabled accounts.','Join events.actor to accounts.id. A current status does not prove historical status.',
    "SELECT seq,actor FROM events JOIN accounts ON actor=id WHERE enabled=0 AND outcome='ok'"],
  ['Department impact','Return team and total successful export MB per team with successful exports.','Join accounts, then group by team.',
    "SELECT team,sum(mb) FROM events JOIN accounts ON actor=id WHERE kind='export' AND outcome='ok' GROUP BY team"],
  ['Permit gaps','Return seq and actor for successful exports with no valid permit. Start is inclusive, end exclusive.','Use NOT EXISTS with actor and both time boundaries.',
    "SELECT seq,actor FROM events e WHERE kind='export' AND outcome='ok' AND NOT EXISTS (SELECT 1 FROM permits p WHERE p.actor=e.actor AND e.minute>=p.starts AND e.minute<p.ends)"],
  ['Timeline','Return each successful login seq and the earliest subsequent successful export minute for that actor. Omit logins without a later export.','Join events to itself on actor. Compare minutes and group by the login seq.',
    "SELECT a.seq,min(b.minute) FROM events a JOIN events b ON a.actor=b.actor AND b.minute>a.minute WHERE a.kind='login' AND a.outcome='ok' AND b.kind='export' AND b.outcome='ok' GROUP BY a.seq"],
  ['Handover','Return actor and total MB outside permit windows for actors with at least 10 MB of successful unpermitted exports.','Combine the permit gap filter with SUM and HAVING.',
    "SELECT actor,sum(mb) FROM events e WHERE kind='export' AND outcome='ok' AND NOT EXISTS (SELECT 1 FROM permits p WHERE p.actor=e.actor AND minute>=starts AND minute<ends) GROUP BY actor HAVING sum(mb)>=10"]
]
export function readQuery(input:string) {
  const sql=input.trim().replace(/;$/, '')
  if (sql.length>3000 || !/^(select|with)\b/i.test(sql) || sql.includes(';'))
    throw Error('Enter one SELECT or WITH query, up to 3,000 characters.')
  return 'SELECT * FROM ('+sql+'\n) LIMIT 51'
}
export function sameRows(a:unknown[][], b:unknown[][]) {
  const normalize=(rows:unknown[][])=>rows.map(row=>JSON.stringify(row)).sort()
  return JSON.stringify(normalize(a))===JSON.stringify(normalize(b))
}
