"""
Permission guards for advertisement placement administration.
"""

from app.core.dependencies import require_role

require_placement_manager = require_role("admin", "super_admin")