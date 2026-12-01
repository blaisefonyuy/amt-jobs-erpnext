app_name = "amt_jobs"
app_title = "AMT Job Pre-Alert and Profitability System"
app_publisher = "AMT Cameroun  SA"
app_description = "AMT Jobs"
app_email = "it@amtcm-sa.com"
app_license = "mit"

# Apps
# ------------------

# required_apps = []

# Each item in the list will be shown as an app in the apps page
# add_to_apps_screen = [
# 	{
# 		"name": "amt_jobs",
# 		"logo": "/assets/amt_jobs/logo.png",
# 		"title": "AMT Job Pre-Alert and Profitability System",
# 		"route": "/amt_jobs",
# 		"has_permission": "amt_jobs.api.permission.has_app_permission"
# 	}
# ]

# Includes in <head>
# ------------------

# include js, css files in header of desk.html
# app_include_css = "/assets/amt_jobs/css/amt_jobs.css"
# app_include_js = "/assets/amt_jobs/js/amt_jobs.js"

# include js, css files in header of web template
# web_include_css = "/assets/amt_jobs/css/amt_jobs.css"
# web_include_js = "/assets/amt_jobs/js/amt_jobs.js"

# include custom scss in every website theme (without file extension ".scss")
# website_theme_scss = "amt_jobs/public/scss/website"

# include js, css files in header of web form
# webform_include_js = {"doctype": "public/js/doctype.js"}
# webform_include_css = {"doctype": "public/css/doctype.css"}

# include js in page
# page_js = {"page" : "public/js/file.js"}

# include js in doctype views
# doctype_js = {"doctype" : "public/js/doctype.js"}
# doctype_list_js = {"doctype" : "public/js/doctype_list.js"}
# doctype_tree_js = {"doctype" : "public/js/doctype_tree.js"}
# doctype_calendar_js = {"doctype" : "public/js/doctype_calendar.js"}

# Svg Icons
# ------------------
# include app icons in desk
# app_include_icons = "amt_jobs/public/icons.svg"

# Home Pages
# ----------

# application home page (will override Website Settings)
# home_page = "login"

# website user home page (by Role)
# role_home_page = {
# 	"Role": "home_page"
# }

# Generators
# ----------

# automatically create page for each record of this doctype
# website_generators = ["Web Page"]

# Jinja
# ----------

# add methods and filters to jinja environment
# jinja = {
# 	"methods": "amt_jobs.utils.jinja_methods",
# 	"filters": "amt_jobs.utils.jinja_filters"
# }

# Installation
# ------------

# before_install = "amt_jobs.install.before_install"
# after_install = "amt_jobs.install.after_install"

# Uninstallation
# ------------

# before_uninstall = "amt_jobs.uninstall.before_uninstall"
# after_uninstall = "amt_jobs.uninstall.after_uninstall"

# Integration Setup
# ------------------
# To set up dependencies/integrations with other apps
# Name of the app being installed is passed as an argument

# before_app_install = "amt_jobs.utils.before_app_install"
# after_app_install = "amt_jobs.utils.after_app_install"

# Integration Cleanup
# -------------------
# To clean up dependencies/integrations with other apps
# Name of the app being uninstalled is passed as an argument

# before_app_uninstall = "amt_jobs.utils.before_app_uninstall"
# after_app_uninstall = "amt_jobs.utils.after_app_uninstall"

# Desk Notifications
# ------------------
# See frappe.core.notifications.get_notification_config

# notification_config = "amt_jobs.notifications.get_notification_config"

# Permissions
# -----------
# Permissions evaluated in scripted ways

# permission_query_conditions = {
# 	"Event": "frappe.desk.doctype.event.event.get_permission_query_conditions",
# }
#
# has_permission = {
# 	"Event": "frappe.desk.doctype.event.event.has_permission",
# }

# DocType Class
# ---------------
# Override standard doctype classes

# override_doctype_class = {
# 	"ToDo": "custom_app.overrides.CustomToDo"
# }

# Document Events
# ---------------
# Hook on document methods and events

# doc_events = {
# 	"*": {
# 		"on_update": "method",
# 		"on_cancel": "method",
# 		"on_trash": "method"
# 	}
# }

