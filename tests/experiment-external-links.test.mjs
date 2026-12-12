import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isCompanyLink,isBrowserLink} from '../apps/mobile/services/experiment-loading.ts';
import {readFileSync} from 'node:fs';
test('company links and external reference destinations are classified safely',()=>{
 const cases=[["https://otaga.in/",true,true],["https://www.otaga.in/about",true,true],["https://edu.otaga.in/experiments",false,true],["https://otaga.in.evil.example/",false,true],["https://otaga.in@evil.example/",false,false],["https://otaga.in:444/",false,true],["javascript:alert(1)",false,false],["about:blank",false,false],["https://ncert.nic.in/",false,true],["http://otaga.in/",false,true],["not a URL",false,false]];
 for(const [v,a,b] of cases){assert.equal(isCompanyLink(v),a,v);assert.equal(isBrowserLink(v),b,v);}
});
test('newest experiment footer links open separately with safe rel attributes',()=>{
 for(const slug of ['stokes-viscosity','resonance-column','newton-cooling']){
 const html=readFileSync(new URL('../apps/web/public/experiments/physics/'+slug+'/index.html',import.meta.url),'utf8');
 assert.match(html,/<a href="https:\/\/otaga\.in\/" target="_blank" rel="noopener noreferrer">/);
 }
});