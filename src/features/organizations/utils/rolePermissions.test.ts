import { givesAwayControl, withRolesVisible } from './rolePermissions';

describe('role permissions', () => {
  it('warns about inviting and changing roles only', () => {
    expect(givesAwayControl({ invitation: ['create'] })).toBe(true);
    expect(givesAwayControl({ member: ['update'] })).toBe(true);
    expect(givesAwayControl({ member: ['delete'], custody: ['approve'] })).toBe(false);
  });

  it('lets people who give roles see them', () => {
    expect(withRolesVisible({ invitation: ['create'] }).ac).toEqual(['read']);
    expect(withRolesVisible({ ac: ['update'] }).ac).toEqual(['read', 'update']);
  });

  it('leaves other roles alone', () => {
    const permission = { custody: ['view'] };
    expect(withRolesVisible(permission)).toBe(permission);
  });
});
