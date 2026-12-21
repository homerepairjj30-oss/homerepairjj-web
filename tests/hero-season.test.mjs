import {getSeason} from '../hero-season.mjs';
import assert from 'node:assert/strict';
const examples = {
  '2026-11-30T22:59:59Z':'autumn',
  '2026-11-30T23:00:00Z':'christmas',
  '2026-12-21T11:00:00Z':'christmas',
  '2027-01-06T22:59:59Z':'christmas',
  '2027-01-06T23:00:00Z':'winter',
  '2027-03-19T22:59:59Z':'winter',
  '2027-03-19T23:00:00Z':'spring',
  '2027-06-20T21:59:59Z':'spring',
  '2027-06-20T22:00:00Z':'summer',
  '2027-09-22T21:59:59Z':'summer',
  '2027-09-22T22:00:00Z':'autumn',
  '2027-11-30T23:00:00Z':'christmas',
  '2028-02-29T11:00:00Z':'winter'
};
for(const [date, expected] of Object.entries(examples)) assert.equal(getSeason(new Date(date)),expected,date);
for(const season of ['original','christmas','winter','spring','summer','autumn']) assert.equal(getSeason(new Date('2027-04-04'),season),season);
assert.equal(getSeason(new Date('2027-04-04'),'invalid'),'spring');
console.log('20 comprobaciones de calendario y modo manual: OK');
