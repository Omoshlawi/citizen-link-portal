import { OpeningHours } from './openingHours';

describe('OpeningHours', () => {
  it('writes back exactly what it read', () => {
    const periods = ['mon 08:00-13:00', 'mon 14:00-17:00', 'sat 09:00-24:00'];
    expect(OpeningHours.format(OpeningHours.parse(periods))).toEqual(periods);
    expect(OpeningHours.problem(periods)).toBeUndefined();
  });

  it.each([
    [['mon 08:00-'], 'Fill in both times, or remove the hours'],
    [['mon 17:00-08:00'], 'Closing time must be after opening time'],
    [['mon 08:00-12:00', 'mon 11:00-17:00'], 'Hours on the same day must not overlap'],
  ])('refuses %j', (periods, problem) => {
    expect(OpeningHours.problem(periods)).toBe(problem);
  });

  it('allows the same hours on different days', () => {
    expect(OpeningHours.problem(['mon 08:00-17:00', 'tue 08:00-17:00'])).toBeUndefined();
  });
});
