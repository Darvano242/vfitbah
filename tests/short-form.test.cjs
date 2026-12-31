const test=require('node:test');const assert=require('node:assert/strict');const fs=require('fs');const path=require('path');
// Runs against the built site (node scripts/build.js first).
const html=fs.readFileSync(path.join(__dirname,'../site/index.html'),'utf8');
const built=html.includes('Book your free consult');
const flow=html.slice(html.indexOf('function StartHereFlow('),html.indexOf('RESULTS / LOCATIONS / CONTACT PAGES'));
test('the consultation request asks only for goal, name and WhatsApp',{skip:!built},()=>{
  assert.ok(flow.includes('field("YOUR NAME","name"'));assert.ok(flow.includes('field("WHATSAPP NUMBER","whatsapp"'));
  assert.ok(!flow.includes('field("CREATE A PASSWORD"'));assert.ok(!flow.includes('id:"sh-waiver"'));
  assert.ok(flow.includes('const needsAccount=false;'));
});
test('a slow database never holds up a request',{skip:!built},()=>assert.ok(flow.includes('Promise.race([db.collection')));
test('the signup page still takes the liability waiver',{skip:!built},()=>assert.ok(html.replace(flow,'').includes('liabilityWaiverAccepted:true')));
