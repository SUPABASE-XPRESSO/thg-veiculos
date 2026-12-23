import { createAccessControl } from 'better-auth/plugins/access'
import { adminAc, defaultStatements } from 'better-auth/plugins/admin/access'

export const staffAccessControl = createAccessControl(defaultStatements)

export const staffRoles = {
  admin: staffAccessControl.newRole(adminAc.statements),
  employee: staffAccessControl.newRole({}),
  user: staffAccessControl.newRole({}),
}
