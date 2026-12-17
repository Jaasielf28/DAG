"use strict";
const $ = s => document.querySelector(s);
const destinoWhatsApp = $("#contact-whatsapp").href;
const all = s => [...document.querySelectorAll(s)];
const whatsapp = $("#whatsapp");
const root = document.documentElement;
const themeButton = $("#theme");
function applyTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === "dark";
  themeButton.title = dark ? "Activar modo claro" : "Activar modo oscuro";
  themeButton.setAttribute("aria-label", themeButton.title);
  $('meta[name="theme-color"]').content = dark ? "#101e30" : "#082746";
}
applyTheme(root.dataset.theme);
themeButton.onclick = () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("dag-tema", next); } catch {}
};
const contentsById = {
  basica:[
    "Arroz de 1 kg",
    "Frijol pinto de 1 kg",
    "Aceite vegetal de 800 ml",
    "Azúcar morena Zulka de 900 g",
    "Avena de 380 g",
    "Fideo La Moderna de 200 g",
    "Tomates molidos Del Fuerte de 210 ml|2"
  ],
  intermedia:[
    "Arroz extra de 1 kg",
    "Frijol pinto de 1 kg",
    "Aceite vegetal de 800 ml",
    "Azúcar morena Zulka de 1 kg",
    "Avena de 380 g",
    "Fideo La Moderna de 200 g|2",
    "Galletas Marías de 170 g",
    "Proteína de soya texturizada de 330 g",
    "Leche Nutri o Proti de 1 L",
    "Trigo inflado de 1 kg",
    "Papel higiénico Pétalo de 4 rollos"
  ],
  completa:[
    "Arroz de 1 kg|2",
    "Frijol de 1 kg",
    "Lentejas chicas de 500 g|2",
    "Aceite vegetal de 800 ml",
    "Azúcar morena Zulka de 1 kg",
    "Avena de 380 g",
    "Fideo La Moderna de 200 g|4",
    "Galletas Marías de 170 g|2",
    "Leche Lala o Santa Clara de 1 L",
    "Ensalada de verduras Herdez de 220 g|2",
    "Elote dorado de 220 g",
    "Atún Tuny o Dolores de 133 g|2",
    "Café Legal de 50 g",
    "Papel higiénico Pétalo de 4 rollos de 300 hojas cada uno",
    "Paquete de 100 servilletas",
    "Pasta de dientes Colgate Triple Acción de 75 ml"
  ],
  "kit-limpieza":[
    "Jabón de barra Lirio de 150 g",
    "Detergente Roma de 1 kg",
    "Pasta de dientes Colgate Triple Acción de 75 ml",
    "Clorox de 500 ml",
    "Jabón líquido Salvo de 300 ml"
  ]
};
const products = all("#cards article").map(card => ({
  card,
  name: card.querySelector("h3").textContent,
  title: card.dataset.title,
  price: Number(card.querySelector(".cardtext bdi").textContent),
  image: card.querySelector(".pack").getAttribute("src"),
  items: contentsById[card.id]
}));
const money = n => "$" + n.toLocaleString("es-MX") + " MXN";
const counts = products.map(()=>0);
const product = $("#product"), quote = $("#quote");
const toggle=$("#toggle");
function menu(open){
  toggle.setAttribute("aria-expanded",String(open));
  $("#nav").classList.toggle("expanded",open);
  $("#toggle use").setAttribute("href",open?"#close":"#menu");
}
toggle.onclick=()=>menu(toggle.getAttribute("aria-expanded")!=="true");
document.addEventListener("click",e=>{if(!toggle.contains(e.target)) menu(false)});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && $("#nav").classList.contains("expanded")){menu(false);toggle.focus()}
});
document.addEventListener("focusin",e=>{if(!e.target.closest("header")) menu(false)});
const links=all("nav a");
function highlight(){
  const atEnd=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2;
  const active=atEnd ? links[links.length-1] : links.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.34).pop()||links[0];
  links.forEach(a=>a===active?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"));
}
window.addEventListener("scroll",highlight,{passive:true});
window.addEventListener("resize",highlight);
window.addEventListener("load",highlight);

const tabs=all(".switch button");
function switchView(idx){
  tabs.forEach((btn,i)=>btn.setAttribute("aria-pressed",String(i===idx)));
  $("#contents").hidden=idx===1;
  $("#sheet").hidden=idx===0;
  $("#product .scroll").scrollTop=0;
}
tabs.forEach((b,i)=>b.onclick=()=>switchView(i));
function details(i){
  const p=products[i];
  const title=p.title || p.name;
  $("#productName").textContent=title;
  $("#cost").textContent=money(p.price);
  $("#contents").innerHTML=p.items.map(str=>{
    const [name,count="1"]=str.split("|");
    return `<li><b>${count} ×</b> ${name}</li>`;
  }).join("");
  $("#sheet").href=$("#flyer").src=p.image;
  $("#flyer").alt="Imagen ilustrativa de "+title;
  $("#add").onclick=()=>{product.close();add(i)};
  switchView(0);
  product.showModal();
}
function add(i){
  counts[i]=Math.min(counts[i]+1,99999);
  openQuote();
}
function openQuote(){
  update();
  quote.showModal();
  $("#quote .scroll").scrollTop=0;
}
all("[data-quote]").forEach(b=>b.onclick=openQuote);
all("dialog").forEach(d=>{
  d.querySelector(".close").onclick=()=>d.close();
  d.addEventListener("click",e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) d.close();
  });
});
$("#back").onclick=()=>{quote.close();location.hash="despensas";$("#despensas").scrollIntoView()};

