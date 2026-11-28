// Standalone browser export. Both formats are small XML packages; nothing leaves the device.
(() => {
  'use strict';
  const mime = {
    docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    odt:'application/vnd.oasis.opendocument.text'
  };
  const decl = '<?xml version="1.0" encoding="UTF-8"?>';
  const esc = value => String(value).replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  // ZIP method 0 (stored). ODF requires its mimetype to be the first entry, with no extra field.
  const crcTable = Uint32Array.from({length:256}, (_,n) => {
    for(let i=0;i<8;i++) n=(n&1) ? (0xedb88320^(n>>>1)) : n>>>1;
    return n>>>0;
  });
  const crc32 = bytes => {
    let n=0xffffffff;
    for(const b of bytes)n=crcTable[(n^b)&255]^(n>>>8);
    return (n^0xffffffff)>>>0;
  };
  const header = bytes => {
    const data=new Uint8Array(bytes), view=new DataView(data.buffer);
    return {data,u16:(offset,x)=>view.setUint16(offset,x,true),u32:(offset,x)=>view.setUint32(offset,x,true)};
  };
  function pack(entries, type) {
    const enc=new TextEncoder(), body=[], directory=[];
    let position=0, dirLength=0;
    for(const [filename,text] of entries){
      const name=enc.encode(filename), content=enc.encode(text), crc=crc32(content);
      const loc=header(30); loc.u32(0,0x04034b50); loc.u16(4,20); loc.u16(12,33);
      loc.u32(14,crc); loc.u32(18,content.length); loc.u32(22,content.length); loc.u16(26,name.length);
      body.push(loc.data,name,content);
      const cen=header(46); cen.u32(0,0x02014b50); cen.u16(4,20); cen.u16(6,20); cen.u16(14,33);
      cen.u32(16,crc); cen.u32(20,content.length); cen.u32(24,content.length); cen.u16(28,name.length); cen.u32(42,position);
      directory.push(cen.data,name);
      position+=30+name.length+content.length; dirLength+=46+name.length;
    }
    const end=header(22); end.u32(0,0x06054b50); end.u16(8,entries.length); end.u16(10,entries.length); end.u32(12,dirLength); end.u32(16,position);
    return new Blob([...body,...directory,end.data],{type});
  }

  function pageContent(title, sections){
    const paragraphs=[];
    const add=(role,text,extra={})=>paragraphs.push({role,text,...extra});
    sections.forEach(([audience,content],idx)=>{
      const lines=String(content).replace(/\r\n?/g,'\n').split('\n');
      const hasTitle=/^(?:Förderkarte|Mündlicher Tafelimpuls|Aufgabenpäckchen|Diagnoseblatt|Gesprächshilfe) · /.test(lines[0]);
      // For standard forms the editor's first line is already the descriptive title.
      add('Title',hasTitle ? lines.shift() : title,{newPage:idx>0});
      add('Audience',audience);
      let gap=false;
      for(const line of lines){
        if(!line.trim()){if(gap)add('Normal','');gap=true;continue;}
        const standaloneHeading=/^(?:Einstieg|Übung [12](?: · [^:]+)?|Frage an die Klasse|Zum Schluss allein|Ohne Hilfe weiter|Neue Aufgabe ohne Hilfe|Hinweis zum Abdecken[^:]*|Lösungen und mögliche Begründungen|Meine Entscheidung für die Lerngruppe|Mein Ergebnis und mein Weg:|Platz für die Frage im Gespräch und meine zweite Idee:)$/.test(line);
        const lead=/^((?:Mögliche Kinderantwort [12]|Beobachtungsziel|Lösung zum Einstieg|Beobachtung|Anschlussfrage|Möglicher Förderimpuls|Mögliche Rückfrage|Darauf achten): |(?:Worauf achten|Passt keine Antwort)\? )/.exec(line);
        add(/^_{8,}$/.test(line) ? 'Writing' : standaloneHeading ? 'Heading2' : 'Normal',line,{gap,lead:lead ? lead[0] : ''});gap=false;
      }
    });
    return paragraphs;
  }
  const wns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const relns='http://schemas.openxmlformats.org/package/2006/relationships';
  const relbase='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
  const wordStyles=[
    ['Normal','Normal',24,false,55],['Title','Title',38,true,35],['Audience','Zielgruppe',23,false,140],
    ['Heading2','Heading 2',27,true,45],['Writing','Schreibzeile',24,false,410]
  ].map(([id,label,size,bold,after])=>{
    const keep=['Title','Audience','Heading2'].includes(id) ? '<w:keepNext/>' : '';
    return '<w:style w:type="paragraph" w:styleId="'+id+'"'+(id==='Normal'?' w:default="1"':'')+'><w:name w:val="'+label+'"/><w:pPr>'+keep+'<w:spacing w:after="'+after+'" w:line="276" w:lineRule="auto"/>'+(id==='Heading2'?'<w:outlineLvl w:val="1"/>':'')+'</w:pPr><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>'+(bold?'<w:b/>':'')+'<w:color w:val="000000"/><w:sz w:val="'+size+'"/><w:lang w:val="de-DE"/></w:rPr></w:style>';
  }).join('');
  function word(rows) {
    const run = (text,bold=false) => '<w:r>'+(bold?'<w:rPr><w:b/></w:rPr>':'')+String(text).split('\t').map(s=>'<w:t xml:space="preserve">'+esc(s)+'</w:t>').join('<w:tab/>')+'</w:r>';
    const doc = rows.map(({role,text,newPage,gap,lead})=>'<w:p><w:pPr><w:pStyle w:val="'+role+'"/>'+(newPage?'<w:pageBreakBefore/>':'')+(gap&&role!=='Writing'?'<w:spacing w:before="95"/>':'')+'</w:pPr>'+(lead?run(lead,true)+run(text.slice(lead.length)):run(text))+'</w:p>').join('');
    return [
      ['[Content_Types].xml',decl+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
      ['_rels/.rels',decl+'<Relationships xmlns="'+relns+'"><Relationship Id="rId1" Type="'+relbase+'officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml',decl+'<w:document xmlns:w="'+wns+'"><w:body>'+doc+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1000" w:right="1100" w:bottom="1000" w:left="1100" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>'],
      ['word/_rels/document.xml.rels',decl+'<Relationships xmlns="'+relns+'"><Relationship Id="rId1" Type="'+relbase+'styles" Target="styles.xml"/></Relationships>'],
      ['word/styles.xml',decl+'<w:styles xmlns:w="'+wns+'">'+wordStyles+'</w:styles>']
    ];
  }
  const ons = 'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"';
  function openDocument(rows) {
    const tags = {
      Normal:[12,2.75],Title:[19,1.75,true],Audience:[11.5,7],Heading2:[13.5,2.25,true],Writing:[12,20.5]
    };
    const styles=new Map();
    function style(row){
      const name=row.role+(row.newPage?'New':'')+(row.gap&&row.role!=='Writing'?'Gap':'');
      if(styles.has(name))return name;
      const [size,after,bold]=tags[row.role];
      styles.set(name,'<style:style style:name="'+name+'" style:family="paragraph"><style:paragraph-properties fo:line-height="115%" fo:margin-bottom="'+after+'pt" fo:margin-top="'+(name.endsWith('Gap')?'4.75':'0')+'pt"'+(row.newPage?' fo:break-before="page"':'')+(['Title','Audience','Heading2'].includes(row.role)?' fo:keep-with-next="always"':'')+'/><style:text-properties fo:font-family="Arial" fo:font-size="'+size+'pt" fo:color="#000000" fo:language="de" fo:country="DE"'+(bold?' fo:font-weight="bold"':'')+'/></style:style>');
      return name;
    }
    const txt=s=>esc(s).replace(/( +)|\t/g,(m,spaces)=>spaces ? '<text:s text:c="'+spaces.length+'"/>' : '<text:tab/>');
    const paragraphs = rows.map(row=>{
      const tag=row.role==='Heading2' ? 'text:h' : 'text:p';
      return '<'+tag+' text:style-name="'+style(row)+'"'+(tag==='text:h'?' text:outline-level="2"':'')+'>'+(row.lead?'<text:span text:style-name="Lead">'+txt(row.lead)+'</text:span>'+txt(row.text.slice(row.lead.length)):txt(row.text))+'</'+tag+'>';
    }).join('');
    return [
      ['mimetype',mime.odt],
      ['META-INF/manifest.xml',decl+'<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3"><manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="'+mime.odt+'"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/></manifest:manifest>'],
      ['content.xml',decl+'<office:document-content '+ons+' office:version="1.3"><office:automatic-styles>'+[...styles.values()].join('')+'<style:style style:name="Lead" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style></office:automatic-styles><office:body><office:text>'+paragraphs+'</office:text></office:body></office:document-content>'],
      ['styles.xml',decl+'<office:document-styles '+ons+' office:version="1.3"><office:styles/><office:automatic-styles><style:page-layout style:name="Paper"><style:page-layout-properties fo:page-width="8.5in" fo:page-height="11in" style:print-orientation="portrait" fo:margin-top="0.7in" fo:margin-bottom="0.7in" fo:margin-left="0.76in" fo:margin-right="0.76in"/></style:page-layout></office:automatic-styles><office:master-styles><style:master-page style:name="Standard" style:page-layout-name="Paper"/></office:master-styles></office:document-styles>']
    ];
  }
  window.MaterialDatei = Object.freeze({build(format,title,sections){
    if(!Object.hasOwn(mime,format)) throw new Error('Unbekanntes Dateiformat');
    const rows=pageContent(title,sections);
    return pack(format==='docx'?word(rows):openDocument(rows),mime[format]);
  }});
})();
