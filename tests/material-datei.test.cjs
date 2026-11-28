'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const window = {};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../workshop/material-datei.js'),'utf8'),{window,TextEncoder,Blob});
// Use the central directory, not occurrences of PK in the contents, to check ZIP offsets.
async function readParts(blob){
  const b=Buffer.from(await blob.arrayBuffer()), end=b.length-22, parts=new Map();
  assert.equal(b.readUInt32LE(end),0x06054b50);
  let p=b.readUInt32LE(end+16);
  for(let i=0;i<b.readUInt16LE(end+10);i++){
    assert.equal(b.readUInt32LE(p),0x02014b50);
    const nameLen=b.readUInt16LE(p+28), local=b.readUInt32LE(p+42), len=b.readUInt32LE(p+24);
    const name=b.toString('utf8',p+46,p+46+nameLen);
    assert.equal(b.readUInt32LE(local),0x04034b50);
    assert.equal(b.readUInt16LE(local+8),0);assert.equal(b.readUInt16LE(local+28),0);
    assert.equal(b.readUInt32LE(local+18),len);assert.equal(b.toString('utf8',local+30,local+30+nameLen),name);
    const content=local+30+nameLen;
    parts.set(name,b.toString('utf8',content,content+len));
    p+=46+nameLen+b.readUInt16LE(p+30)+b.readUInt16LE(p+32);
  }
  assert.equal(p,end);return parts;
}
const probe=[['Lernende','Finde: 5 < 8 & 8 > 1.\n\nWie?\n_________'],['Lehrkraft','Nur für mich: ½ und □.']];
for(const format of ['docx','odt']){
  test(format+': editierbares Paket aus dem editierten Text, ohne Lösungen im Schülerexport',async()=>{
    const create=sections=>window.MaterialDatei.build(format,'Meine Aufgabe',sections);
    const selected=await readParts(create(probe.slice(0,1)));
    const both=await readParts(create(probe));
    const file=format==='docx'?'word/document.xml':'content.xml';
    for(const input of [selected.get(file),both.get(file)]){
      assert.match(input,/&lt;/);assert.match(input,/&amp;/);assert.match(input,/&gt;/);assert.match(input,/_________/);
    }
    assert.doesNotMatch(selected.get(file),/Lehrkraft|½|□/);
    assert.match(both.get(file),/Lehrkraft/);assert.match(both.get(file),/½/);assert.match(both.get(file),/□/);
    if(format==='docx'){
      assert.ok(both.has('[Content_Types].xml')&&both.has('word/styles.xml')&&both.has('_rels/.rels'));
      assert.match(both.get(file),/w:pageBreakBefore/);assert.doesNotMatch(selected.get(file),/w:pageBreakBefore/);
    }else{
      assert.equal([...both.keys()][0],'mimetype');assert.equal(both.get('mimetype'),create(probe).type);
      assert.ok(both.has('META-INF/manifest.xml')&&both.has('styles.xml'));
      assert.match(both.get(file),/fo:break-before="page"/);assert.doesNotMatch(selected.get(file),/fo:break-before="page"/);
    }
  });
}