products.forEach((p,i)=>{
  const card=p.card;
  const title=p.title || p.name;
  const units=p.items.reduce((a,s)=>a+Number(s.split("|")[1]||1),0);
  card.querySelector(".cardtext span").textContent=units+" productos";
  card.insertAdjacentHTML("beforeend",`<div class="cardbtns"><button class="btn outline" aria-label="Ver contenido de ${title}">Ver contenido</button><button class="btn navy" aria-label="Cotizar ${title}">Cotizar</button></div>`);
  card.querySelector(".outline").onclick=()=>details(i);
  card.querySelector(".navy").onclick=()=>add(i);
  const row=document.createElement("div");
  row.className="row";
  row.innerHTML=`<div><strong>${p.name}</strong><span>${money(p.price)} c/u</span></div>
    <div class="qty"><button aria-label="Restar una unidad de ${title}">−</button><input type="text" inputmode="numeric" maxlength="5" aria-label="Cantidad de ${title}" value="0"><button aria-label="Sumar una unidad de ${title}">+</button></div>`;
  const input=row.querySelector("input");
  input.onfocus=()=>input.select();
  input.oninput=()=>{
    input.value=input.value.replace(/\D/g,"");
    counts[i]=Number(input.value);
    update(input);
  };
  input.onblur=()=>input.value=counts[i];
  row.querySelectorAll("button").forEach((btn,j)=>btn.onclick=()=>{
    counts[i]=Math.min(99999,Math.max(0,counts[i]+(j?1:-1)));
    update();
  });
  $("#rows").append(row);
});
function update(active){
  let total=0, quantity=0;
  const lines=[];
  all(".qty").forEach((el,i)=>{
    const input=el.querySelector("input");
    if(input!==active)input.value=counts[i];
    el.firstElementChild.disabled=counts[i]===0;
    el.lastElementChild.disabled=counts[i]===99999;
    const sub=counts[i]*products[i].price;
    total+=sub;
    quantity+=counts[i];
    if(sub)lines.push(counts[i]+" × "+products[i].name+" — "+money(sub));
  });
  $("#amount").textContent=money(total);
  const counter=$("#counter");
  counter.textContent=quantity;
  counter.hidden=!quantity;
  counter.classList.toggle("wide",quantity>99);
  $(".quote-link").setAttribute("aria-label",quantity
    ? `Mi cotización, ${quantity} ${quantity===1?"unidad":"unidades"}`
    : "Mi cotización");
  $("#copy").disabled=!quantity;
  $("#clear-quote").disabled=!quantity;
  $("#message").hidden=true;
  $("#status").textContent="";
  const message = quantity ? [
    "Hola, DAG. Me gustaría cotizar el siguiente pedido.",
    "",
    ...lines,
    "",
    "Total estimado: " + money(total),
    "",
    "¿Me pueden confirmar disponibilidad, precio final y opciones de entrega?"
  ].join("\n") : "";
  $("#message").value = message;
  whatsapp.setAttribute("aria-disabled", String(!quantity));
  if (quantity) {
    whatsapp.href = destinoWhatsApp + "?text=" + encodeURIComponent(message);
  } else {
    whatsapp.removeAttribute("href");
  }
}
$("#clear-quote").onclick=()=>{
  counts.fill(0);
  update();
  $("#quote .scroll").scrollTop=0;
};
$("#copy").onclick=async()=>{
  const message=$("#message");
  const text=message.value;
  try{
    await navigator.clipboard.writeText(text);
    if(message.value!==text)return;
    $("#status").textContent="Solicitud copiada. Ya puedes compartirla con ventas.";
  }catch{
    if(message.value!==text)return;
    message.hidden=false;
    message.focus();
    message.select();
    $("#status").textContent="Copia el texto seleccionado para compartirlo con ventas.";
  }
  $("#status").scrollIntoView({block:"nearest"});
};
update();

// Dos grupos del mismo ancho permiten que la tira vuelva al inicio sin saltos.
const brands = $("#brands");
for (const logo of [...brands.children]) {
  const slot = document.createElement("span");
  slot.className = "brand-slot";
  logo.replaceWith(slot);
  slot.append(logo);
}
const duplicate = brands.cloneNode(true);
duplicate.removeAttribute("id");
duplicate.setAttribute("aria-hidden", "true");
brands.after(duplicate);
const reel = $(".brand-reel");
const motionButton = $("#brand-motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let showAllBrands = false;
function configureReel() {
  const expanded = showAllBrands || reducedMotion.matches;
  reel.classList.toggle("animated", !expanded);
  motionButton.hidden = reducedMotion.matches;
  motionButton.setAttribute("aria-expanded", String(expanded));
  motionButton.title = expanded ? "Volver al carrusel de marcas" : "Ver todas las marcas";
  motionButton.setAttribute("aria-label", motionButton.title);
}
motionButton.onclick = () => {
  showAllBrands = !showAllBrands;
  configureReel();
};
configureReel();
reducedMotion.addEventListener("change", configureReel);

// El contenido sigue visible sin JavaScript o sin IntersectionObserver.
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("enter");
      observer.unobserve(entry.target);
    }
  }, {rootMargin: "0px 0px -12px 0px"});
  all(".benefits .wrap, .catalog .title, .catalog .sub, .cards article, .catalog .note, #galeria .title, .gallery-photos img, #marcas .title, .brand-reel, .company > *, .location > *, footer .wrap")
    .forEach(element => reveal.observe(element));
}

