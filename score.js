// Scoring rules. Same logic as the workbook, with no page code, so it can be checked on its own.
(function (root) {
  const r6 = n => Math.round(n * 1e6) / 1e6;

  // BCG: growth against the Indian market x estimated openings
  function position(role, rules) {
    if (role.growth === null) return 'No growth data';
    const ahead = role.growth >= rules['Growth line (vs market)'];
    const many = role.openings >= rules['Openings line'];
    if (ahead) return many ? 'Star' : 'Rising Bet';
    return many ? 'Steady Earner' : 'Specialise';
  }

  // Ansoff: same or new field x current or new skills
  function move(from, to, data) {
    const R = data.rules;
    let important = 0, largest = 0;
    const gaps = [], carry = [];
    data.skillNames.forEach((name, i) => {
      const need = to.skills[i], have = from.skills[i];
      if (need < R['Skill counts as important from']) return;
      important++;
      const diff = r6(need - have);
      largest = Math.max(largest, diff);
      if (diff >= R['A skill gap counts from']) gaps.push({ name, diff });
      else carry.push({ name, need });
    });
    const share = important ? gaps.length / important : 0;
    const bigGap = largest >= R['New skills: one big gap'];
    const newSkills = share >= R['New skills: share of gaps'] || bigGap;
    const sameField = from.field === to.field;
    const type = sameField ? (newSkills ? 'Upskill' : 'Go deeper') : (newSkills ? 'Reinvent' : 'Switch field');
    const close = !bigGap && r6(Math.abs(share - R['New skills: share of gaps'])) <= R['Close call: move within'];
    gaps.sort((a, b) => b.diff - a.diff);
    carry.sort((a, b) => b.need - a.need);
    return { to, type, share, largest, close, gaps, carry };
  }

  const api = { position, move };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Score = api;
})(this);
