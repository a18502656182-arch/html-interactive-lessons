// Check the actual embedded drawing code against independent pitch anchors.
const fs=require('fs'),vm=require('vm'),assert=require('assert').strict
const read=name=>fs.readFileSync('./'+name+'.html','utf8').split('<script>')[1].split('</script>')[0]
const a=read('云端音乐厅')
let ctx={}
vm.runInNewContext(a.slice(a.indexOf('const ranges='),a.indexOf('const defaults='))+';this.api={note,midi,pitch,staff}',ctx)
const {note,midi,pitch,staff}=ctx.api
let count=0
for(let [c,list,anchor] of [[0,'A3 B3 C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6',292],[1,'E2 F2 G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4 D4 E4',262]]){
 const l=list.split(' ')
 for(const [i,expected] of l.entries()){
 const d=(c?16:26)+i,svg=note(String(c)+d,300),center=Number(svg.match(/cy="(\d+)"/)[1]),letter=expected[0]
 assert.equal(pitch(d),expected);assert.equal(center,anchor-15*i)
 assert.equal(midi(d),60+(+expected[1]-4)*12+'C D EF G A B'.indexOf(letter))
 const ledger=[52,82,262,292].filter(y=>y<112?center<=y:center>=y)
 assert.deepEqual([...svg.matchAll(/M-32 (\d+)h64/g)].map(m=>+m[1]).sort((a,b)=>a-b),ledger)
 count++
 }
 assert(staff(c,1000).includes(c?'#fclef':'#gclef'))
}

const data=read('地鼠拼装队')
const words=JSON.parse(data.match(/,groups=(\[.*?\]);/)[1]),api={groups:words}
vm.runInNewContext(data.slice(data.indexOf('const defaults='),data.indexOf('const parseWords='))+';this.d={rhyme,sets,triples}',api)
const {rhyme,sets,triples}=api.d
for(const [j,row] of words.entries()){
 assert.equal(row.length,15)
 for(const w of row){assert.match(w,/^[^aeiou][aeiou][^aeiou]$/);assert.equal(w[1],'aeiou'[j])}
 assert(fs.existsSync('source/assets/'+'aeiou'[j]+'.webp'))
 assert(rhyme[j].every(w=>w.slice(1)===['at','en','ig','op','ug'][j]&&words.flat().includes(w)))
 assert(triples.flat().some(w=>row.includes(w)))
}
assert.equal(new Set(words.flat()).size,75)
for(const set of sets)assert(set.every(w=>w.length===3&&w[0]===set[0][0]&&w[2]===set[0][2]&&'aeiou'.includes(w[1])))
const ns=JSON.parse(a.match(/wordNotes=(\[.*?\])/)[1].replaceAll("'",'"'))
for(const w of ns)assert.match(w,/^[A-G]{3,4}$/)
const songs=a.match(/songs=\['([1-7]+)','([1-7]+)'\]/)
assert.equal(songs[1],['334554321123322','334554321123211','22312343123432125','334554321123211'].join(''))
assert.equal(songs[2],['3212333','222355','3212333','3223211'].join(''))
console.log(count,'pitch/clef anchors, MIDI, ledger lines; 2 tunes;',ns.length,'note words; 75 CVC spellings;',rhyme.flat().length,'rhymes;',triples.length,'listening groups')
