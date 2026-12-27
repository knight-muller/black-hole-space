const key="black-hole-theme"
try{document.documentElement.dataset.theme=localStorage.getItem(key)==="light"?"light":"dark"}catch{}
document.addEventListener("DOMContentLoaded",()=>{
 const q=s=>document.querySelector(s)
 q(".theme-switch")?.addEventListener("click",()=>{
 const t=document.documentElement.dataset.theme==="light"?"dark":"light"
 document.documentElement.dataset.theme=t
 try{localStorage.setItem(key,t)}catch{}
 })
 const menu=q(".mobile-nav")
 document.addEventListener("click",e=>{if(menu&&!menu.contains(e.target))menu.open=false})
 document.addEventListener("keydown",e=>{if(menu&&e.key==="Escape")menu.open=false})
 const params=new URLSearchParams(location.search)
 const page=document.body.dataset.page
 function filter(text){
 let visible=0
 for(const a of document.querySelectorAll("main .btiles>a,main .blist>a")){
 a.hidden=page==="projects"?!!text&&a.querySelector("small").textContent.split("·")[0].trim()!==text:!a.textContent.toLowerCase().includes(text.toLowerCase().trim())
 if(!a.hidden)visible++
 }
 if(q("#noMatches"))q("#noMatches").hidden=visible>0
 }
 if(page==="projects"){
 const c=params.get("category")
 filter(c||"")
 document.querySelectorAll("[data-category]").forEach(a=>{if(a.dataset.category===c)a.className="bprimary"})
 }
 if(page==="search"){
 const input=q("input[name=q]")
 input.value=params.get("q")||""
 filter(input.value)
 input.addEventListener("input",()=>filter(input.value))
 }
 const translation={"首页":"Home","项目广场":"Projects","知识中心":"Knowledge","资源中心":"Resources","技术社区":"Community","开发者":"Developers","登录 / 注册":"Sign in / Join","探索工程项目":"Explore projects","创建我的空间":"Create my space","推荐工程项目":"Featured projects","查看全部项目":"All projects","最新公开项目":"Latest projects","最新技术文章":"Latest articles","开源工程资源":"Open resources","活跃开发者":"Active developers","优秀组织与团队":"Teams","技术分类":"Engineering fields","公开数据统计":"Public statistics","查看全部":"View all","连接工程创意，记录技术探索，共享开发成果。":"Connect ideas, document discoveries and share your engineering work.","发布内容":"Publish","我的空间":"Workspace","消息通知":"Notifications","全站搜索":"Search","搜索":"Search","菜单":"Menu","暂无内容":"No entries yet","黑洞空间":"Black Hole Space"}
 const lang=q(".btools button:not(.theme-switch)")
 let en=false
 try{en=localStorage.getItem("bhs-lang")==="en"}catch{}
 function render(){
 document.documentElement.lang=en?"en":"zh-CN"
 if(lang)lang.textContent=en?"中文":"EN"
 for(const el of document.querySelectorAll("header a,header summary,main h1,main h2,.bhorizon p,.bhead a,.brow a,.bempty,main form button")){
 for(const node of el.childNodes)if(node.nodeType===3){
 const cn=node.original||node.textContent.trim()
 if(Object.hasOwn(translation,cn)){node.original=cn;node.textContent=en?translation[cn]:cn}
 }
 }
 }
 render()
 lang?.addEventListener("click",()=>{en=!en;render();try{localStorage.setItem("bhs-lang",en?"en":"zh")}catch{}})
 if(!page&&/^#(community|docs|cad|demos|post-)/.test(location.hash))location.replace("./discussions.html"+location.hash)
 const nav=q(".engineering-nav")
 if(nav){const links=[...nav.querySelectorAll("a[href^='#']")]
 function update(){const active=links.filter(a=>document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<=nav.getBoundingClientRect().bottom+36).pop()||links[0];links.forEach(a=>a===active?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"))}
 window.addEventListener("scroll",update,{passive:true});update()}
})
