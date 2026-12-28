/* Botola Pro 2027/28 — interactive fixture explorer */
(function () {
  'use strict';

  const DATA = window.BOTOLA_DATA;
  if (!DATA) return;
  const SQUADS = window.BOTOLA_SQUADS || { teams: {} };

  const matches = DATA.matches;
  const teams = DATA.teams;
  const teamByCode = Object.fromEntries(teams.map(t => [t.code, t]));
  const teamByName = Object.fromEntries(teams.map(t => [t.name, t]));
  const rounds = [...new Set(matches.map(m => m.round))].sort((a, b) => a - b);
  const roundMeta = {};
  rounds.forEach(r => {
    const list = matches.filter(m => m.round === r);
    roundMeta[r] = {
      first: list[0].date,
      last: list[list.length - 1].date,
      dates: [...new Set(list.map(m => m.date))],
      caf: list.some(m => m.cafNote && m.cafNote.startsWith('Botola placed')),
      simultaneous: list.every(m => m.kickoff === '18:00' && m.date === list[0].date),
    };
  });

  const state = {
    round: 'all',
    club: 'all',
    day: 'all',
    query: '',
    view: 'cards',
    clubComp: 'all',
    collapsed: new Set(),
  };

  const $ = sel => document.querySelector(sel);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const parse = iso => new Date(iso + 'T12:00:00');
  const fmt = (iso, opts) => new Intl.DateTimeFormat('en-GB', opts).format(parse(iso));
  const shortDate = iso => fmt(iso, { day: 'numeric', month: 'short' });
  const longDate = iso => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const monthYear = iso => fmt(iso, { month: 'short', year: 'numeric' });
  const rNum = r => 'R' + String(r).padStart(2, '0');

  function dateRange(a, b) {
    if (a === b) return fmt(a, { day: 'numeric', month: 'short', year: 'numeric' });
    const da = parse(a), db = parse(b);
    if (da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear()) {
      return `${da.getDate()}–${db.getDate()} ${fmt(b, { month: 'long', year: 'numeric' })}`;
    }
    return `${fmt(a, { day: 'numeric', month: 'short', year: 'numeric' })} – ${fmt(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }

  function compClass(comp) {
    if (comp === 'CAF Champions League') return 'caf-ucl';
    if (comp === 'CAF Confederation Cup') return 'caf-cup';
    return '';
  }

  function monogram(code, comp) {
    const team = teamByCode[code];
    return `<span class="monogram ${compClass(team ? team.competition : '')}" title="${esc(team ? team.name : code)}">${esc(code)}</span>`;
  }

  function clubBadge(code, comp) {
    const team = teamByCode[code];
    if (!team || !team.logo) return monogram(code, comp);
    const cls = compClass(team.competition);
    return `<span class="club-logo ${cls}" title="${esc(team.name)}" data-comp-class="${esc(cls)}">
      <img src="${esc(team.logo)}" alt="${esc(team.name)} crest" data-fallback="${esc(code)}" loading="lazy" decoding="async">
    </span>`;
  }

  const iconPin = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true"><path d="M8 14s5-4.2 5-8a5 5 0 1 0-10 0c0 3.8 5 8 5 8Z" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="6" r="1.7" stroke="currentColor" stroke-width="1.3"/></svg>`;
  const iconWhistle = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true"><circle cx="6.5" cy="8" r="3.5" stroke="currentColor" stroke-width="1.3"/><path d="M10 8h4M12 8v2.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="6.5" cy="8" r="1" fill="currentColor"/></svg>`;

  /* ---------------- HERO ---------------- */
  function renderHero() {
    const m = matches[0];
    const hTeam = teamByName[m.home];
    const aTeam = teamByName[m.away];
    $('#spotlight').innerHTML = `
      <div class="spotlight-top">
        <img class="spotlight-league" src="${esc(DATA.meta.leagueLogo)}" alt="Botola Pro logo" onerror="this.remove()">
        <span class="spotlight-label">OPENING MATCHDAY · ROUND 01</span>
        <span class="spotlight-date">${esc(longDate(m.date))}</span>
      </div>
      <div class="spotlight-body">
        <div class="spot-team">
          ${clubBadge(m.homeCode, hTeam.competition)}
          <div><strong>${esc(m.home)}</strong><span>Home</span></div>
        </div>
        <div class="spot-vs"><em>VS</em><b>${esc(m.kickoff)}</b></div>
        <div class="spot-team">
          ${clubBadge(m.awayCode, aTeam.competition)}
          <div><strong>${esc(m.away)}</strong><span>Away</span></div>
        </div>
      </div>
      <div class="spotlight-foot">
        <div>${iconPin}<span><strong>${esc(m.stadium)}</strong> · ${esc(m.city)}</span></div>
        <div>${iconWhistle}<span>Referee (proposed): <strong>${esc(m.referee)}</strong></span></div>
      </div>`;

    const stats = [
      { num: '16', label: 'Clubs', sub: 'Full Botola Pro line-up' },
      { num: '30', label: 'Rounds', sub: '8 matches per round' },
      { num: '240', label: 'Fixtures', sub: '15 home / 15 away each' },
      { num: '13 Aug', small: '’27', label: 'Season span', sub: 'Opening → 13 May ’28' },
    ];
    $('#statsStrip').innerHTML = stats.map(s => `
      <div class="stat-card">
        <div class="stat-num">${esc(s.num)}${s.small ? `<small>${esc(s.small)}</small>` : ''}</div>
        <div class="stat-label">${esc(s.label)}</div>
        <div class="stat-sub">${esc(s.sub)}</div>
      </div>`).join('');

    $('#headAside').innerHTML = `<strong>13 AUG 2027 → 13 MAY 2028</strong>Proposed season window`;
    $('#footerMeta').textContent = `Source workbook: ${DATA.meta.sourceFile}`;
  }

  /* ---------------- CONTROLS ---------------- */
  function renderControls() {
    $('#roundSelect').innerHTML = `<option value="all">All 30 rounds</option>` + rounds.map(r =>
      `<option value="${r}">Round ${String(r).padStart(2, '0')} · ${shortDate(roundMeta[r].first)}</option>`).join('');

    $('#clubSelect').innerHTML = `<option value="all">All 16 clubs</option>` +
      teams.map(t => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('');

    // FIFA break dividers between rounds
    const fifa = DATA.cafCalendar.filter(c => c.category === 'FIFA International Window');
    let strip = `<button type="button" class="round-chip ${state.round === 'all' ? 'active' : ''}" data-round="all" role="tab" aria-selected="${state.round === 'all'}">
        <span class="r-num">ALL</span><span class="r-date">30 rounds</span><span class="r-flags"></span>
      </button>`;
    rounds.forEach(r => {
      if (r > 1) {
        const prevEnd = roundMeta[r - 1].last, nextStart = roundMeta[r].first;
        const br = fifa.find(w => w.start >= prevEnd && w.end <= nextStart);
        if (br) strip += `<span class="break-chip" title="${esc(br.event)}: ${dateRange(br.start, br.end)}">FIFA break</span>`;
      }
      const meta = roundMeta[r];
      const flags = `${meta.caf ? '<i class="caf"></i>' : ''}${meta.simultaneous ? '<i class="sim"></i>' : ''}`;
      strip += `<button type="button" class="round-chip ${String(state.round) === String(r) ? 'active' : ''}" data-round="${r}" role="tab" aria-selected="${String(state.round) === String(r)}"
          title="Round ${r}: ${dateRange(meta.first, meta.last)}">
          <span class="r-num">${rNum(r)}</span><span class="r-date">${shortDate(meta.first)}</span><span class="r-flags">${flags}</span>
        </button>`;
    });
    $('#roundStrip').innerHTML = strip;
  }

  function syncControls() {
    $('#roundSelect').value = String(state.round);
    $('#clubSelect').value = state.club;
    $('#searchInput').value = state.query;
    $('#dayFilter').querySelectorAll('.seg').forEach(b => b.classList.toggle('active', b.dataset.day === state.day));
    $('#viewToggle').querySelectorAll('.seg').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    $('#roundStrip').querySelectorAll('.round-chip').forEach(b => {
      const active = b.dataset.round === String(state.round);
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active);
    });
  }

  function setRound(value, scroll) {
    state.round = String(value);
    state.collapsed.clear();
    syncControls();
    renderSchedule();
    const active = $('#roundStrip .round-chip.active');
    if (active) active.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    if (scroll) {
      const top = $('#schedule').getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > top + 520) window.scrollTo({ top: top - 20, behavior: 'smooth' });
    }
  }

  /* ---------------- SCHEDULE ---------------- */
  function filterMatches() {
    const q = state.query.trim().toLowerCase();
    return matches.filter(m => {
      if (state.round !== 'all' && m.round !== Number(state.round)) return false;
      if (state.club !== 'all' && m.home !== state.club && m.away !== state.club) return false;
      if (state.day !== 'all' && m.day !== state.day) return false;
      if (q) {
        const hay = `${m.home} ${m.away} ${m.stadium} ${m.city} ${m.referee} ${m.day} ${m.kickoff} round ${m.round}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function matchOptions(m) {
    return `<select class="match-option" data-sheet="${esc(m.homeCode)}|${esc(m.awayCode)}|${m.round}" aria-label="Team sheet options for ${esc(m.home)} vs ${esc(m.away)}">
      <option value="">Match options…</option>
      <option value="xi">Lineups · formation · coach</option>
      <option value="squads">Players &amp; coach</option>
    </select>`;
  }

  function matchCard(m) {
    const hTeam = teamByName[m.home], aTeam = teamByName[m.away];
    const hHi = state.club === m.home, aHi = state.club === m.away;
    const isCaf = m.cafNote && m.cafNote.startsWith('Botola placed');
    const isSim = m.cafNote && m.cafNote.startsWith('All 8 matches');
    const noteText = isSim ? 'All 8 matches in this round kick off simultaneously — Saturday 18:00.' : m.cafNote;
    return `
      <article class="match-card ${hHi || aHi ? 'club-match' : ''}">
        <div class="match-card-top">
          <span class="kick-time">${esc(m.kickoff)}</span>
          <span class="day-pill">${esc(m.day.slice(0, 3))}</span>
          <span class="card-flags">${isCaf ? '<i class="mini-flag caf" title="CAF rest planning"></i>' : ''}${isSim ? '<i class="mini-flag sim" title="Simultaneous kick-off"></i>' : ''}</span>
        </div>
        <div class="match-teams">
          <div class="team-side home ${hHi ? 'highlight' : ''}">
            ${clubBadge(m.homeCode, hTeam.competition)}
            <span class="team-name" title="${esc(m.home)}">${esc(m.home)}</span>
          </div>
          <span class="vs-badge"><span>VS</span></span>
          <div class="team-side away ${aHi ? 'highlight' : ''}">
            ${clubBadge(m.awayCode, aTeam.competition)}
            <span class="team-name" title="${esc(m.away)}">${esc(m.away)}</span>
          </div>
        </div>
        <div class="match-meta">
          <div>${iconPin}<span title="${esc(m.stadium)} · ${esc(m.city)}">${esc(m.stadium)} · ${esc(m.city)}</span></div>
          <div>${iconWhistle}<span>Ref: ${esc(m.referee)}</span></div>
        </div>
        ${noteText ? `<div class="match-note ${isSim ? 'sim' : ''}">${esc(noteText)}</div>` : ''}
        <div class="match-option-row">${matchOptions(m)}</div>
      </article>`;
  }

  function tableRow(m) {
    const hHi = state.club === m.home, aHi = state.club === m.away;
    const isCaf = m.cafNote && m.cafNote.startsWith('Botola placed');
    const isSim = m.cafNote && m.cafNote.startsWith('All 8 matches');
    return `<tr class="${hHi || aHi ? 'club-match' : ''}">
      <td>${esc(shortDate(m.date))} <span style="color:var(--muted-2)">${esc(m.day.slice(0, 3))}</span></td>
      <td class="t-time">${esc(m.kickoff)}</td>
      <td><div class="t-home">${clubBadge(m.homeCode, teamByName[m.home].competition)}<span class="t-team ${hHi ? 'b' : ''}">${esc(m.home)}</span></div></td>
      <td><div class="t-away">${clubBadge(m.awayCode, teamByName[m.away].competition)}<span class="t-team ${aHi ? 'b' : ''}">${esc(m.away)}</span></div></td>
      <td>${esc(m.stadium)} <span style="color:var(--muted-2)">· ${esc(m.city)}</span></td>
      <td>${esc(m.referee)}${isCaf ? '<i class="mini-flag caf t-flag" title="CAF rest planning"></i>' : ''}${isSim ? '<i class="mini-flag sim t-flag" title="Simultaneous kick-off"></i>' : ''}</td>
      <td>${matchOptions(m)}</td>
    </tr>`;
  }

  function renderSchedule() {
    const list = filterMatches();
    const grouped = new Map();
    list.forEach(m => {
      if (!grouped.has(m.round)) grouped.set(m.round, []);
      grouped.get(m.round).push(m);
    });

    const count = $('#resultCount');
    const shownRounds = [...grouped.keys()];
    const collapsedShown = shownRounds.filter(r => state.collapsed.has(r)).length;
    count.innerHTML = `Showing <strong>${list.length}</strong> of <strong>${matches.length}</strong> fixtures across <strong>${shownRounds.length}</strong> ${shownRounds.length === 1 ? 'round' : 'rounds'}`;
    $('#expandToggle').textContent = collapsedShown >= shownRounds.length && shownRounds.length > 0 ? 'Expand all rounds' : 'Collapse all rounds';
    $('#expandToggle').style.display = shownRounds.length ? '' : 'none';

    if (!list.length) {
      $('#scheduleOutput').innerHTML = `<div class="empty-state"><h3>No fixtures match your filters</h3><p>Try a different club, round or search term — or reset the filters above.</p></div>`;
      return;
    }

    let html = '';
    for (const [r, rMatches] of grouped) {
      const meta = roundMeta[r];
      const tags = [];
      if (r === 1) tags.push('<span class="tag tag-violet">Season opener</span>');
      if (r === 30) tags.push('<span class="tag tag-violet">Final matchday</span>');
      if (meta.caf) tags.push('<span class="tag tag-gold">CAF rest window</span>');
      if (meta.simultaneous) tags.push('<span class="tag tag-pink">Simultaneous 18:00</span>');
      const collapsed = state.collapsed.has(r);

      // group by date preserving chronological order
      const byDate = new Map();
      rMatches.forEach(m => {
        if (!byDate.has(m.date)) byDate.set(m.date, []);
        byDate.get(m.date).push(m);
      });

      let body = '';
      for (const [date, dMatches] of byDate) {
        if (state.view === 'table') {
          body += `<div class="date-group">
            <div class="date-heading">${esc(longDate(date))} <span>${dMatches.length} ${dMatches.length === 1 ? 'match' : 'matches'}</span></div>
            <div class="fixture-table-wrap"><table class="fixture-table">
              <thead><tr><th>Date</th><th>KO</th><th>Home</th><th>Away</th><th>Stadium / City</th><th>Referee (proposed)</th><th>Team sheets</th></tr></thead>
              <tbody>${dMatches.map(tableRow).join('')}</tbody>
            </table></div>
          </div>`;
        } else {
          body += `<div class="date-group">
            <div class="date-heading">${esc(longDate(date))} <span>${dMatches.length} ${dMatches.length === 1 ? 'match' : 'matches'}</span></div>
            <div class="matches-grid">${dMatches.map(matchCard).join('')}</div>
          </div>`;
        }
      }

      html += `<section class="round-section ${collapsed ? 'collapsed' : ''}" id="round-${r}">
        <button type="button" class="round-header" data-toggle-round="${r}" aria-expanded="${!collapsed}">
          <span class="round-number">${rNum(r)}</span>
          <span class="round-title">Round ${r}</span>
          <span class="round-range">${esc(dateRange(meta.first, meta.last))} · ${rMatches.length} fixtures</span>
          <span class="round-tags">${tags.join('')}<span class="chevron">▾</span></span>
        </button>
        <div class="round-body">${body}</div>
      </section>`;
    }
    $('#scheduleOutput').innerHTML = html;
  }

  /* ---------------- CLASSEMENT ---------------- */
  const STORAGE_KEY = 'botola-2027-28-results';
  let savedResults = {};
  try { savedResults = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (_) { savedResults = {}; }
  const tableState = { sort: 'pts', dir: -1, resultRound: 1 };
  const resultKey = m => `${m.round}-${m.home}|${m.away}`;

  function getScore(m) {
    const s = savedResults[resultKey(m)];
    return Array.isArray(s) && s.length === 2 && Number.isInteger(s[0]) && Number.isInteger(s[1]) ? s : null;
  }

  function saveResults() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(savedResults)); } catch (_) {}
  }

  function computeStandings() {
    const table = Object.fromEntries(teams.map(t => [t.name, { team: t, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0 }]));
    matches.forEach(m => {
      const s = getScore(m);
      if (!s) return;
      const h = table[m.home], a = table[m.away];
      h.p++; a.p++;
      h.gf += s[0]; h.ga += s[1];
      a.gf += s[1]; a.ga += s[0];
      if (s[0] > s[1]) { h.w++; a.l++; h.pts += 3; }
      else if (s[0] < s[1]) { a.w++; h.l++; a.pts += 3; }
      else { h.d++; a.d++; h.pts++; a.pts++; }
    });
    Object.values(table).forEach(r => { r.gd = r.gf - r.ga; });
    return Object.values(table);
  }

  function renderStandings() {
    const key = tableState.sort, dir = tableState.dir;
    const rows = computeStandings().sort((a, b) => {
      if (key === 'name') return a.team.name.localeCompare(b.team.name, 'fr') * dir;
      if (a[key] !== b[key]) return (a[key] - b[key]) * dir;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return a.team.name.localeCompare(b.team.name, 'fr');
    });
    const played = Object.keys(savedResults).filter(k => Array.isArray(savedResults[k]) && savedResults[k].length === 2).length;

    $('#standingsBody').innerHTML = rows.map((r, i) => {
      const pos = i + 1;
      const zone = pos <= 2 ? 'zone-ucl' : pos <= 4 ? 'zone-cup' : pos === 13 || pos === 14 ? 'zone-playoff' : pos >= 15 ? 'zone-rel' : '';
      const gd = r.gd > 0 ? `+${r.gd}` : String(r.gd);
      return `<tr class="${zone}">
        <td><span class="pos-num">${pos}</span></td>
        <td class="col-club"><div class="standings-club">${clubBadge(r.team.code, r.team.competition)}<span>${esc(r.team.name)}</span></div></td>
        <td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf}</td><td>${r.ga}</td>
        <td class="${r.gd > 0 ? 'gd-pos' : r.gd < 0 ? 'gd-neg' : ''}">${gd}</td>
        <td class="col-pts"><strong>${r.pts}</strong></td>
      </tr>`;
    }).join('');

    document.querySelectorAll('.standings-table th.sortable').forEach(th => {
      const active = th.dataset.sort === key;
      th.classList.toggle('sorted', active);
      th.querySelector('i').textContent = active ? (dir === -1 ? '↓' : '↑') : '↕';
    });
    $('#tableMode').textContent = played === 0 ? 'Pre-season table' : `${played} result${played === 1 ? '' : 's'} entered`;
    $('#classementStatus').innerHTML = `<strong>${played} / ${matches.length}</strong>Results entered`;
    $('#resultsProgress').textContent = `${played} / ${matches.length}`;
    $('#resultsProgressBar').style.width = `${(played / matches.length) * 100}%`;
  }

  function renderResultRound() {
    const r = tableState.resultRound;
    $('#resultsRoundSelect').value = String(r);
    $('#resultsList').innerHTML = matches.filter(m => m.round === r).map(m => {
      const s = getScore(m), key = resultKey(m);
      return `<div class="result-row ${s ? 'entered' : ''}">
        <div class="result-team home">${clubBadge(m.homeCode, teamByName[m.home].competition)}<span title="${esc(m.home)}">${esc(m.home)}</span></div>
        <div class="score-inputs">
          <input type="number" min="0" max="99" inputmode="numeric" aria-label="${esc(m.home)} goals" data-key="${esc(key)}" value="${s ? s[0] : ''}" placeholder="–">
          <em>:</em>
          <input type="number" min="0" max="99" inputmode="numeric" aria-label="${esc(m.away)} goals" data-key="${esc(key)}" value="${s ? s[1] : ''}" placeholder="–">
        </div>
        <div class="result-team away">${clubBadge(m.awayCode, teamByName[m.away].competition)}<span title="${esc(m.away)}">${esc(m.away)}</span></div>
      </div>`;
    }).join('');
  }

  /* ---------------- CALENDAR ---------------- */
  function renderCalendar() {
    $('#cafCount').textContent = `${DATA.cafCalendar.length} windows`;
    const pillClass = cat => cat === 'FIFA International Window' ? 'pill-fifa' : cat === 'AFCON' ? 'pill-afcon' : 'pill-caf';
    $('#cafTimeline').innerHTML = DATA.cafCalendar.map(c => {
      const catClass = c.category === 'FIFA International Window' ? 'cat-fifa' : c.category === 'AFCON' ? 'cat-afcon' : 'cat-caf';
      const dateLabel = c.start === c.end ? shortDate(c.start) : `${shortDate(c.start)} – ${shortDate(c.end)}`;
      return `<article class="timeline-item ${catClass}">
        <div class="t-date">${esc(dateLabel)}<small>${esc(monthYear(c.end))}</small></div>
        <div class="t-body">
          <h4>${esc(c.event)}</h4>
          ${c.note ? `<p>${esc(c.note)}</p>` : ''}
          <div class="t-meta">
            <span class="pill ${pillClass(c.category)}">${esc(c.category)}</span>
            ${c.status ? `<span style="font-size:10.5px;color:var(--muted-2)">${esc(c.status)}</span>` : ''}
            ${c.source ? `<a class="t-source" href="${esc(c.source)}" target="_blank" rel="noopener noreferrer" title="${esc(c.source)}">CAF calendar ↗</a>` : ''}
          </div>
        </div>
      </article>`;
    }).join('');

    $('#cupList').innerHTML = DATA.nationalCup.map(c => `
      <div class="cup-item">
        <div class="cup-date">${shortDate(c.date)}<small>${esc(c.day)} · ${esc(c.kickoff)}</small></div>
        <div class="cup-info"><strong>${esc(c.stage)}</strong><span>${esc(c.note)}</span></div>
      </div>`).join('');

    $('#kickoffList').innerHTML = DATA.meta.kickoffPattern.map(k => `
      <div class="kickoff-row">
        <div><strong>${esc(k.day)}</strong><small>${esc(k.use)}</small></div>
        <span class="k-time">${esc(k.time)}</span>
      </div>`).join('');
  }

  /* ---------------- CLUBS ---------------- */
  function renderClubs() {
    const groups = [
      { key: 'all', label: 'All 16 clubs', test: () => true },
      { key: 'CAF Champions League', label: 'Champions League', test: t => t.competition === 'CAF Champions League' },
      { key: 'CAF Confederation Cup', label: 'Confederation Cup', test: t => t.competition === 'CAF Confederation Cup' },
      { key: 'Botola Pro', label: 'Domestic only', test: t => t.competition === 'Botola Pro' },
    ];
    $('#clubCompetitionFilter').innerHTML = groups.map(g =>
      `<button type="button" class="pill-btn ${state.clubComp === g.key ? 'active' : ''}" data-comp="${esc(g.key)}">${esc(g.label)}</button>`).join('');

    const visible = teams.filter(groups.find(g => g.key === state.clubComp).test);
    $('#clubsGrid').innerHTML = visible.map(t => {
      const compLabel = t.competition === 'CAF Champions League' ? 'CAF Champions League'
        : t.competition === 'CAF Confederation Cup' ? 'CAF Confederation Cup' : 'Botola Pro';
      const compClass = t.competition === 'CAF Champions League' ? 'ucl' : t.competition === 'CAF Confederation Cup' ? 'cup' : 'dom';
      const accent = compClass === 'ucl' ? 'caf-ucl' : compClass === 'cup' ? 'caf-cup' : '';
      return `<article class="club-card ${accent}">
        <div class="club-top">
          ${clubBadge(t.code, t.competition)}
          <div><div class="club-name">${esc(t.name)}</div><div class="club-city">${esc(t.city)}</div></div>
        </div>
        <div class="club-venue"><span>Planning home stadium</span><strong>${esc(t.stadium)}</strong></div>
        <div class="club-note">${esc(t.note)}</div>
        <div class="club-bottom">
          <span class="club-comp ${compClass}">${esc(compLabel)}</span>
          <button type="button" class="club-link" data-club-fixtures="${esc(t.name)}">Fixtures →</button>
        </div>
      </article>`;
    }).join('');
  }

  /* ---------------- OFFICIALS ---------------- */
  function renderOfficials() {
    $('#refereeGrid').innerHTML = DATA.referees.map((name, i) => `
      <div class="referee-chip"><i>${String(i + 1).padStart(2, '0')}</i><span>${esc(name)}</span></div>`).join('');
  }

  /* ---------------- NOTES ---------------- */
  function renderNotes() {
    const notes = DATA.notes.filter(n => n.topic !== 'Sources');
    $('#notesGrid').innerHTML = notes.map(n => `
      <article class="note-card ${n.topic === 'STATUS' ? 'status' : ''}">
        <div class="note-topic">${esc(n.topic)}</div>
        <div class="note-details">${esc(n.details)}</div>
      </article>`).join('');
    const sources = DATA.notes.filter(n => n.topic === 'Sources').map(n => n.details);
    $('#sourcesPanel').innerHTML = `<h3>Source References</h3><div class="source-list"><ul>${
      sources.map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a></li>`).join('')
    }</ul></div>`;
  }


  /* ---------------- MATCH TEAM SHEETS ---------------- */
  let currentSheet = null;
  const shortName = name => {
    const parts = String(name || '').trim().split(/\s+/);
    return parts.length > 1 ? parts.slice(-1)[0] : String(name || '');
  };

  function teamSheetHtml(code, tab) {
    const s = SQUADS.teams[code];
    const team = teamByCode[code];
    if (!s) return `<div class="sheet-team"><p class="squad-note">Squad data unavailable for this club.</p></div>`;
    const head = `<div class="sheet-club-head">${clubBadge(code, team ? team.competition : '')}
      <div><strong>${esc(team ? team.name : s.club)}</strong><small>${esc(s.club)} · ${s.playerCount} listed players</small></div></div>`;
    const coach = `<div class="sheet-coach"><span>Head coach</span><strong>${esc(s.coach || '—')}</strong></div>`;

    if (tab === 'xi') {
      const markers = s.xi.map(p => `<div class="pitch-player line-${esc(p.line)}" title="${esc((p.no ? '#' + p.no + ' ' : '') + p.name)} · ${esc(p.pos === 'TBD' ? p.role : p.pos)}">
        <span class="pitch-dot">${esc(p.no || '–')}</span><span class="pitch-label">${esc(shortName(p.name))}</span>
      </div>`).join('');
      const rows = s.xi.map(p => `<div class="xi-row"><b>${esc(p.no || '–')}</b><span>${esc(p.name)}</span>
        <span class="pos-tag ${p.verified ? '' : 'tbd'}">${esc(p.pos === 'TBD' ? p.role.slice(0, 3).toUpperCase() : p.pos)}</span></div>`).join('');
      return `<div class="sheet-team">${head}${coach}
        <div class="sheet-formation"><b>${esc(s.formation)}</b><em>Projected XI · illustrative</em></div>
        <div class="pitch">${markers}</div>
        <div class="xi-list">${rows}</div>
        ${s.notes ? `<div class="squad-note">${esc(s.notes)}</div>` : ''}
      </div>`;
    }

    const groups = ['Goalkeeper', 'Defender', 'Midfielder', 'Attacker'];
    const list = groups.map(role => {
      const ps = s.players.filter(p => p.role === role);
      if (!ps.length) return '';
      return `<div class="squad-group-title">${role}s (${ps.length})</div>` + ps.map(p =>
        `<div class="squad-row"><b>${esc(p.no || '–')}</b><span>${esc(p.name)}</span>
          <span class="pos-tag ${p.verified ? '' : 'tbd'}">${esc(p.pos)}</span></div>`).join('');
    }).join('');
    const verified = s.players.filter(p => p.verified).length;
    return `<div class="sheet-team">${head}${coach}${list}
      <div class="squad-note">${verified} of ${s.playerCount} players have a verified detailed position code; "TBD" keeps the published broad squad role.</div>
    </div>`;
  }

  function setSheetTab(tab) {
    if (!currentSheet) return;
    currentSheet.tab = tab;
    document.querySelectorAll('#modalTabs button').forEach(b =>
      b.classList.toggle('active', b.dataset.sheetTab === tab));
    $('#modalBody').innerHTML = `<div class="sheet-grid">${
      teamSheetHtml(currentSheet.m.homeCode, tab)}${teamSheetHtml(currentSheet.m.awayCode, tab)}</div>`;
  }

  function openMatchSheet(key, tab) {
    const m = matches.find(x => `${x.homeCode}|${x.awayCode}|${x.round}` === key);
    if (!m) return;
    currentSheet = { m, tab };
    $('#modalHead').innerHTML = `
      <button type="button" class="modal-close" aria-label="Close team sheets">×</button>
      <div class="modal-kicker" id="modalTitle">ROUND ${rNum(m.round)} · ${esc(longDate(m.date))} · ${esc(m.kickoff)}</div>
      <div class="modal-title">${clubBadge(m.homeCode, teamByName[m.home].competition)}<span>${esc(m.home)}</span>
        <span class="vs-mini">VS</span><span>${esc(m.away)}</span>${clubBadge(m.awayCode, teamByName[m.away].competition)}</div>
      <div class="modal-sub"><span>${iconPin} ${esc(m.stadium)} · ${esc(m.city)}</span><span>${iconWhistle} Ref: ${esc(m.referee)}</span></div>`;
    const meta = SQUADS.meta || {};
    $('#modalFoot').innerHTML = `Coaches &amp; squads from ${esc(meta.sourceFile || '2026/27 club directory')} (${esc(meta.snapshot || '2026/27 snapshot')}, ${meta.players || 0} players). Projected XI and formations are illustrative planning views from published squad roles and verified position codes — not official 2027/28 match sheets.`;
    setSheetTab(tab === 'squads' ? 'squads' : 'xi');
    $('#matchModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeMatchSheet() {
    $('#matchModal').hidden = true;
    document.body.style.overflow = '';
    currentSheet = null;
  }

  /* ---------------- EVENTS ---------------- */
  function bindEvents() {
    // Any match: select lineups / player & coach sheet
    $('#scheduleOutput').addEventListener('change', e => {
      const sel = e.target.closest('.match-option');
      if (!sel || !sel.value) return;
      openMatchSheet(sel.dataset.sheet, sel.value);
      sel.value = '';
    });
    $('#modalTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-sheet-tab]');
      if (btn) setSheetTab(btn.dataset.sheetTab);
    });
    $('#modalHead').addEventListener('click', e => {
      if (e.target.closest('.modal-close')) closeMatchSheet();
    });
    $('#matchModal').addEventListener('click', e => {
      if (e.target.id === 'matchModal') closeMatchSheet();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && currentSheet) closeMatchSheet();
    });

    // If a club logo cannot load, fall back to its code monogram
    document.addEventListener('error', e => {
      const img = e.target;
      if (img && img.tagName === 'IMG' && img.dataset.fallback && img.parentElement) {
        const span = document.createElement('span');
        span.className = 'monogram ' + (img.dataset.compClass || '');
        span.textContent = img.dataset.fallback;
        span.title = img.alt;
        img.parentElement.replaceWith(span);
      }
    }, true);

    $('#roundSelect').addEventListener('change', e => setRound(e.target.value, true));
    $('#clubSelect').addEventListener('change', e => { state.club = e.target.value; renderSchedule(); });
    $('#searchInput').addEventListener('input', e => { state.query = e.target.value; renderSchedule(); });

    $('#prevRound').addEventListener('click', () => {
      setRound(state.round === 'all' ? 1 : Math.max(1, Number(state.round) - 1), true);
    });
    $('#nextRound').addEventListener('click', () => {
      setRound(state.round === 'all' ? 1 : Math.min(30, Number(state.round) + 1), true);
    });

    $('#roundStrip').addEventListener('click', e => {
      const chip = e.target.closest('.round-chip');
      if (chip) setRound(chip.dataset.round, true);
    });

    $('#dayFilter').addEventListener('click', e => {
      const btn = e.target.closest('.seg');
      if (!btn) return;
      state.day = btn.dataset.day;
      syncControls(); renderSchedule();
    });

    $('#viewToggle').addEventListener('click', e => {
      const btn = e.target.closest('.seg');
      if (!btn) return;
      state.view = btn.dataset.view;
      syncControls(); renderSchedule();
    });

    $('#scheduleOutput').addEventListener('click', e => {
      const header = e.target.closest('[data-toggle-round]');
      if (!header) return;
      const r = Number(header.dataset.toggleRound);
      if (state.collapsed.has(r)) state.collapsed.delete(r); else state.collapsed.add(r);
      renderSchedule();
    });

    $('#expandToggle').addEventListener('click', () => {
      const shown = [...new Set(filterMatches().map(m => m.round))];
      const collapsedShown = shown.filter(r => state.collapsed.has(r)).length;
      if (collapsedShown >= shown.length) shown.forEach(r => state.collapsed.delete(r));
      else shown.forEach(r => state.collapsed.add(r));
      renderSchedule();
    });

    $('#resetFilters').addEventListener('click', () => {
      state.round = 'all'; state.club = 'all'; state.day = 'all'; state.query = '';
      state.collapsed.clear();
      syncControls(); renderSchedule();
    });

    $('#clubCompetitionFilter').addEventListener('click', e => {
      const btn = e.target.closest('[data-comp]');
      if (!btn) return;
      state.clubComp = btn.dataset.comp;
      renderClubs();
    });

    $('#clubsGrid').addEventListener('click', e => {
      const btn = e.target.closest('[data-club-fixtures]');
      if (!btn) return;
      state.club = btn.dataset.clubFixtures;
      state.round = 'all';
      syncControls(); renderSchedule();
      $('#schedule').scrollIntoView({ behavior: 'smooth' });
    });

    // Classement: score entry, sorting and round selection
    $('#resultsRoundSelect').innerHTML = rounds.map(r =>
      `<option value="${r}">Round ${String(r).padStart(2, '0')} · ${shortDate(roundMeta[r].first)}</option>`).join('');
    $('#prevResultRound').addEventListener('click', () => {
      tableState.resultRound = Math.max(1, tableState.resultRound - 1);
      renderResultRound();
    });
    $('#nextResultRound').addEventListener('click', () => {
      tableState.resultRound = Math.min(30, tableState.resultRound + 1);
      renderResultRound();
    });
    $('#resultsRoundSelect').addEventListener('change', e => {
      tableState.resultRound = Number(e.target.value);
      renderResultRound();
    });
    $('#resultsList').addEventListener('input', e => {
      const input = e.target.closest('input[data-key]');
      if (!input) return;
      const row = input.closest('.result-row');
      const ins = [...row.querySelectorAll('input')];
      const a = ins[0].value.trim(), b = ins[1].value.trim();
      const key = input.dataset.key;
      if (a !== '' && b !== '' && Number.isInteger(+a) && Number.isInteger(+b) && +a >= 0 && +b >= 0) {
        savedResults[key] = [Math.min(99, +a), Math.min(99, +b)];
      } else {
        delete savedResults[key];
      }
      saveResults();
      row.classList.toggle('entered', !!savedResults[key]);
      renderStandings();
    });
    $('.standings-table thead').addEventListener('click', e => {
      const th = e.target.closest('th.sortable');
      if (!th) return;
      const key = th.dataset.sort;
      tableState.dir = key === tableState.sort ? -tableState.dir : (key === 'name' ? 1 : -1);
      tableState.sort = key;
      renderStandings();
    });
    $('#clearResults').addEventListener('click', () => {
      savedResults = {};
      saveResults();
      renderStandings();
      renderResultRound();
    });

    // Mobile nav
    const toggle = $('#menuToggle'), nav = $('#navLinks');
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', e => {
      if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });

    // Arrow key round stepping
    document.addEventListener('keydown', e => {
      if (state.round === 'all') return;
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowLeft') setRound(Math.max(1, Number(state.round) - 1), true);
      if (e.key === 'ArrowRight') setRound(Math.min(30, Number(state.round) + 1), true);
    });

    // Scroll state + active nav
    const header = $('#siteHeader');
    window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 20), { passive: true });
    const sections = [...document.querySelectorAll('main section[id]')];
    const navLinks = [...document.querySelectorAll('.nav-links a')];
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      sections.forEach(s => obs.observe(s));
    }
  }

  renderHero();
  renderControls();
  renderStandings();
  renderResultRound();
  renderCalendar();
  renderClubs();
  renderOfficials();
  renderNotes();
  bindEvents();
  syncControls();
  renderSchedule();
})();
