# AMT — daily email to each HOD (Mon–Fri 07:15 Douala): what to assign and who to chase today.
# Numbers come from the HOD dashboard itself (hod_v2), computed as that HOD.
import frappe
from frappe.utils import today, get_url, formatdate, escape_html
from amt_jobs import hod_v2

PILOT = [("AMT Head of Air Freight", "air"), ("AMT Head of Sea Freight", "sea"), ("AMT Customs Head", "customs")]
SKIP = {"Administrator", "n.kuiteul@amtcm-sa.com"}
LABEL = {"air": "Fret aérien", "sea": "Fret maritime", "customs": "Douane"}
TD = 'style="padding:5px 9px;border-bottom:1px solid #e5e7eb;text-align:right"'
TL = 'style="padding:5px 9px;border-bottom:1px solid #e5e7eb;text-align:left"'
TH = 'style="padding:6px 9px;background:#1F3864;color:#fff;font-size:12px;text-align:left"'


def _heads():
    out = []
    for role, scope in PILOT:
        users = frappe.db.sql_list("""SELECT DISTINCT u.name FROM `tabUser` u
            JOIN `tabHas Role` r ON r.parent = u.name AND r.parenttype = 'User'
            WHERE u.enabled = 1 AND r.role = %s ORDER BY u.name""", role)
        out += [(u, scope) for u in users if u not in SKIP]
    return out


def _files_table(rows, agent_col="agent"):
    if not rows:
        return ""
    h = f'<table style="border-collapse:collapse;width:100%;font-size:12px"><tr><th {TH}>Dossier</th><th {TH}>Client</th><th {TH}>Type</th><th {TH}>Ouvert le</th><th {TH}>Âge</th></tr>'
    for r in rows:
        url = get_url("/app/amt-job-file/" + r["name"])
        h += (f'<tr><td {TL}><a href="{url}">{escape_html(r["ref"])}</a></td><td {TL}>{escape_html((r["client"] or "")[:35])}</td>'
              f'<td {TL}>{escape_html(r["freight"])}</td><td {TL}>{formatdate(r["opened"]) if r["opened"] else ""}</td><td {TD}>{r["age"] or 0} j</td></tr>')
    return h + "</table>"


def build(user, scope):
    """Returns (html, subject, has_work, text_summary) computed exactly as the dashboard shows it to this HOD."""
    orig = frappe.session.user
    frappe.set_user(user)
    try:
        d = hod_v2.get_data(scope=scope)
        new = hod_v2.get_files("new_no_agent", None, scope)
        decl = hod_v2.get_files("decl_new", None, scope) if d.get("decl") else {"rows": [], "total": 0}
    finally:
        frappe.set_user(orig)
    t = d["tiles"]
    dec = d.get("decl") or {}
    name = frappe.db.get_value("User", user, "first_name") or user.split("@")[0]
    url = get_url("/app/amt-hod-v2")
    old_days = d.get("old_days", 30)
    cf = formatdate(d.get("current_from")) if d.get("current_from") else ""

    lines = []
    if dec:
        lines.append(("Déclarations Aérien/Maritime en attente d'un agent de douane", dec.get("wait", 0), True))
    lines += [
        ("Nouveaux dossiers sans agent (14 derniers jours)", t.get("new_no_agent", 0), True),
        (f"Dossiers en cours sans agent (ouverts depuis le {cf})", t.get("no_agent", 0), True),
        (f"Dossiers en cours sans date d'OT (ouverts depuis le {cf})", t.get("no_ot", 0), True),
        ("Étape non mise à jour (Navision déjà en facturation)", t.get("behind", 0), True),
        (f"Anciens dossiers à facturer ou clôturer (ouverts avant le {cf})", (t.get("backlog") or {}).get("n", 0), False),
    ]
    has_work = any(v for _l, v, w in lines if w)

    summary = "".join(
        f'<tr><td {TL}>{l}</td><td {TD}><b style="color:{"#c62828" if v and w else "#111"}">{v}</b></td></tr>' for l, v, w in lines)

    agents = [a for a in d.get("agents", []) if a.get("agent")]
    arows = "".join(
        f'<tr><td {TL}>{escape_html(a.get("full_name") or a["agent"])}</td><td {TD}>{a["files"]}</td>'
        f'<td {TD}>{a.get("st1", "—")}</td><td {TD}>{a["ot"]} / {a["files"]}</td><td {TD}>{a["oldest"]} j</td></tr>' for a in agents)

    html = f"""<div style="font-family:Arial,sans-serif;font-size:13px;color:#111;max-width:760px">
<p>Bonjour {escape_html(name)},</p>
<p>Voici ce qui demande votre action aujourd'hui pour <b>{LABEL[scope]}</b> :</p>
<table style="border-collapse:collapse;width:100%">{summary}</table>
<p style="margin:16px 0"><a href="{url}" style="background:#1F3864;color:#fff;padding:9px 16px;border-radius:4px;text-decoration:none;font-weight:600">Ouvrir le tableau de bord et affecter</a></p>"""
    if decl["rows"]:
        html += f'<h3 style="color:#1F3864;margin:18px 0 6px">Nouvelles déclarations à affecter ({decl["total"]})</h3>' + _files_table(decl["rows"][:15])
    if new["rows"]:
        html += f'<h3 style="color:#1F3864;margin:18px 0 6px">Nouveaux dossiers à affecter ({new["total"]})</h3>' + _files_table(new["rows"][:15])
    if arows:
        html += (f'<h3 style="color:#1F3864;margin:18px 0 6px">Suivi de vos agents</h3>'
                 f'<table style="border-collapse:collapse;width:100%;font-size:12px"><tr><th {TH}>Agent</th><th {TH}>Dossiers actifs</th>'
                 f'<th {TH}>Encore à l\'étape 1</th><th {TH}>Dates OT saisies</th><th {TH}>Plus ancien</th></tr>{arows}</table>'
                 '<p style="color:#6b7280;font-size:12px">Un agent dont tous les dossiers sont encore à l\'étape 1 n\'utilise pas encore le bouton « Compléter l\'étape » sur ses dossiers.</p>')
    html += ('<p style="color:#9ca3af;font-size:11px;margin-top:16px">E-mail automatique du portail AMT, du lundi au vendredi à 7h15. '
             'Il n\'est pas envoyé les jours où il n\'y a rien à traiter.</p></div>')
    subject = f"Dossiers à traiter aujourd'hui — {LABEL[scope]} — {formatdate(today())}"
    text = f"{user:32} {LABEL[scope]:14} " + "  ".join(f"{v}" for _l, v, _w in lines) + ("" if has_work else "  (rien à faire → pas d'e-mail)")
    return html, subject, has_work, text


def send_all(test_to=None):
    sent = []
    for user, scope in _heads():
        try:
            html, subject, has_work, _t = build(user, scope)
            if not has_work and not test_to:
                continue
            frappe.sendmail(recipients=[test_to or user], subject=("[TEST pour " + user + "] " if test_to else "") + subject,
                            message=html, now=bool(test_to))
            sent.append(user)
        except Exception:
            frappe.log_error(frappe.get_traceback(), f"AMT HOD digest {user}")
    return sent
