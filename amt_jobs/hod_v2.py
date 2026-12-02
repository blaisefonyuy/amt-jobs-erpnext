# AMT HOD Dashboard v2 — what does the HOD need to do today?
# Uses only data that exists: Navision status/age/amounts (always complete)
# + the few fields the HOD fills (agent, OT date).
import frappe
from frappe import _
from frappe.utils import getdate, today, flt, cint

ACTIVE = ("OPENATZERO", "OPEN", "ADDCOST", "REOPENED", "SARS", "PROFORMA", "PARTIAL")
CLOSING = ("PARTIAL_CL", "INVOICED", "OPS.CLOSIN")
STATUS_ORDER = ACTIVE + CLOSING
BUCKETS = ("0-7", "8-30", "31-90", "90+", "?")
NEW_DAYS, OLD_DAYS = 14, 30
CURRENT_FROM = "2026-11-01"   # files opened from this date must be assigned; older active files = backlog to bill or close
OLD_DAYS_BY_SCOPE = {"customs": 60}
DECL_SCOPES = ("customs",)          # scopes that show "Declarations on Air/Sea files"
DECL_FREIGHT = ["Air Freight Import", "Air Freight Export", "Sea Freight Import", "Sea Freight Export", "Sea Freight Groupage"]
CUSTOMS_AGENT_ROLES = ["AMT Customs Agent"]

DIRECTOR_ROLES = {"AMT Director of Operations", "AMT Director General", "System Manager", "Operations Director"}
GROUPS = {  # key: (label, field, values)
    "air":       ("Air Freight", "freight_type", ["Air Freight Import", "Air Freight Export"]),
    "sea":       ("Sea Freight", "freight_type", ["Sea Freight Import", "Sea Freight Export", "Sea Freight Groupage"]),
    "customs":   ("Customs", "freight_type", ["Customs Import", "Customs Export"]),
    "transit":   ("Transit (all)", "department", ["Transit"]),
    "shipping":  ("Shipping", "department", ["Shipping"]),
    "logistics": ("Logistics", "department", ["Logistics"]),
    "oilbase":   ("LIMA Oil Base", "department", ["LIMA Oil Base"]),
    "pss":       ("PSS", "department", ["PSS"]),
}
ROLE_GROUPS = {
    "AMT Head of Air Freight": ["air"],
    "AMT Head of Sea Freight": ["sea"],
    "AMT Customs Head": ["customs"],
    "AMT Head of Transit": ["transit", "air", "sea", "customs"],
    "AMT Head of Shipping": ["shipping"],
    "AMT Head of Logistics": ["logistics"],
    "AMT Head of Oil Base": ["oilbase"],
    "AMT Head of PSS": ["pss"],
}
AGENT_ROLES = {
    "air": ["AMT Air Freight Agent"],
    "sea": ["AMT Sea Freight Agent"],
    "customs": ["AMT Customs Agent"],
    "transit": ["AMT Air Freight Agent", "AMT Sea Freight Agent", "AMT Customs Agent", "AMT Transit Officer"],
    "shipping": ["AMT Shipping Agent"],
    "logistics": ["AMT Logistics Agent"],
    "oilbase": ["AMT Oil Base Agent"],
    "pss": ["AMT PSS Agent"],
}


# ── scope (fixes role precedence: directors see everything, HODs can switch between their groups)
def _allowed():
    roles = set(frappe.get_roles())
    if roles & DIRECTOR_ROLES:
        return ["all"] + list(GROUPS)
    keys = []
    for role, ks in ROLE_GROUPS.items():
        if role in roles:
            keys += [k for k in ks if k not in keys]
    if not keys:
        frappe.throw(_("Not permitted"), frappe.PermissionError)
    return keys


def _scope(scope=None):
    allowed = _allowed()
    if scope not in allowed:
        scope = allowed[0]
    if scope == "all":
        return scope, "1=1", {}, allowed
    _label, field, vals = GROUPS[scope]
    return scope, f"`{field}` IN %(scope_vals)s", {"scope_vals": tuple(vals)}, allowed


