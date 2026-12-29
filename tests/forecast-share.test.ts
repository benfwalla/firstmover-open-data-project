import { expect, test } from 'bun:test';
import neighborhoodData from '../src/data/forecaster-neighborhoods.json';
import { forecastSharePath, parseForecastShare, neighborhoodForecastPath } from '../src/lib/forecast-share';
const selected = neighborhoodData.filter(n=>['Kips Bay','East Village'].includes(n.name)).map(n=>n.id);
const criteria={ids:selected,minPrice:2900,maxPrice:4400,bedrooms:[0,1],minBathroom:1.5};
test('share restores exact selections without URL query, account or cached result',()=>{
  const path=forecastSharePath(criteria,'share');
  const url=new URL(path,'https://www.firstmovernyc.com');
  expect(url.search).toBe('');
  expect(parseForecastShare(url.hash)).toEqual({...criteria,via:'share'});
  expect(url.hash).not.toContain('user');
});
test('comparison uses same filters and is distinct from share referrals',()=>{
  const url=new URL(forecastSharePath({...criteria,bedrooms:[],minBathroom:0},'compare'),'https://example.com');
  expect(parseForecastShare(url.hash)).toEqual({...criteria,bedrooms:[],minBathroom:0,via:'compare'});
});
test('rejects malformed, unsupported, invalid and oversized inputs',()=>{
  const hash=(q:object)=>new URL(forecastSharePath({...criteria,...q},'share'),'https://example.com').hash;
  for(const q of [{ids:[]},{ids:[1]},{ids:[999999]},{minPrice:-1},{maxPrice:1},{maxPrice:100001},{bedrooms:[9]},{minBathroom:7}]) expect(parseForecastShare(hash(q))).toBeNull();
  expect(parseForecastShare(hash({})+'&min=500')).toBeNull();
  expect(parseForecastShare(hash({})+'&email=test')).toBeNull();
  expect(parseForecastShare(hash({}).replace('fm=1','fm=2'))).toBeNull();
  expect(parseForecastShare('#'+'a'.repeat(2501))).toBeNull();
});

test('neighborhood handoff seeds only the named neighborhood with neutral editable defaults',()=>{
  for (const [slug,id] of [['west-village',157],['upper-east-side',140]] as const) {
    const url=new URL(neighborhoodForecastPath(slug),'https://example.com');
    expect(url.pathname).toBe('/tools/notification-forecast');
    expect(url.search).toBe('');
    expect(parseForecastShare(url.hash)).toEqual({ids:[id],minPrice:2500,maxPrice:5000,bedrooms:[],minBathroom:0,via:'neighborhood'});
  }
  expect(neighborhoodForecastPath('east-village')).toBe('/tools/notification-forecast');
  expect(neighborhoodForecastPath('not-a-neighborhood')).toBe('/tools/notification-forecast');
});
