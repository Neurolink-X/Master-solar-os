import test from 'node:test';
import assert from 'node:assert/strict';
import {GOOGLE_CALLBACK,ACCOUNT_PATH,parseGoogleCallback,isVerifiedIdentity} from '../lib/google-oauth.mjs';
test('canonical HTTPS redirect and fixed account destination',()=>{assert.equal(GOOGLE_CALLBACK,'https://master-solar-os.vercel.app/auth/google/callback');assert.equal(ACCOUNT_PATH,'/account')});
test('valid code, external next ignored',()=>assert.equal(parseGoogleCallback('?code=abc-123&next=https://evil.invalid'),'abc-123'));
test('missing duplicate malformed codes, errors, and fragments rejected',()=>{for(const q of ['','?code=a&code=b','?code=a&error=denied','?code=javascript%3Aalert','?code='+('a'.repeat(2049))])assert.equal(parseGoogleCallback(q),null);assert.equal(parseGoogleCallback('?code=a','#access_token=secret'),null)});
test('only confirmed nonanonymous identities accepted',()=>{assert.equal(isVerifiedIdentity({id:'x',email_confirmed_at:'2026-12-01'}),true);assert.equal(isVerifiedIdentity({id:'x',is_anonymous:true,email_confirmed_at:'2026-12-01'}),false);assert.equal(isVerifiedIdentity({id:'x'}),false);assert.equal(isVerifiedIdentity(null),false)});
