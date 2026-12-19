frappe.pages['amt-hod-v2'].on_page_load = function (wrapper) {
  const FR = {
    'Operations Dashboard': 'Tableau de bord des opérations',
    'Refresh': 'Actualiser', 'Scope': 'Périmètre', 'Year': 'Année', 'All departments': 'Tous les départements',
    'Air Freight': 'Fret aérien', 'Sea Freight': 'Fret maritime', 'Customs': 'Douane', 'Transit (all)': 'Transit (tout)',
    'Shipping': 'Shipping', 'Logistics': 'Logistique', 'LIMA Oil Base': 'LIMA Oil Base', 'PSS': 'PSS',
    'As of {d}': 'Au {d}', 'Loading…': 'Chargement…',
    'To do today': "À faire aujourd'hui",
    'New files without agent': 'Nouveaux dossiers sans agent', 'opened in the last {n} days': 'ouverts ces {n} derniers jours',
    'Active files without agent': 'Dossiers actifs sans agent', 'click to assign': 'cliquer pour affecter',
    'Active files without OT date': 'Dossiers actifs sans date OT', 'OT captured on {a} of {b}': 'OT saisi sur {a} / {b}',
    'Active files older than {n} days': 'Dossiers actifs de plus de {n} jours', 'since opening in Navision': "depuis l'ouverture dans Navision",
    'Active files': 'Dossiers actifs', 'not yet fully invoiced': 'pas encore entièrement facturés',
    'Invoiced, to close': 'Facturés, à clôturer', 'awaiting closure': 'en attente de clôture',
    'Money at risk': 'Argent à risque',
    'Outlays to re-bill': 'Débours à refacturer', 'paid by AMT, not yet billed to the client · {n} files': 'payés par AMT, pas encore refacturés au client · {n} dossiers',
    'Costs posted, nothing billed': 'Coûts passés, rien facturé', '{n} files': '{n} dossiers',
    'Invoiced files at a loss': 'Dossiers facturés à perte', 'total margin below zero · {n} files': 'marge totale négative · {n} dossiers',
    'Where the files really are': 'Où en sont réellement les dossiers',
    'Navision status × age since opening. Click a number to see the files.': "Statut Navision × âge depuis l'ouverture. Cliquez sur un nombre pour voir les dossiers.",
    'Navision status': 'Statut Navision', 'days': 'jours', 'no date': 'sans date', 'Total': 'Total',
    'My agents': 'Mes agents', 'Agent': 'Agent', 'Files': 'Dossiers', 'Oldest (days)': 'Plus ancien (jours)',
    'Older than {n} days': 'Plus de {n} jours', 'OT dates entered': 'Dates OT saisies', '(no agent)': '(sans agent)',
    'Service margin {y}': 'Marge services {y}', 'Files opened in {y}, official Navision figures (same as the DG dashboard).': "Dossiers ouverts en {y}, chiffres officiels Navision (identiques au tableau de bord DG).",
    'Service revenue': 'CA services', 'Cost of sales': 'Coût des ventes', 'Service margin': 'Marge services',
    'Outlays billed': 'Débours facturés', 'Outlays paid': 'Débours payés', 'Files opened': 'Dossiers ouverts',
    'Stage workflow (files with an OT date)': 'Workflow par étape (dossiers avec date OT)',
    'Stage': 'Étape',
    'File': 'Dossier', 'Client': 'Client', 'Type': 'Type', 'Status': 'Statut', 'Opened': 'Ouvert le', 'Age': 'Âge',
    'OT date': 'Date OT', 'Margin': 'Marge',
    '{n} files': '{n} dossiers', 'showing first {n}': '{n} premiers affichés',
    'Download Excel': 'Télécharger Excel', 'Assign selected': 'Affecter la sélection',
    'Assign to agent': 'Affecter à l\'agent', 'OT date (only where empty)': 'Date OT (seulement si vide)',
    'Select at least one file': 'Sélectionnez au moins un dossier',
    '{ok} files updated, {sk} unchanged': '{ok} dossiers mis à jour, {sk} inchangés',
    'Some files could not be updated': "Certains dossiers n'ont pas pu être mis à jour",
    'No files': 'Aucun dossier',
    'Files opened in': 'Dossiers ouverts en', 'All years': 'Toutes les années', 'Files opened in {y}': 'Dossiers ouverts en {y}',
    'Current files = opened in Navision since {d}. Older files are listed separately, to bill or close.': 'Dossiers en cours = ouverts dans Navision depuis le {d}. Les dossiers plus anciens sont listés à part, à facturer ou clôturer.',
    'Files without agent': 'Dossiers sans agent', 'Files without OT date': 'Dossiers sans date OT',
    'opened since {d} · click to assign': 'ouverts depuis le {d} · cliquer pour affecter',
    'Current files': 'Dossiers en cours', 'opened since {d}, not yet fully invoiced': 'ouverts depuis le {d}, pas encore entièrement facturés',
    'Old files to bill or close': 'Anciens dossiers à facturer ou clôturer', 'opened before {d} · {a} at stake': 'ouverts avant le {d} · {a} en jeu',
    'of {n} current Air/Sea files': 'sur {n} dossiers Aérien / Maritime en cours',
    'Where assigned files are in the workflow': 'Où en sont les dossiers affectés dans le workflow',
    'Stage recorded in ERPNext by the agents. Click a number to see the files.': "Étape enregistrée dans ERPNext par les agents. Cliquez sur un nombre pour voir les dossiers.",
    'Stage not updated': 'Étape non mise à jour', 'Navision already billing, file still in Operations': 'Navision déjà en facturation, dossier encore en Opérations',
    'Still at stage 1': 'Encore à l\'étape 1', 'Phase': 'Phase',
    'Declarations on Air/Sea files': 'Déclarations sur les dossiers Aérien / Maritime',
    'Every active Air and Sea file needs a customs declaration. Assign a customs agent to each one.': 'Chaque dossier aérien et maritime actif passe par la douane. Affectez un agent de douane à chacun.',
    'Waiting for a customs agent': "En attente d'un agent de douane", 'oldest waiting: {n} days': 'plus ancien en attente : {n} jours',
    'New, waiting': 'Nouveaux, en attente', 'With a customs agent': 'Avec un agent de douane', 'of {n} active Air/Sea files': 'sur {n} dossiers Aérien / Maritime actifs',
    'Customs agent': 'Agent de douane', 'Assign to customs agent': "Affecter à l'agent de douane",
    'Customs own files (CUI / CUE)': 'Dossiers propres à la douane (CUI / CUE)',
    'OPENATZERO': 'Ouvert, rien passé', 'OPEN': 'Ouvert', 'ADDCOST': 'Rouvert (coûts)', 'REOPENED': 'Rouvert',
    'SARS': 'SARS', 'PROFORMA': 'Proforma émise', 'PARTIAL': 'Facturé en partie', 'PARTIAL_CL': 'Clôturé en partie',
    'INVOICED': 'Facturé, à clôturer', 'OPS.CLOSIN': 'Clôture ops',
    'Opened, nothing posted': 'Ouvert, rien passé', 'Open': 'Ouvert', 'Reopened to add costs': 'Rouvert (coûts)',
    'Reopened': 'Rouvert', 'Proforma issued': 'Proforma émise', 'Partly invoiced': 'Facturé en partie',
    'Partly closed': 'Clôturé en partie', 'Invoiced, to close ': 'Facturé, à clôturer', 'Ops closing': 'Clôture ops',
  };
  const STATUS_EN = {
    OPENATZERO: 'Opened, nothing posted', OPEN: 'Open', ADDCOST: 'Reopened to add costs', REOPENED: 'Reopened',
    SARS: 'SARS', PROFORMA: 'Proforma issued', PARTIAL: 'Partly invoiced', PARTIAL_CL: 'Partly closed',
    INVOICED: 'Invoiced, to close ', 'OPS.CLOSIN': 'Ops closing',
  };
  const isFR = (frappe.boot.lang || 'en').toLowerCase().startsWith('fr');
  const T = (s, o) => {
    let x = (isFR && FR[s]) || __(s);
    if (o) Object.keys(o).forEach(k => { x = x.split('{' + k + '}').join(o[k]); });
    return x;
  };
  const E = s => frappe.utils.escape_html(s == null ? '' : String(s));
  const num = n => (Math.round(n || 0)).toLocaleString(isFR ? 'fr-FR' : 'en-US');
  const fx = n => {
    n = n || 0;
    const a = Math.abs(n);
    let s = a >= 1e9 ? (n / 1e9).toFixed(2) + (isFR ? ' Md' : ' B')
      : a >= 1e6 ? (n / 1e6).toFixed(1) + ' M'
      : a >= 1e3 ? (n / 1e3).toFixed(0) + ' k' : String(Math.round(n));
    return isFR ? s.replace('.', ',') : s;
  };
  const stLabel = s => T(STATUS_EN[s] || s);

  const page = frappe.ui.make_app_page({ parent: wrapper, title: T('Operations Dashboard'), single_column: true });
  const st = { scope: null, year: 'all', data: null, filters: false };
  $(`<style>
    .amt-hod{padding:4px 0 40px}
    .amt-hod h4{margin:26px 0 4px;font-weight:600}
    .amt-hod .amt-note{color:var(--text-muted);font-size:12px;margin-bottom:10px}
    .amt-hod .amt-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
    .amt-hod .amt-tile{border:1px solid var(--border-color);border-radius:8px;padding:12px 14px;cursor:pointer;background:var(--card-bg)}
    .amt-hod .amt-tile:hover{border-color:var(--primary)}
    .amt-hod .amt-tile .v{font-size:24px;font-weight:700;line-height:1.2}
    .amt-hod .amt-tile .l{font-weight:600;font-size:13px;margin-top:2px}
    .amt-hod .amt-tile .s{color:var(--text-muted);font-size:11px;margin-top:2px}
    .amt-hod .t-red .v{color:#c62828}.amt-hod .t-amber .v{color:#e65100}.amt-hod .t-green .v{color:#2e7d32}
    .amt-hod table.amt-t{width:100%;border-collapse:collapse;font-size:13px}
    .amt-hod table.amt-t th,.amt-hod table.amt-t td{padding:6px 8px;border-bottom:1px solid var(--border-color);text-align:right}
    .amt-hod table.amt-t th:first-child,.amt-hod table.amt-t td:first-child{text-align:left}
    .amt-hod table.amt-t th{color:var(--text-muted);font-weight:600;font-size:12px}
    .amt-hod td.c{cursor:pointer;color:var(--primary)} .amt-hod td.c:hover{text-decoration:underline}
    .amt-hod td.hot{color:#c62828;font-weight:700}
    .amt-hod .code{color:var(--text-muted);font-size:11px;margin-left:6px}
    .amt-hod tr.grp td{background:var(--subtle-fg);font-weight:600}
    .amt-dlg .amt-scroll{max-height:60vh;overflow:auto;border:1px solid var(--border-color);border-radius:6px}
    .amt-dlg table{width:100%;font-size:12px;border-collapse:collapse}
    .amt-dlg th{position:sticky;top:0;background:var(--card-bg);z-index:1}
    .amt-dlg th,.amt-dlg td{padding:5px 7px;border-bottom:1px solid var(--border-color);white-space:nowrap}
    .amt-dlg td.r,.amt-dlg th.r{text-align:right}
  </style>`).appendTo(page.main);
  const $root = $('<div class="amt-hod"></div>').appendTo(page.main);
  page.set_secondary_action(T('Refresh'), () => load());

  function load() {
    $root.html(`<div class="amt-note">${T('Loading…')}</div>`);
    frappe.call({
      method: 'amt_jobs.hod_v2.get_data',
      args: { scope: st.scope, year: st.year },
      callback: r => { st.data = r.message; st.scope = r.message.scope; setupFilters(); render(); },
    });
  }

  function scopeLabel(k) { return k === 'all' ? T('All departments') : T(st.data.labels[k] || k); }

  function setupFilters() {
    if (st.filters) return;
    st.filters = true;
    const d = st.data;
    if (d.allowed.length > 1) {
      const f = page.add_field({
        fieldtype: 'Select', fieldname: 'amt_scope', label: T('Scope'),
        options: d.allowed.map(k => ({ value: k, label: scopeLabel(k) })), default: d.scope,
        change: () => { const v = f.get_value(); if (v && v !== st.scope) { st.scope = v; load(); } },
      });
    }
    const y0 = new Date().getFullYear();
    const yf = page.add_field({
      fieldtype: 'Select', fieldname: 'amt_year', label: T('Files opened in'),
      options: [{ value: 'all', label: T('All years') }].concat([0, 1, 2, 3, 4].map(i => ({ value: String(y0 - i), label: String(y0 - i) }))),
      default: 'all',
      change: () => { const v = yf.get_value() || 'all'; if (v !== st.year) { st.year = v; load(); } },
    });
  }

  function tile(view, v, label, sub, tone, key) {
    return `<div class="amt-tile ${tone ? 't-' + tone : ''}" data-view="${view}" data-key="${E(key || '')}" data-title="${E(label)}">
      <div class="v">${v}</div><div class="l">${E(label)}</div><div class="s">${E(sub || '')}</div></div>`;
  }

  function render() {
    const d = st.data, t = d.tiles, f = d.fin.total;
    const cf = frappe.datetime.str_to_user(d.current_from);
    let h = `<div class="amt-note">${T('As of {d}', { d: frappe.datetime.str_to_user(d.as_of) })} · ${E(scopeLabel(d.scope))}${d.opened ? ' · <b>' + T('Files opened in {y}', { y: d.opened }) + '</b>' : ''} · ${T('Current files = opened in Navision since {d}. Older files are listed separately, to bill or close.', { d: cf })}</div>`;

    if (d.decl) {
      const x = d.decl;
      h += `<h4>${T('Declarations on Air/Sea files')}</h4><div class="amt-note">${T('Every active Air and Sea file needs a customs declaration. Assign a customs agent to each one.')}</div><div class="amt-tiles">`;
      h += tile('decl_wait', num(x.wait), T('Waiting for a customs agent'), T('oldest waiting: {n} days', { n: num(x.oldest_wait) }), x.wait ? 'red' : 'green');
      h += tile('decl_new', num(x.new), T('New, waiting'), T('opened in the last {n} days', { n: d.new_days }), x.new ? 'amber' : 'green');
      h += tile('decl_agent', num(x.assigned), T('With a customs agent'), T('of {n} current Air/Sea files', { n: num(x.total) }), '', '__any__');
      h += `</div>`;
      if (x.agents.length) {
        h += `<table class="amt-t" style="margin-top:10px"><tr><th>${T('Customs agent')}</th><th>${T('Files')}</th><th>${T('Oldest (days)')}</th><th>${T('Older than {n} days', { n: 30 })}</th></tr>`;
        x.agents.forEach(a => {
          const nm = a.full_name || a.agent;
          h += `<tr><td class="c" data-view="decl_agent" data-key="${E(a.agent)}" data-title="${E(nm)}">${E(nm)}</td><td>${num(a.files)}</td><td class="${a.oldest > 90 ? 'hot' : ''}">${num(a.oldest)}</td><td>${num(a.old)}</td></tr>`;
        });
        h += `</table>`;
      }
      h += `<h4 style="margin-top:34px;color:var(--text-muted)">${T('Customs own files (CUI / CUE)')}</h4>`;
    }
    h += `<h4>${T('To do today')}</h4><div class="amt-tiles">`;
    h += tile('new_no_agent', num(t.new_no_agent), T('New files without agent'), T('opened in the last {n} days', { n: d.new_days }), t.new_no_agent ? 'red' : 'green');
    h += tile('no_agent', num(t.no_agent), T('Files without agent'), T('opened since {d} · click to assign', { d: cf }), t.no_agent ? 'amber' : 'green');
    h += tile('no_ot', num(t.no_ot), T('Files without OT date'), T('OT captured on {a} of {b}', { a: num(t.ot_captured), b: num(t.current) }), t.no_ot ? 'amber' : 'green');
    h += tile('behind', num(t.behind || 0), T('Stage not updated'), T('Navision already billing, file still in Operations'), t.behind ? 'amber' : 'green');
    h += tile('current', num(t.current), T('Current files'), T('opened since {d}, not yet fully invoiced', { d: cf }));
    h += tile('backlog', num(t.backlog.n), T('Old files to bill or close'), T('opened before {d} · {a} at stake', { d: cf, a: fx(t.backlog.amt) }), t.backlog.n ? 'red' : 'green');
    h += tile('closing', num(t.closing), T('Invoiced, to close'), T('awaiting closure'));
    h += `</div>`;

    h += `<h4>${T('Money at risk')}</h4><div class="amt-tiles">`;
    h += tile('outlay_gap', fx(t.outlay_gap.amt), T('Outlays to re-bill'), T('paid by AMT, not yet billed to the client · {n} files', { n: num(t.outlay_gap.n) }), t.outlay_gap.n ? 'red' : 'green');
    h += tile('unbilled', fx(t.unbilled.amt), T('Costs posted, nothing billed'), T('{n} files', { n: num(t.unbilled.n) }), t.unbilled.n ? 'amber' : 'green');
    h += tile('loss', fx(t.loss.amt), T('Invoiced files at a loss'), T('total margin below zero · {n} files', { n: num(t.loss.n) }), t.loss.n ? 'red' : 'green');
    h += `</div>`;

    const bl = { '0-7': '0–7', '8-30': '8–30', '31-90': '31–90', '90+': '90+', '?': T('no date') };
    const bks = d.buckets.filter(b => b !== '?' || d.matrix.some(m => m.b['?']));
    h += `<h4>${T('Where the files really are')}</h4><div class="amt-note">${T('Navision status × age since opening. Click a number to see the files.')}</div>`;
    h += `<table class="amt-t"><tr><th>${T('Navision status')}</th>${bks.map(b => `<th>${bl[b]} ${b === '?' ? '' : T('days')}</th>`).join('')}<th>${T('Total')}</th></tr>`;
    d.matrix.forEach(m => {
      h += `<tr><td>${E(stLabel(m.status))}<span class="code">${E(m.status)}</span></td>`;
      bks.forEach(b => {
        const n = m.b[b] || 0;
        const hot = n && (b === '90+' || (b === '31-90' && m.active)) ? ' hot' : '';
        h += n ? `<td class="c${hot}" data-view="cell" data-key="${E(m.status + '|' + b)}" data-title="${E(stLabel(m.status) + ' · ' + bl[b])}">${num(n)}</td>` : `<td>·</td>`;
      });
      h += `<td class="c" data-view="cell" data-key="${E(m.status + '|all')}" data-title="${E(stLabel(m.status))}"><b>${num(m.total)}</b></td></tr>`;
    });
    h += `</table>`;

    h += `<h4>${T('My agents')}</h4><table class="amt-t"><tr><th>${T('Agent')}</th><th>${T('Files')}</th><th>${T('Oldest (days)')}</th><th>${T('Older than {n} days', { n: d.old_days })}</th><th>${T('OT dates entered')}</th><th>${T('Still at stage 1')}</th></tr>`;
    d.agents.forEach(a => {
      const nm = a.agent ? (a.full_name || a.agent) : T('(no agent)');
      h += `<tr><td class="c" data-view="agent" data-key="${E(a.agent)}" data-title="${E(nm)}">${E(nm)}</td><td>${num(a.files)}</td>
        <td class="${a.oldest > 90 ? 'hot' : ''}">${num(a.oldest)}</td><td>${num(a.old)}</td><td>${num(a.ot)} / ${num(a.files)}</td><td class="${a.agent && a.st1 === a.files ? 'hot' : ''}">${a.agent ? num(a.st1) : ''}</td></tr>`;
    });
    h += `</table>`;

    const sm = (f.rs || 0) - (f.cs || 0);
    const pct = f.rs ? (sm / f.rs * 100).toFixed(1) : '0';
    h += `<h4>${T('Service margin {y}', { y: d.year })}</h4><div class="amt-note">${T('Files opened in {y}, official Navision figures (same as the DG dashboard).', { y: d.year })}</div><div class="amt-tiles">`;
    const info = (v, l, s, tone) => `<div class="amt-tile ${tone ? 't-' + tone : ''}" style="cursor:default"><div class="v">${v}</div><div class="l">${E(l)}</div><div class="s">${E(s || '')}</div></div>`;
    h += info(fx(f.rs), T('Service revenue'));
    h += info(fx(f.cs), T('Cost of sales'));
    h += info(fx(sm), T('Service margin'), (isFR ? pct.replace('.', ',') : pct) + ' %', sm >= 0 ? 'green' : 'red');
    h += info(fx(f.ro), T('Outlays billed'));
    h += info(fx(f.co), T('Outlays paid'));
    h += info(num(f.n), T('Files opened'));
    h += `</div><div class="amt-chart" style="margin-top:12px"></div>`;

    if (d.stages.length) {
      h += `<h4>${T('Where assigned files are in the workflow')}</h4><div class="amt-note">${T('Stage recorded in ERPNext by the agents. Click a number to see the files.')}</div><table class="amt-t"><tr><th>${T('Stage')}</th><th>${T('Files')}</th></tr>`;
      let ph = null;
      d.stages.forEach(s => {
        const p = s.phase || '—';
        if (p !== ph) {
          ph = p;
          const sub = d.stages.filter(x => (x.phase || '—') === p).reduce((a, x) => a + x.n, 0);
          h += `<tr class="grp"><td>${E(T(p))}</td><td>${num(sub)}</td></tr>`;
        }
        h += `<tr><td style="padding-left:22px">${s.seq}. ${E(T(s.name || '—'))}</td><td class="c" data-view="stage" data-key="${E(s.key)}" data-title="${E(s.name)}">${num(s.n)}</td></tr>`;
      });
      h += `</table>`;
    }

    $root.html(h);

    const mons = d.fin.monthly;
    if (mons.length) {
      const mn = isFR ? ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc']
        : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      try {
        new frappe.Chart($root.find('.amt-chart')[0], {
          type: 'bar', height: 240,
          data: {
            labels: mons.map(m => mn[(m.m || 1) - 1]),
            datasets: [
              { name: T('Service revenue'), values: mons.map(m => Math.round(m.rs || 0)) },
              { name: T('Service margin'), values: mons.map(m => Math.round((m.rs || 0) - (m.cs || 0))) },
            ],
          },
          colors: ['#1F3864', '#2e7d32'],
          tooltipOptions: { formatTooltipY: v => fx(v) + ' XAF' },
          axisOptions: { xIsSeries: true },
        });
      } catch (e) { console.warn('amt chart', e); }
    }
  }

  // ── Sortable tables: click any column title (dashboard tables and every list window) ──
  $('<style>.amt-hod table.amt-t th,.amt-dlg table th{cursor:pointer;user-select:none}.amt-hod table.amt-t th:hover,.amt-dlg table th:hover{color:var(--text-color)}.amt-sort-ind{font-size:10px;margin-left:4px}</style>').appendTo(page.main);
  const amtSortKey = txt => {
    const s = (txt || '').replace(/[\u00a0\u202f]/g, ' ').trim();
    if (!s || s === '·' || s === '—' || s === '-') return { n: -Infinity };
    if (/^\d{1,4}[-\/.]\d{1,2}[-\/.]\d{1,4}$/.test(s)) {
      const iso = frappe.datetime.user_to_str(s);
      const t = Date.parse(iso);
      if (!isNaN(t)) return { n: t };
    }
    let c = s.replace(/ /g, '');
    c = isFR ? c.replace(',', '.') : c.replace(/,/g, '');
    const m = c.match(/^(-?\d+(?:\.\d+)?)(Md|B|M|k)?/);
    if (m) return { n: parseFloat(m[1]) * ({ Md: 1e9, B: 1e9, M: 1e6, k: 1e3 }[m[2]] || 1) };
    return { s: s.toLowerCase() };
  };
  $(document).off('click.amtsort').on('click.amtsort', '.amt-hod table.amt-t th, .amt-dlg table th', function (e) {
    const $th = $(this), $table = $th.closest('table');
    if ($th.find('input').length || $(e.target).is('input')) return;
    if ($table.find('tr.grp').length) return;            // grouped tables (workflow by phase) keep their order
    const head = $th.closest('tr')[0], idx = $th.index();
    const rows = Array.from($table[0].rows).filter(r => r !== head && r.cells.length > idx && !$(r).children('th').length);
    if (rows.length < 2) return;
    const asc = $th.data('amtDir') !== 'asc';
    $table.find('th').removeData('amtDir').find('.amt-sort-ind').remove();
    $th.data('amtDir', asc ? 'asc' : 'desc').append(`<span class="amt-sort-ind">${asc ? '▲' : '▼'}</span>`);
    const keys = rows.map(r => ({ r, k: amtSortKey(r.cells[idx].innerText) }));
    const numeric = keys.every(x => x.k.n !== undefined);
    keys.sort((a, b) => {
      const c = numeric ? (a.k.n === b.k.n ? 0 : a.k.n < b.k.n ? -1 : 1)
        : String(a.k.s ?? a.k.n).localeCompare(String(b.k.s ?? b.k.n), isFR ? 'fr' : 'en', { numeric: true });
      return asc ? c : -c;
    });
    const parent = rows[0].parentNode;
    keys.forEach(x => parent.appendChild(x.r));
  });

  $root.on('click', '[data-view]', function () {
    const $e = $(this);
    openList($e.attr('data-view'), $e.attr('data-key') || null, $e.attr('data-title') || '');
  });

  function openList(view, key, title) {
    frappe.call({
      method: 'amt_jobs.hod_v2.get_files', args: { view, key, scope: st.scope, year: st.year },
      callback: r => showDialog(view, key, title, r.message),
    });
  }

  function showDialog(view, key, title, res) {
    const rows = res.rows || [];
    const customs = view.startsWith('decl_');
    const assignable = ['new_no_agent', 'no_agent', 'no_ot', 'decl_wait', 'decl_new'].includes(view) || (view === 'agent' && !key);
    const money = ['outlay_gap', 'unbilled', 'loss'].includes(view);
    let h = `<div class="amt-note">${T('{n} files', { n: num(res.total) })}${res.total > rows.length ? ' · ' + T('showing first {n}', { n: rows.length }) : ''}</div>`;
    if (!rows.length) {
      h += `<div class="amt-note">${T('No files')}</div>`;
    } else {
      h += `<div class="amt-scroll"><table><tr>${assignable ? '<th><input type="checkbox" class="amt-all"></th>' : ''}
        <th>${T('File')}</th><th>${T('Client')}</th><th>${T('Type')}</th><th>${T('Status')}</th><th>${T('Opened')}</th>
        <th class="r">${T('Age')}</th><th>${customs ? T('Customs agent') : T('Agent')}</th><th>${T('OT date')}</th><th>${T('Stage')}</th>
        ${money ? `<th class="r">${T('Service revenue')}</th><th class="r">${T('Outlays billed')}</th><th class="r">${T('Outlays paid')}</th><th class="r">${T('Outlays to re-bill')}</th><th class="r">${T('Margin')}</th>` : ''}</tr>`;
      rows.forEach(x => {
        h += `<tr>${assignable ? `<td><input type="checkbox" class="amt-sel" value="${E(x.name)}"></td>` : ''}
          <td><a href="/app/amt-job-file/${encodeURIComponent(x.name)}" target="_blank">${E(x.ref)}</a></td>
          <td>${E((x.client || '').slice(0, 34))}</td><td>${E(T(x.freight))}</td><td>${E(stLabel(x.status))}</td>
          <td>${x.opened ? frappe.datetime.str_to_user(x.opened) : ''}</td><td class="r">${x.age == null ? '' : num(x.age)}</td>
          <td>${E(((customs ? x.customs_agent : x.agent) || '').split('@')[0])}</td><td>${x.ot ? frappe.datetime.str_to_user(x.ot) : ''}</td><td>${E((x.stage || '').replace(/^(\d+\. )(.*)$/, (m, a, b) => a + T(b)).slice(0, 48))}</td>
          ${money ? `<td class="r">${num(x.rs)}</td><td class="r">${num(x.ro)}</td><td class="r">${num(x.co)}</td><td class="r">${num(x.gap)}</td><td class="r">${num(x.mg)}</td>` : ''}</tr>`;
      });
      h += `</table></div>`;
    }
    const fields = [];
    if (assignable && rows.length && customs) {
      fields.push({ fieldtype: 'Select', fieldname: 'agent', label: T('Assign to customs agent'), reqd: 1,
        options: [''].concat(st.data.decl.choices.map(a => ({ value: a.name, label: a.full_name || a.name }))) });
      fields.push({ fieldtype: 'Section Break' });
    } else if (assignable && rows.length) {
      fields.push({ fieldtype: 'Select', fieldname: 'agent', label: T('Assign to agent'),
        options: [''].concat(st.data.agent_choices.map(a => ({ value: a.name, label: a.full_name || a.name }))) });
      fields.push({ fieldtype: 'Column Break' });
      fields.push({ fieldtype: 'Date', fieldname: 'ot_date', label: T('OT date (only where empty)') });
      fields.push({ fieldtype: 'Section Break' });
    }
    fields.push({ fieldtype: 'HTML', fieldname: 'list', options: h });
    const dlg = new frappe.ui.Dialog({ title: title || T('Files'), size: 'extra-large', fields });
    dlg.$wrapper.addClass('amt-dlg');
    dlg.$wrapper.on('change', '.amt-all', function () { dlg.$wrapper.find('.amt-sel').prop('checked', this.checked); });
    if (assignable && rows.length) {
      dlg.set_primary_action(T('Assign selected'), vals => {
        const files = dlg.$wrapper.find('.amt-sel:checked').map((i, e) => e.value).get();
        if (!files.length) { frappe.msgprint(T('Select at least one file')); return; }
        frappe.call({
          method: 'amt_jobs.hod_v2.assign', freeze: true,
          args: { files: JSON.stringify(files), agent: vals.agent || null, ot_date: vals.ot_date || null, scope: st.scope, mode: customs ? 'customs' : null },
          callback: r => {
            const m = r.message || {};
            frappe.show_alert({ message: T('{ok} files updated, {sk} unchanged', { ok: m.ok || 0, sk: m.skipped || 0 }), indicator: 'green' }, 6);
            if ((m.errors || []).length) {
              frappe.msgprint({ title: T('Some files could not be updated'), message: m.errors.map(E).join('<br>'), indicator: 'orange' });
            }
            dlg.hide(); load();
          },
        });
      });
    }
    if (rows.length) {
      dlg.add_custom_action(T('Download Excel'), () => {
        const q = $.param({ view, key: key || '', scope: st.scope || '', year: st.year || 'all' });
        window.open('/api/method/amt_jobs.hod_v2.get_files_xlsx?' + q);
      });
    }
    dlg.show();
  }

  load();
};
