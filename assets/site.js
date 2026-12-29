const $=s=>document.querySelector(s)
const root=document.documentElement
const english=root.lang==='en'
const language=$('#language')
if(language){
  const target=new URL(language.href)
  const topic=new URLSearchParams(location.search).get('topic')
  const peer=[...document.querySelectorAll('[data-peer]')].find(a=>a.dataset.filter===topic)
  if(peer)target.searchParams.set('topic',peer.dataset.peer)
  function syncLanguageLink(){
    target.hash=location.hash
    language.href=target.href
  }
  syncLanguageLink()
  window.addEventListener('hashchange',syncLanguageLink)
}
$('#mode').onclick=()=>{
  root.dataset.mode=root.dataset.mode==='dark'?'light':'dark'
  try{localStorage.setItem('mode',root.dataset.mode)}catch{}
}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open'))
const dialog=$('#finder'),q=$('#finder input')
function search(){
  const terms=q.value.trim().toLowerCase().split(/\s+/)
  const hits=window.posts.filter(p=>terms.every(t=>[p.title,p.topic,p.summary,p.text].join(' ').toLowerCase().includes(t)))
  const results=$('#results')
  results.replaceChildren()
  for(const p of hits){
    const a=document.createElement('a'),info=document.createElement('small')
    a.href=p.href
    info.textContent=p.topic+'  ·  '+p.date
    a.append(info,p.title)
    results.append(a)
  }
  if(!hits.length)results.textContent=english?'No matches. Try a different keyword.':'没有找到相关文章，试试其他关键词。'
}
function openSearch(){
  q.value=''
  search()
  dialog.showModal()
  q.focus()
}
$('#search').onclick=openSearch
q.oninput=search
q.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#results a')?.click()}
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.querySelector('form').onsubmit=e=>{
  if(!e.submitter){e.preventDefault();$('#results a')?.click()}
}
document.addEventListener('keydown',e=>{
  if(!$('#details').open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}
  if(e.key==='Escape'&&$('#nav').classList.contains('open'))$('#menu').click()
})
if($('.filters')){
 const links=[...document.querySelectorAll('[data-filter]')]
 const chosen=new URLSearchParams(location.search).get('topic')
 const topic=links.some(a=>a.dataset.filter===chosen)?chosen:''
 for(const a of links)if(a.dataset.filter===topic)a.setAttribute('aria-current','page')
 for(const a of document.querySelectorAll('.entry'))a.hidden=!!topic&&a.dataset.topic!==topic
 $('#none').hidden=!topic||!!$('.entry:not([hidden])')
}

const details=$('#details'), content=$('#details section')
details.querySelector('.dismiss').onclick=()=>details.close()
details.onclick=e=>{if(e.target===details)details.close()}
for (const button of document.querySelectorAll('.cite')){
  button.onclick=()=>{
    const bib=document.getElementById('bib-'+button.dataset.id).content.textContent
    details.className='citation'
    content.innerHTML='<h2>BibTeX</h2><pre tabindex="0"></pre><button class="copy">' + (english?'Copy citation':'复制引用') + '</button>'
    const pre=content.querySelector('pre'),copy=content.querySelector('.copy')
    pre.textContent=bib
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(bib)
        copy.textContent=english?'Copied':'已复制'
      }catch{
        const range=document.createRange()
        range.selectNodeContents(pre)
        getSelection().removeAllRanges()
        getSelection().addRange(range)
        copy.textContent=english?'Selected. Press ⌘C or Ctrl+C':'已选中，请按 ⌘C 或 Ctrl+C'
      }
    }
    details.showModal()
  }
}
if($('.plates')){
  const gallery=$('.plates')
  const images=[...gallery.querySelectorAll('.sketch img')]
  const captions=[...gallery.querySelectorAll('.caption>div')]
  let current=0
  function turn(step){
    images[current].hidden=captions[current].hidden=true
    current=(current+step+images.length)%images.length
    images[current].hidden=captions[current].hidden=false
    if(details.open)showPhoto()
  }
  function showPhoto(){
    details.className='photo'
    content.replaceChildren(captions[current].querySelector('template').content.cloneNode(true))
    if(!details.open)details.showModal()
  }
  for(const b of document.querySelectorAll('.photo-title,#zoom'))b.onclick=showPhoto
  $('#prev').onclick=()=>turn(-1)
  $('#next').onclick=()=>turn(1)
  gallery.onkeydown=details.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)&&!details.classList.contains('citation')){
      e.preventDefault()
      turn(e.key==='ArrowLeft'?-1:1)
    }
  }
  details.onclose=()=>{details.className=''}
  let start
  const sketch=$('.sketch')
  sketch.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('button'))return
    start=e.clientX
    sketch.setPointerCapture(e.pointerId)
  }
  sketch.onpointerup=e=>{
    if(!e.isPrimary||start===undefined)return
    const distance=e.clientX-start
    if(Math.abs(distance)>35)turn(distance<0?1:-1)
    else if(Math.abs(distance)<7)showPhoto()
    start=undefined
  }
  sketch.onpointercancel=()=>{start=undefined}
}