def _bucket(age):
    if age is None:
        return "?"
    return "0-7" if age <= 7 else "8-30" if age <= 30 else "31-90" if age <= 90 else "90+"


FIELDS = """name, navision_job_ref, client_name, freight_type, department, job_status,
    navision_creation_date, transit_officer, date_ot_received,
    IFNULL(nav_revenue_service,0) rs, IFNULL(nav_revenue_outlay,0) ro,
    IFNULL(nav_cost_of_sales,0) cs, IFNULL(nav_cost_outlay,0) co,
    IFNULL(actual_margin,0) mg, current_stage_seq, current_stage_name, current_phase, customs_agent"""


def _opened(year):
    """'all' / None / 0 -> 0 (all years); otherwise the year files were opened in."""
    return 0 if not year or str(year) == "all" else cint(year)


def _open_rows(where, params, year=0):
    yr = " AND YEAR(navision_creation_date) = %(yr)s" if year else ""
    rows = frappe.db.sql(
        f"SELECT {FIELDS} FROM `tabAMT Job File` WHERE job_status IN %(st)s AND {where}{yr}",
        dict(params, st=STATUS_ORDER, yr=year), as_dict=True)
    t = getdate(today())
    for r in rows:
        r.age = (t - getdate(r.navision_creation_date)).days if r.navision_creation_date else None
        r.bucket = _bucket(r.age)
        r.active = r.job_status in ACTIVE
        r.current = bool(r.navision_creation_date) and getdate(r.navision_creation_date) >= getdate(CURRENT_FROM)
        r.gap = flt(r.co) - flt(r.ro)
        r.billed = flt(r.rs) + flt(r.ro)
        r.costs = flt(r.cs) + flt(r.co)
    return rows


def _decl_rows(year=0):
    """Every active Air/Sea file needs a customs declaration (confirmed by IT/Operations, 30 Nov 2026)."""
    rows = _open_rows("freight_type IN %(dft)s", {"dft": tuple(DECL_FREIGHT)}, year)
    return [r for r in rows if r.active and r.current]


def _customs_agents():
    return frappe.db.sql("""SELECT DISTINCT u.name, u.full_name FROM `tabUser` u
        JOIN `tabHas Role` hr ON hr.parent = u.name AND hr.parenttype = 'User'
        WHERE u.enabled = 1 AND hr.role IN %(r)s ORDER BY u.full_name""", {"r": tuple(CUSTOMS_AGENT_ROLES)}, as_dict=True)


BILLED_STATUSES = ("PROFORMA", "PARTIAL", "PARTIAL_CL", "INVOICED", "OPS.CLOSIN")


def _behind(r):
    """Navision already billing, but the ERPNext stage is still in Operations/Delivery."""
    ph = (r.current_phase or "").lower()
    return r.job_status in BILLED_STATUSES and not ("invoic" in ph or "recover" in ph)


def _stage_key(r):
    return f"{cint(r.current_stage_seq)}|{r.current_stage_name or ''}"


VIEWS = {
    "active":       lambda r, k: r.active,
    "new_no_agent": lambda r, k: r.active and not r.transit_officer and r.age is not None and r.age <= NEW_DAYS,
    "no_agent":     lambda r, k: r.active and r.current and not r.transit_officer,
    "no_ot":        lambda r, k: r.active and r.current and not r.date_ot_received,
    "current":      lambda r, k: r.active and r.current,
    "backlog":      lambda r, k: r.active and not r.current,
    "old":          lambda r, k: r.active and (r.age or 0) > OLD_DAYS,
    "closing":      lambda r, k: not r.active,
    "outlay_gap":   lambda r, k: r.gap >= 1,
    "unbilled":     lambda r, k: r.costs >= 1 and abs(r.billed) < 1,
    "loss":         lambda r, k: (not r.active) and r.mg <= -1,
    "cell":         lambda r, k: r.job_status == (k or "").split("|")[0] and ((k or "").endswith("|all") or r.bucket == (k or "").split("|")[-1]),
    "agent":        lambda r, k: r.active and (r.transit_officer or "") == (k or ""),
    "stage":        lambda r, k: bool(r.transit_officer) and _stage_key(r) == k,
    "behind":       lambda r, k: bool(r.transit_officer) and _behind(r),
    "decl_wait":    lambda r, k: not r.customs_agent,
    "decl_new":     lambda r, k: not r.customs_agent and r.age is not None and r.age <= NEW_DAYS,
    "decl_agent":   lambda r, k: bool(r.customs_agent) if k == "__any__" else (r.customs_agent or "") == (k or ""),
}