# Scheduled Tasks
# ---------------

# scheduler_events = {
# 	"all": [
# 		"amt_jobs.tasks.all"
# 	],
# 	"daily": [
# 		"amt_jobs.tasks.daily"
# 	],
# 	"hourly": [
# 		"amt_jobs.tasks.hourly"
# 	],
# 	"weekly": [
# 		"amt_jobs.tasks.weekly"
# 	],
# 	"monthly": [
# 		"amt_jobs.tasks.monthly"
# 	],
# }

# Testing
# -------

# before_tests = "amt_jobs.install.before_tests"

# Overriding Methods
# ------------------------------
#
# override_whitelisted_methods = {
# 	"frappe.desk.doctype.event.event.get_events": "amt_jobs.event.get_events"
# }
#
# each overriding function accepts a `data` argument;
# generated from the base implementation of the doctype dashboard,
# along with any modifications made in other Frappe apps
# override_doctype_dashboards = {
# 	"Task": "amt_jobs.task.get_dashboard_data"
# }

# exempt linked doctypes from being automatically cancelled
#
# auto_cancel_exempted_doctypes = ["Auto Repeat"]

# Ignore links to specified DocTypes when deleting documents
# -----------------------------------------------------------

# ignore_links_on_delete = ["Communication", "ToDo"]

# Request Events
# ----------------
# before_request = ["amt_jobs.utils.before_request"]
# after_request = ["amt_jobs.utils.after_request"]

# Job Events
# ----------
# before_job = ["amt_jobs.utils.before_job"]
# after_job = ["amt_jobs.utils.after_job"]

# User Data Protection
# --------------------

# user_data_fields = [
# 	{
# 		"doctype": "{doctype_1}",
# 		"filter_by": "{filter_by}",
# 		"redact_fields": ["{field_1}", "{field_2}"],
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_2}",
# 		"filter_by": "{filter_by}",
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_3}",
# 		"strict": False,
# 	},
# 	{
# 		"doctype": "{doctype_4}"
# 	}
# ]

# Authentication and authorization
# --------------------------------

# auth_hooks = [
# 	"amt_jobs.auth.validate"
# ]

# Automatically update python controller files with type annotations for this app.
# export_python_type_annotations = True

# default_log_clearing_doctypes = {
# 	"Logging DocType Name": 30  # days to retain logs
# }

# Translation
# ------------
# List of apps whose translatable strings should be excluded from this app's translations.
# ignore_translatable_strings_from = []

# Navision daily sync — runs every day at 06:00
scheduler_events = {
    # Navision sync — twice daily
    # 07:00 UTC = 08:00 Cameroon (WAT)
    # 23:00 UTC = 00:00 Cameroon (midnight)
    "cron": {
        "15 6 * * 1-5": ["amt_jobs.hod_digest.send_all"],  # HOD daily 07:15 Douala
        "30 6 * * 1": ["amt_jobs.weekly_report.send"],  # Operations Director weekly Monday 07:30 Douala
        "*/15 * * * *": [
            "amt_jobs.navision_sync.sync_now",
        ],
        "50 22 * * *": [
            "amt_jobs.nav_official.sync_full",
        ],
        # SLA alerts — morning check 08:00 Cameroon
        "0 7 * * *": [
            "amt_jobs.server_script.run_sla_alerts",
        ],
        # SLA alerts — afternoon check 14:00 Cameroon
        "0 13 * * *": [
            "amt_jobs.server_script.run_sla_alerts",
        ],
        # Invoice sync — every 10 minutes
        "*/10 * * * *": [
            "amt_jobs.invoice_sync.sync_invoices",
            "amt_jobs.credit_note_sync.sync_credit_notes",
        ],
    },
}

# DocType events
doc_events = {
    "AMT Job File": {
        "on_submit": "amt_jobs.navision_sync.on_submit",
    }
}


# ── Permission Query Conditions ──────────────────────────────────────────────
# Automatically filter AMT Job File list based on the user's role

permission_query_conditions = {
    "AMT Job File": "amt_jobs.permissions.get_permission_query_conditions"
}

jinja = {"methods": ["amt_jobs.quotation_qr.quotation_qr"]}
