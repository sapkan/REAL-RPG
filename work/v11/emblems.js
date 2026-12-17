// Enamel emblems shared by skills, talent branches and the class selector.
function emblem(kind,tone){
 const paths={
 gear:['M16 3H24L25 8L29 10L34 8L38 15L34 19V22L38 25L34 32L29 30L25 32L24 37H16L15 32L11 30L6 32L2 25L6 22V18L2 15L6 8L11 10L15 8ZM14 20a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z','M9 20A11 11 0 0 1 24 10M27 28L31 22'],
 bag:['M13 10V7Q20 0 27 7V10L32 11Q35 13 34 20L36 32Q20 38 4 32L6 20Q5 13 8 11ZM16 10H24V8Q20 5 16 8Z','M8 14Q20 11 32 14M6 19L15 23M25 23L34 19M17 21H23V26H17ZM10 25V30M30 25V30'],
 book:['M9 5L31 3L34 29L12 31Q6 31 9 35L33 33L34 36L10 38Q5 38 5 33V10Q5 6 9 5Z','M11 8L12 28M21 10L26 17L21 24L16 17ZM14 33L18 33'],
 map:['M3 9L14 4L26 8L37 3L36 31L25 36L14 32L3 37Z','M14 5V31M26 9L25 35M6 26L11 20M18 19L22 15M29 14L34 9M29 9L34 14'],
 coin:['M3 20A17 17 0 1 0 37 20A17 17 0 1 0 3 20ZM20 10L27 20L20 30L13 20Z','M7 20A13 13 0 0 1 24 8M32 24Q29 32 20 33M20 17V23'],
 ring:['M7 24A13 13 0 1 0 33 24A13 13 0 1 0 7 24ZM12 24A8 8 0 1 1 28 24A8 8 0 1 1 12 24ZM10 8L15 3H25L30 8L20 14Z','M14 7H26M17 7L20 12L23 7M9 23L11 18'],
 leaf:['M19 37L18 28Q4 29 2 15Q14 15 18 23Q9 11 21 2Q31 14 22 23Q27 15 38 14Q37 28 22 29L22 37Z','M8 20L19 27M20 10V27M22 27L32 19'],
 cap:['M4 21Q6 5 20 4Q34 6 36 21Q31 24 23 23L27 34Q20 38 13 34L17 23Q9 24 4 21Z','M6 20Q20 16 34 20M11 14L14 11M21 9H23M28 13L29 14M19 25L18 32'],
 ore:['M4 32L3 19L8 15L13 19L16 8L22 2L27 9L26 19L33 13L37 18L31 33L19 37Z','M15 10H26M21 11L19 32M6 21L12 31M25 31L32 20M12 20L15 31'],
 pear:['M20 10Q27 10 28 19C49 42 -6 42 12 19Q14 11 20 10ZM20 10Q6 11 6 3Q16 1 20 10ZM20 10L26 2L29 4L23 11Z','M11 30Q8 25 15 21L17 16M13 32L16 33'],
 reed:['M17 37L14 23Q8 24 6 16L5 6L11 5L14 16L18 26L21 16L21 3L27 3L27 15L23 19L21 31Q25 20 35 16Q33 33 21 36ZM14 35Q5 32 3 23Q12 25 14 35Z','M9 9L11 17M24 6V13M24 32L30 24'],
 speaker:['M4 14H11L22 5V35L11 26H4Z','M27 13Q34 20 27 27M31 8Q42 20 31 32'],
 quiet:['M4 14H11L22 5V35L11 26H4Z','M27 14L36 26M27 26L36 14'],

 spear:['M5 32L24 13L19 13L35 4L28 21L27 16L9 36Z','M30 9L15 24 M12 20L19 27 M10 22L17 29'],
 helm:['M7 31V17C7 0 33 0 33 17V31L23 36V23L31 18L21 20V29L18 29V20L9 18L16 23V36Z','M11 14Q12 8 18 8 M20 3V14'],
 crown:['M4 10L14 19L20 5L26 19L36 10L32 31H8Z','M10 27H30 M20 17V23 M3 9L5 7 M34 7L36 9'],
 comet:['M35 3Q29 10 24 24C20 40 0 36 5 21Q8 13 22 10L16 16Z','M10 27Q9 21 18 19 M11 11L22 4 M26 27L35 16'],
 prism:['M20 3L36 31L18 37L4 30Z','M20 5L18 35 M5 29L18 27L34 30 M7 13L13 16 M29 15L36 9'],
 sun:['M20 1L23 12L33 7L29 16L39 20L29 24L33 34L23 28L20 39L17 28L6 34L11 23L1 20L11 16L7 7L17 11Z','M20 14A6 6 0 1 1 19 14'],
 chime:['M5 26Q11 23 11 15C11 2 29 2 29 15Q29 23 35 26V29H5ZM16 31Q20 40 24 31Z','M13 22L15 13 M3 16Q1 12 5 8 M36 8Q39 13 36 16'],
 feather:['M4 36L11 24Q9 8 36 3L30 19L23 20L27 23L13 28Z','M8 31L28 10M15 23L17 16'],
 trumpet:['M5 23L21 15L30 4L36 24L24 20L13 25Q9 35 23 26L28 25Q8 44 8 27L4 28Z','M11 17L15 26 M15 15L19 24 M27 10L31 21'],
 fang:['M5 4Q15 8 33 5Q35 27 8 36Q20 24 17 14L7 14Z','M29 10Q30 17 23 22 M9 9L19 11'],
 veil:['M2 13Q23 18 32 2Q38 20 23 35L22 24L14 37L14 24L6 30Z','M8 17Q24 19 30 9M5 8L11 5'],
 scythe:['M8 35L20 10L5 14L8 7Q34 0 37 25L25 12L12 37Z','M11 9Q26 6 32 16 M11 22L21 26'],

 cut:['M34 4l-2 10-17 16-6-5L27 6zM6 21l13 13-4 1-12-12zM12 31l-5 6-4-4 6-5','M32 7L13 27M7 24l9 9'],
 whirl:['M36 16Q33 1 16 5T5 29Q2 10 20 10Q29 10 29 17T18 25Q25 20 20 15Q41 21 36 16 M4 26Q11 42 28 34Q39 29 36 19Q31 36 12 28L8 22z','M6 20Q11 6 25 8M15 19Q10 29 21 29'],
 shield:['M4 10Q14 9 20 3Q26 9 36 10Q36 30 20 37Q4 30 4 10M20 8L10 13Q10 26 20 32L30 13Z','M20 6V34M16 18L20 12 24 18 20 24z'],
 heart:['M20 35C15 31 1 21 4 12Q9 1 20 11Q32 1 36 12C39 21 25 31 20 35','M8 17Q7 10 14 11M21 15V27M15 21H27'],
 fire:['M20 38Q-1 33 9 13L13 20Q19 15 17 2Q30 8 28 20L33 14Q41 34 20 38','M21 34Q12 32 16 25L19 27 22 17Q30 30 21 34'],
 stars:['M16 3L19 14 29 17 19 20 16 32 13 20 2 17 13 14ZM29 21L31 27 37 29 31 31 29 37 27 31 21 29 27 27ZM31 2L33 7 38 8 33 10 31 15 29 10 25 8 29 7Z','M16 11L18 17 16 23 14 17Z'],
 snow:['M17 6L20 2 23 6 21 15 30 10 35 11 34 16 26 20 34 24 35 29 30 30 21 25 23 34 20 38 17 34 19 25 10 30 5 29 6 24 14 20 6 16 5 11 10 10 19 15Z','M20 13L26 20 20 27 14 20Z'],
 bolt:['M21 4L32 3 21 16 32 16 9 38 16 23 6 23Z','M25 8L14 20H24L16 28'],
 notes:['M12 27V11L33 5V25C31 30 20 30 23 24Q25 20 30 21V13L15 17V31C12 38 0 36 5 29Q7 26 12 27','M14 13L31 8'],
 harp:['M5 5Q18 14 34 5L31 11Q31 33 20 35Q9 33 9 11ZM13 12Q14 28 20 30Q26 28 27 12Z','M15 12L21 29M20 12L23 26M25 12L25 22M12 36H28'],
 moon:['M26 4A17 17 0 1 0 37 26A14 14 0 0 1 26 4M29 10L31 15 36 17 31 19 29 24 27 19 22 17 27 15Z','M10 14Q6 27 19 31'],
 skull:['M9 26Q2 21 7 12Q19-4 33 12Q38 21 31 26L27 27 26 35 14 35 13 27ZM11 17Q9 26 18 22L17 19ZM29 17L23 19 22 22Q31 26 29 17','M18 34V30M22 34V30M19 27L20 25 21 27'],
 ghost:['M6 35Q14 24 8 18Q9 3 21 4Q33 4 32 18Q29 25 37 29Q32 32 26 29L21 37 16 30Z M13 14L19 17 18 20Q13 20 13 14M28 14Q28 20 23 20L22 17Z','M12 11Q16 6 23 7M17 26L20 23 23 26'],
 roll:['M18 8A5 5 0 1 0 28 8 5 5 0 1 0 18 8M33 12Q43 28 25 36Q9 41 4 24L12 28 17 15 30 18 25 22 20 21 18 29Q32 33 33 12','M4 12L13 11M3 18L10 17M11 32L21 34'],
 potion:['M15 5H25V8H23V15Q40 26 26 35H14Q0 26 17 15V8H15ZM11 24Q20 19 29 24L23 17 17 17Z','M13 27Q14 32 18 32M16 10H24M14 22H26']
 }
 const [form,shine]=paths[kind]||paths.stars
 if(['gear','bag','heart','potion','book','map','coin','cut','ring','leaf','cap','ore','pear','reed','speaker','quiet'].includes(kind)){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" stroke-linejoin="round" stroke-linecap="round"><defs><linearGradient id="g" x2=".35" y2="1"><stop stop-color="#fff4ca"/><stop offset=".35" stop-color="'+tone+'"/><stop offset=".65" stop-color="'+tone+'"/><stop offset="1" stop-color="#50302c"/></linearGradient></defs><path d="'+form+'" fill="url(#g)" fill-rule="evenodd" stroke="#0d1020" stroke-width="3.4"/><path d="'+form+'" stroke="'+tone+'" stroke-width="1.15" fill="none"/><path d="'+shine+'" transform="translate(.6 1)" stroke="#362236" stroke-width="2.4" fill="none" opacity=".84"/><path d="'+shine+'" stroke="#ffefc8" stroke-width="1.45" fill="none"/></svg>'
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><path fill="'+tone+'" stroke="#161324" stroke-width="3" fill-rule="evenodd" d="'+form+'"/><path fill="none" stroke="'+tone+'" stroke-width="1.1" d="'+form+'"/><path fill="none" stroke="#fffae1" stroke-width="1.65" d="'+shine+'"/></svg>'
}
const spellIcons=new Map()
function enamelURL(symbol,tone){
 const key=symbol+tone
 if(!spellIcons.has(key))spellIcons.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(emblem(symbol,tone)))
 return spellIcons.get(key)
}
function spellIcon(job,i){
 const {color,moves}=schools[job],symbol=moves[i][1]
 return enamelURL(symbol,({comet:'#ff8752',sun:'#ffdb62',prism:'#68f1ea',crown:'#ffdc67',helm:'#86e7ff',chime:'#ff9569',feather:'#93dfaa',veil:'#99e9e2',fang:'#fa7969',scythe:'#a8ffb2',fire:'#ff873d',moon:'#dbc3ff',heart:'#ff7c5d',bolt:'#ffe376',skull:'#c5eda2',ghost:'#b4eff3'})[symbol]||color)
}

function reliefIcon(n){
 const tones={gear:'#c59e60',bag:'#bc7544',heart:'#db4050',potion:'#ed5b65',book:'#aa6343',map:'#ddb975',coin:'#eba829',blade:'#a3becd',ring:'#d6af68',sound:'#e7c386',mute:'#c9b897'}
 return Object.hasOwn(tones,n)?enamelURL(({blade:'cut',sound:'speaker',mute:'quiet'})[n]||n,tones[n]):null
}