def _agents(scope):
    roles = sorted({x for v in AGENT_ROLES.values() for x in v}) if scope == "all" else AGENT_ROLES.get(scope, [])
    if not roles:
        return []
    return frappe.db.sql("""SELECT DISTINCT u.name, u.full_name FROM `tabUser` u
        JOIN `tabHas Role` hr ON hr.parent = u.name AND hr.parenttype = 'User'
        WHERE u.enabled = 1 AND hr.role IN %(r)s ORDER BY u.full_name""", {"r": tuple(roles)}, as_dict=True)


@frappe.whitelist()
def get_data(scope=None, year=None):
    scope, where, params, allowed = _scope(scope)
    opened = _opened(year)
    year = opened or getdate(today()).year
    old_days = OLD_DAYS_BY_SCOPE.get(scope, OLD_DAYS)
    rows = _open_rows(where, params, opened)
    act = [r for r in rows if r.active]

    def cnt(v):
        return sum(1 for r in rows if VIEWS[v](r, None))

    def amt(v, f):
        return sum(f(r) for r in rows if VIEWS[v](r, None))

    tiles = {
        "active": len(act),
        "new_no_agent": cnt("new_no_agent"),
        "no_agent": cnt("no_agent"),
        "no_ot": cnt("no_ot"),
        "old": sum(1 for r in act if (r.age or 0) > old_days),
        "closing": cnt("closing"),
        "ot_captured": sum(1 for r in act if r.current and r.date_ot_received),
        "current": sum(1 for r in act if r.current),
        "backlog": {"n": sum(1 for r in act if not r.current),
                    "amt": sum(max(r.gap, 0) + (r.costs if abs(r.billed) < 1 else 0) for r in act if not r.current)},
        "behind": sum(1 for r in rows if r.transit_officer and _behind(r)),
        "outlay_gap": {"n": cnt("outlay_gap"), "amt": amt("outlay_gap", lambda r: r.gap)},
        "unbilled": {"n": cnt("unbilled"), "amt": amt("unbilled", lambda r: r.costs)},
        "loss": {"n": cnt("loss"), "amt": amt("loss", lambda r: r.mg)},
    }

    matrix = []
    for s in STATUS_ORDER:
        sr = [r for r in rows if r.job_status == s]
        if sr:
            matrix.append({"status": s, "active": s in ACTIVE, "total": len(sr),
                           "b": {b: sum(1 for r in sr if r.bucket == b) for b in BUCKETS}})

    ag = {}
    for r in act:
        a = ag.setdefault(r.transit_officer or "", {"agent": r.transit_officer or "", "files": 0, "oldest": 0, "old": 0, "ot": 0, "st1": 0})
        a["files"] += 1
        a["oldest"] = max(a["oldest"], r.age or 0)
        a["old"] += 1 if (r.age or 0) > old_days else 0
        a["ot"] += 1 if r.date_ot_received else 0
        a["st1"] += 1 if cint(r.current_stage_seq) <= 1 else 0
    names = dict(frappe.db.sql("SELECT name, full_name FROM `tabUser` WHERE name IN %(n)s",
                               {"n": tuple(ag.keys()) or ("",)}))
    agents = sorted(ag.values(), key=lambda x: (x["agent"] != "", -x["files"]))
    for a in agents:
        a["full_name"] = names.get(a["agent"], "")

    stages = {}
    for r in rows:
        if r.transit_officer:
            k = _stage_key(r)
            stages.setdefault(k, {"key": k, "seq": cint(r.current_stage_seq), "name": r.current_stage_name or "",
                                  "phase": r.current_phase or "", "n": 0})["n"] += 1

    fin = frappe.db.sql(f"""SELECT MONTH(navision_creation_date) m,
            SUM(IFNULL(job_status,'') NOT IN ('','CANCELLED')) n,
            SUM(IFNULL(nav_revenue_service,0)) rs, SUM(IFNULL(nav_cost_of_sales,0)) cs,
            SUM(IFNULL(nav_revenue_outlay,0)) ro, SUM(IFNULL(nav_cost_outlay,0)) co
        FROM `tabAMT Job File` WHERE YEAR(navision_creation_date) = %(y)s AND {where}
        GROUP BY m ORDER BY m""", dict(params, y=year), as_dict=True)
    tot = {k: sum(flt(x[k]) for x in fin) for k in ("n", "rs", "cs", "ro", "co")}

    decl = None
    if scope in DECL_SCOPES:
        dr = _decl_rows(opened)
        da = {}
        for r in dr:
            if r.customs_agent:
                x = da.setdefault(r.customs_agent, {"agent": r.customs_agent, "files": 0, "oldest": 0, "old": 0})
                x["files"] += 1
                x["oldest"] = max(x["oldest"], r.age or 0)
                x["old"] += 1 if (r.age or 0) > OLD_DAYS else 0
        cn = dict(frappe.db.sql("SELECT name, full_name FROM `tabUser` WHERE name IN %(n)s", {"n": tuple(da.keys()) or ("",)}))
        for x in da.values():
            x["full_name"] = cn.get(x["agent"], "")
        waiting = [r for r in dr if not r.customs_agent]
        decl = {
            "total": len(dr),
            "wait": len(waiting),
            "new": sum(1 for r in waiting if r.age is not None and r.age <= NEW_DAYS),
            "assigned": len(dr) - len(waiting),
            "oldest_wait": max([r.age or 0 for r in waiting] or [0]),
            "agents": sorted(da.values(), key=lambda x: -x["files"]),
            "choices": _customs_agents(),
        }

    return {
        "scope": scope, "allowed": allowed, "decl": decl,
        "labels": {k: GROUPS[k][0] for k in GROUPS},
        "as_of": today(), "year": year, "opened": opened, "new_days": NEW_DAYS, "old_days": old_days, "current_from": CURRENT_FROM,
        "tiles": tiles, "matrix": matrix, "buckets": BUCKETS, "agents": agents,
        "stages": sorted(stages.values(), key=lambda x: x["seq"]),
        "fin": {"total": tot, "monthly": fin},
        "agent_choices": _agents(scope),
    }


