# AMT — weekly job-alert adoption report (Monday 07:30 Douala). Same definitions as the HOD dashboard.
import frappe
from frappe.utils import today, add_days, get_url
from amt_jobs.hod_v2 import ACTIVE, GROUPS, CURRENT_FROM

PILOT = ["air", "sea", "customs"]
OTHER = ["shipping", "logistics", "oilbase", "pss"]
HEAD_ROLES = ["AMT Head of Air Freight", "AMT Head of Sea Freight", "AMT Customs Head"]
ALWAYS_CC = ["b.wirndzerem@amtcm-sa.com"]


def _cond(key):
    _l, field, vals = GROUPS[key]
    return f"j.`{field}` IN %(v)s", {"v": tuple(vals)}


def _dept(key, since):
    c, p = _cond(key)
    p.update(a=ACTIVE, s=since, cf=CURRENT_FROM)
    r = frappe.db.sql(f"""SELECT SUM(j.navision_creation_date >= %(cf)s) n,
          SUM(j.navision_creation_date >= %(cf)s AND IFNULL(j.transit_officer,'')<>'') ag,
          SUM(j.navision_creation_date >= %(cf)s AND j.date_ot_received IS NOT NULL) ot,
          SUM(j.navision_creation_date < %(cf)s OR j.navision_creation_date IS NULL) bk,
          SUM(j.navision_creation_date >= %(s)s) nw,
          SUM(j.navision_creation_date >= %(s)s AND IFNULL(j.transit_officer,'')<>'') nwag,
          SUM(j.navision_creation_date >= %(s)s AND j.date_ot_received IS NOT NULL) nwot
        FROM `tabAMT Job File` j WHERE j.job_status IN %(a)s AND {c}""", p, as_dict=True)[0]
    st = frappe.db.sql(f"""SELECT COUNT(*) FROM `tabAMT Stage History` h JOIN `tabAMT Job File` j ON j.name=h.parent
        WHERE IFNULL(h.completed_by,'') LIKE '%%@%%' AND h.completed_on >= %(s)s AND {c}""", p)[0][0]
    out = {k: int(r[k] or 0) for k in ("n", "ag", "ot", "nw", "nwag", "nwot", "bk")}
    out["st"] = int(st or 0)
    return out


def _customs_decl():
    from amt_jobs.hod_v2 import DECL_FREIGHT
    r = frappe.db.sql("""SELECT COUNT(*), SUM(IFNULL(customs_agent,'')<>'') FROM `tabAMT Job File`
        WHERE job_status IN %(a)s AND freight_type IN %(f)s AND navision_creation_date >= %(cf)s""",
        {"a": ACTIVE, "f": tuple(DECL_FREIGHT), "cf": CURRENT_FROM})[0]
    return int(r[0] or 0), int(r[1] or 0)


def _agents(since):
    keys = [v for k in PILOT for v in GROUPS[k][2]]
    rows = frappe.db.sql("""SELECT j.transit_officer a, COUNT(*) n, SUM(j.date_ot_received IS NOT NULL) ot,
          SUM(IFNULL(j.current_stage_seq,0) <= 1) st1,
          MAX(DATEDIFF(CURDATE(), j.navision_creation_date)) oldest
        FROM `tabAMT Job File` j WHERE j.job_status IN %(a)s AND j.freight_type IN %(f)s AND IFNULL(j.transit_officer,'')<>''
        GROUP BY j.transit_officer ORDER BY n DESC""", {"a": ACTIVE, "f": tuple(keys)}, as_dict=True)
    st = dict(frappe.db.sql("""SELECT completed_by, COUNT(*) FROM `tabAMT Stage History`
        WHERE completed_on >= %(s)s AND IFNULL(completed_by,'') LIKE '%%@%%' GROUP BY completed_by""", {"s": since}))
    names = dict(frappe.db.sql("SELECT name, full_name FROM `tabUser`"))
    for r in rows:
        r.name = names.get(r.a) or r.a
        r.st = int(st.get(r.a, 0))
    return rows


def _pct(a, b):
    return f"{round(a * 100 / b)} %" if b else "—"


