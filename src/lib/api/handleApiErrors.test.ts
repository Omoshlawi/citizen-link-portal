import { AxiosError } from 'axios';
import handleApiErrors from './handleApiErrors';

const refused = (errors: object) =>
  new AxiosError('Bad request', undefined, undefined, undefined, {
    status: 400,
    data: { errors },
  } as any);

describe('handleApiErrors', () => {
  it('reads the general message and one per field', () => {
    expect(
      handleApiErrors(refused({ _errors: ['No'], name: { _errors: ['Too long', 'Taken'] } }))
    ).toEqual({ detail: 'No', name: 'Too long, Taken' });
  });

  it('reads messages nested in lists', () => {
    expect(handleApiErrors(refused({ ids: { '0': { _errors: ['Unknown'] } } }))).toEqual({
      ids: 'Unknown',
    });
  });

  it('does not break on a shape it does not know', () => {
    expect(handleApiErrors(refused({ status: {} }))).toEqual({ status: '' });
  });
});