@frappe.whitelist()
def get_files(view, key=None, scope=None, year=None):
    if view not in VIEWS:
        frappe.throw(_("Unknown view"))
    scope, where, params, allowed = _scope(scope)
    if view.startswith("decl_"):
        if scope not in DECL_SCOPES and scope != "all":
            frappe.throw(_("Not permitted"), frappe.PermissionError)
        base = _decl_rows(_opened(year))
    else:
        base = _open_rows(where, params, _opened(year))
    rows = [r for r in base if VIEWS[view](r, key)]
    rows.sort(key=lambda r: -(r.age or 0))
    out = [{
        "name": r.name, "ref": r.navision_job_ref or r.name, "client": r.client_name or "",
        "freight": r.freight_type or "", "status": r.job_status, "opened": str(r.navision_creation_date or ""),
        "age": r.age, "agent": r.transit_officer or "", "customs_agent": r.customs_agent or "", "ot": str(r.date_ot_received or ""),
        "rs": flt(r.rs), "ro": flt(r.ro), "co": flt(r.co), "gap": r.gap, "mg": flt(r.mg),
        "stage": (f"{cint(r.current_stage_seq)}. {r.current_stage_name}" if r.current_stage_name else ""),
    } for r in rows[:2000]]
    return {"rows": out, "total": len(rows)}