def build():
    since = add_days(today(), -7)
    labels = {"air": "Fret aérien", "sea": "Fret maritime", "customs": "Douane (CUI/CUE)", "shipping": "Shipping",
              "logistics": "Logistique", "oilbase": "LIMA Oil Base", "pss": "PSS"}
    td = 'style="padding:6px 10px;border-bottom:1px solid #e5e7eb;text-align:right"'
    tl = 'style="padding:6px 10px;border-bottom:1px solid #e5e7eb;text-align:left"'
    th = 'style="padding:6px 10px;background:#1F3864;color:#fff;font-size:12px;text-align:right"'
    thl = th.replace("right", "left")
    rows, text = "", []
    for k in PILOT + OTHER:
        d = _dept(k, since)
        if not d["n"] and not d["nw"] and not d["bk"]:
            continue
        b = "font-weight:600;" if k in PILOT else "color:#6b7280;"
        rows += (f'<tr style="{b}"><td {tl}>{labels[k]}</td><td {td}>{d["n"]}</td>'
                 f'<td {td}>{d["ag"]} ({_pct(d["ag"], d["n"])})</td><td {td}>{d["ot"]} ({_pct(d["ot"], d["n"])})</td>'
                 f'<td {td}>{d["nw"]}</td><td {td}>{d["nwag"]} / {d["nwot"]}</td><td {td}>{d["st"]}</td><td {td}>{d["bk"]}</td></tr>')
        text.append(f'{labels[k]:18} actifs {d["n"]:4}  agent {d["ag"]:4} ({_pct(d["ag"], d["n"])})  OT {d["ot"]:4} ({_pct(d["ot"], d["n"])})  '
                    f'nouveaux {d["nw"]:3} (affectés {d["nwag"]}, OT {d["nwot"]})  étapes {d["st"]}  anciens à facturer/clôturer {d["bk"]}')
    dn, da = _customs_decl()
    text.append(f'Déclarations douane sur Aérien/Maritime: {da} / {dn} avec agent de douane ({_pct(da, dn)})')
    arows = ""
    for a in _agents(since):
        arows += (f'<tr><td {tl}>{frappe.utils.escape_html(a.name)}</td><td {td}>{a.n}</td>'
                  f'<td {td}>{int(a.ot or 0)} ({_pct(int(a.ot or 0), a.n)})</td><td {td}>{int(a.st1 or 0)}</td><td {td}>{a.st}</td><td {td}>{a.oldest or 0} j</td></tr>')
        text.append(f'   {a.name[:30]:30} dossiers {a.n:4}  OT {int(a.ot or 0):4}  étape 1 {int(a.st1 or 0):4}  étapes {a.st:3}  plus ancien {a.oldest or 0} j')
    url = get_url("/app/amt-hod-v2")
    html = f"""<div style="font-family:Arial,sans-serif;font-size:13px;color:#111;max-width:860px">
<h2 style="color:#1F3864;margin:0 0 4px">Suivi hebdomadaire des dossiers — du {frappe.utils.formatdate(since)} au {frappe.utils.formatdate(today())}</h2>
<p style="color:#6b7280;margin:0 0 14px">Objectif : chaque dossier actif affecté à un agent, avec sa date d'OT, et ses étapes mises à jour. Chiffres identiques au <a href="{url}">tableau de bord des opérations</a>.</p>
<table style="border-collapse:collapse;width:100%"><tr><th {thl}>Département</th><th {th}>Dossiers en cours</th><th {th}>Avec agent</th>
<th {th}>Avec date OT</th><th {th}>Nouveaux (7 j)</th><th {th}>dont affectés / OT</th><th {th}>Étapes validées (7 j)</th><th {th}>Anciens à facturer / clôturer</th></tr>{rows}</table>
<p style="color:#6b7280;font-size:12px;margin:6px 0 0">« Dossiers en cours » = ouverts depuis le {frappe.utils.formatdate(CURRENT_FROM)}. Les dossiers plus anciens encore ouverts sont à facturer ou clôturer avec la Finance.</p>
<p style="margin:10px 0 0"><b>Déclarations en douane sur les dossiers Aérien / Maritime :</b> {da} sur {dn} ont un agent de douane ({_pct(da, dn)}).</p>
<h3 style="color:#1F3864;margin:22px 0 6px">Par agent — Aérien, Maritime, Douane</h3>
<table style="border-collapse:collapse;width:100%"><tr><th {thl}>Agent</th><th {th}>Dossiers actifs</th><th {th}>Avec date OT</th>
<th {th}>Encore à l'étape 1</th><th {th}>Étapes validées (7 j)</th><th {th}>Plus ancien dossier</th></tr>{arows or f'<tr><td {tl} colspan="6">Aucun dossier affecté</td></tr>'}</table>
<p style="color:#9ca3af;font-size:11px;margin-top:16px">Envoyé automatiquement chaque lundi à 7h30 par le portail AMT. « Actif » = statut Navision non facturé (OPEN, OPENATZERO, ADDCOST, REOPENED, SARS, PROFORMA, PARTIAL).</p></div>"""
    return html, "\n".join(text), since


def _recipients():
    to = frappe.db.get_single_value("AMT Jobs Settings", "director_ops_email") or "b.fokum@amtcm-sa.com"
    cc = frappe.db.sql_list("""SELECT DISTINCT u.name FROM `tabUser` u JOIN `tabHas Role` r ON r.parent=u.name AND r.parenttype='User'
        WHERE u.enabled=1 AND r.role IN %(r)s AND u.name NOT IN ('Administrator','n.kuiteul@amtcm-sa.com')""", {"r": tuple(HEAD_ROLES)})
    return [to], sorted(set(cc + ALWAYS_CC) - {to})


def send(test_to=None):
    html, _t, since = build()
    to, cc = ([test_to], []) if test_to else _recipients()
    frappe.sendmail(recipients=to, cc=cc, subject=("[TEST] " if test_to else "") + f"Suivi hebdomadaire des dossiers — {frappe.utils.formatdate(today())}",
                    message=html, now=bool(test_to))
    return {"to": to, "cc": cc}
