import { organizationPath, samePageIn } from './utils';

describe('organizationPath', () => {
  it('leads to the dashboard, or a page in it', () => {
    expect(organizationPath('juja-police')).toBe('/organization/juja-police');
    expect(organizationPath('juja-police', 'cases')).toBe('/organization/juja-police/cases');
  });
});

describe('samePageIn', () => {
  it.each([
    ['/organization/juja-school/cases', '/organization/juja-police/cases'],
    ['/organization/juja-school/cases?page=3', '/organization/juja-police/cases'],
    // One record belongs to the organization being left
    ['/organization/juja-school/claims/123/attachments', '/organization/juja-police/claims'],
    ['/organization/juja-school', '/organization/juja-police'],
    ['/dashboard/cases', '/organization/juja-police'],
    ['https://elsewhere.example/organization/a/cases', '/organization/juja-police'],
    [null, '/organization/juja-police'],
  ])('from %s goes to %s', (from, to) => {
    expect(samePageIn('juja-police', from)).toBe(to);
  });
});