@frappe.whitelist()
def get_files_xlsx(view, key=None, scope=None, year=None):
    from frappe.utils.xlsxutils import make_xlsx
    data = get_files(view, key, scope, year)["rows"]
    fr = (frappe.local.lang or "en").startswith("fr")
    hdr = (["Dossier", "Client", "Type", "Statut Navision", "Ouvert le", "Âge (jours)", "Agent", "Date OT",
            "CA services", "Débours facturés", "Débours payés", "Débours à refacturer", "Marge totale"] if fr else
           ["File", "Client", "Type", "Navision status", "Opened", "Age (days)", "Agent", "OT date",
            "Service revenue", "Outlays billed", "Outlays paid", "Outlays to re-bill", "Total margin"])
    body = [[r["ref"], r["client"], r["freight"], r["status"], r["opened"], r["age"], r["agent"], r["ot"],
             r["rs"], r["ro"], r["co"], r["gap"], r["mg"]] for r in data]
    xl = make_xlsx([hdr] + body, "Files")
    frappe.response["filename"] = f"amt_{view}.xlsx"
    frappe.response["filecontent"] = xl.getvalue()
    frappe.response["type"] = "binary"


@frappe.whitelist()
def assign(files, agent=None, ot_date=None, scope=None, mode=None):
    """HOD intake: set agent and/or OT date on several files. OT date is only set where empty.
    mode='customs': Customs Head sets the customs agent on Air/Sea files (declarations)."""
    files = frappe.parse_json(files) or []
    scope, where, params, allowed = _scope(scope)
    if mode == "customs":
        return _assign_customs(files, agent, scope)
    if not agent and not ot_date:
        frappe.throw(_("Choose an agent or an OT date"))
    if agent and agent not in [a.name for a in _agents(scope)]:
        frappe.throw(_("This user is not an agent of this department"))
    if ot_date and getdate(ot_date) > getdate(today()):
        frappe.throw(_("The OT date cannot be in the future"))
    ok, skipped, errors = 0, 0, []
    for name in files[:300]:
        frappe.db.savepoint("amt_assign")
        try:
            if not frappe.db.sql(f"SELECT 1 FROM `tabAMT Job File` WHERE name=%(n)s AND {where}", dict(params, n=name)):
                raise frappe.PermissionError("outside your scope")
            doc = frappe.get_doc("AMT Job File", name)
            doc.check_permission("write")
            changed = False
            if agent and doc.transit_officer != agent:
                doc.transit_officer = agent; changed = True
            if ot_date and not doc.date_ot_received:
                doc.date_ot_received = ot_date; changed = True
            if changed:
                doc.save(); ok += 1
            else:
                skipped += 1
        except Exception as e:
            frappe.db.rollback(save_point="amt_assign")
            errors.append(f"{name}: {str(e)[:150]}")
    frappe.db.commit()
    return {"ok": ok, "skipped": skipped, "errors": errors}


def _assign_customs(files, agent, scope):
    if scope not in DECL_SCOPES and scope != "all":
        frappe.throw(_("Not permitted"), frappe.PermissionError)
    if not agent or agent not in [a.name for a in _customs_agents()]:
        frappe.throw(_("Choose a customs agent"))
    ok, skipped, errors = 0, 0, []
    for name in files[:300]:
        frappe.db.savepoint("amt_assign")
        try:
            doc = frappe.get_doc("AMT Job File", name)
            if doc.freight_type not in DECL_FREIGHT:
                raise frappe.PermissionError("not an Air/Sea file")
            doc.check_permission("write")
            if doc.customs_agent == agent:
                skipped += 1
                continue
            doc.customs_agent = agent
            doc.save(); ok += 1
        except Exception as e:
            frappe.db.rollback(save_point="amt_assign")
            errors.append(f"{name}: {str(e)[:150]}")
    frappe.db.commit()
    return {"ok": ok, "skipped": skipped, "errors": errors}
