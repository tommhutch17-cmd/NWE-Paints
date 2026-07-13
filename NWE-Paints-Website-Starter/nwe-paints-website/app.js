const config = window.NWE_CONFIG || {};
const fallbackProducts = [
  {id:"demo-1",title:"Trade Matt Emulsion",category:"interior",price:29.95,vendor:"Decorative paint",image:"",handle:""},
  {id:"demo-2",title:"Smooth Masonry Paint",category:"exterior",price:39.95,vendor:"Exterior protection",image:"",handle:""},
  {id:"demo-3",title:"Heavy Duty Floor Paint",category:"floor",price:34.50,vendor:"Floor coatings",image:"",handle:""},
  {id:"demo-4",title:"Yacht & Boat Enamel",category:"marine",price:27.99,vendor:"Marine",image:"",handle:""},
  {id:"demo-5",title:"Fast Drying Metal Primer",category:"industrial",price:22.75,vendor:"Industrial",image:"",handle:""},
  {id:"demo-6",title:"Interior Clear Varnish",category:"wood",price:18.95,vendor:"Wood finishes",image:"",handle:""},
  {id:"demo-7",title:"Anti-Mould Coating",category:"specialist",price:31.50,vendor:"Specialist",image:"",handle:""},
  {id:"demo-8",title:"Professional Roller Set",category:"tools",price:15.99,vendor:"Tools & sundries",image:"",handle:""},
  {id:"demo-9",title:"Direct-to-Metal Finish",category:"metal",price:26.50,vendor:"Metal protection",image:"",handle:""}
];

let products = [];
let activeCategory = "all";

function money(value, currency="GBP"){
  return new Intl.NumberFormat("en-GB",{style:"currency",currency}).format(value);
}

function productCard(product){
  const image = product.image
    ? `<img loading="lazy" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}">`
    : `<div class="demo-tin">${escapeHtml(product.title.split(" ").slice(0,3).join(" "))}</div>`;
  const action = product.onlineStoreUrl
    ? `<a class="product-btn" href="${escapeHtml(product.onlineStoreUrl)}" target="_blank" rel="noopener">View</a>`
    : `<button class="product-btn" type="button" onclick="demoProductNotice()">View</button>`;
  return `<article class="product-card">
    <div class="product-image">${image}</div>
    <div class="product-info">
      <small>${escapeHtml(product.vendor || product.category || "Paint")}</small>
      <h3>${escapeHtml(product.title)}</h3>
      <div class="product-bottom"><span class="price">${money(product.price,product.currency || "GBP")}</span>${action}</div>
    </div>
  </article>`;
}

function escapeHtml(value=""){
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}

function demoProductNotice(){
  alert("This is a demo product. Connect Shopify in config.js to use the real catalogue and product links.");
}

async function loadShopifyProducts(){
  const shop = config.shopify || {};
  if(!shop.domain || !shop.storefrontToken) return fallbackProducts;
  const query = `query Products {
    products(first: 100) {
      edges { node {
        id title handle vendor onlineStoreUrl
        productType tags
        featuredImage { url altText }
        priceRange { minVariantPrice { amount currencyCode } }
      }}
    }
  }`;
  const response = await fetch(`https://${shop.domain}/api/${shop.apiVersion || "2025-10"}/graphql.json`,{
    method:"POST",
    headers:{"Content-Type":"application/json","X-Shopify-Storefront-Access-Token":shop.storefrontToken},
    body:JSON.stringify({query})
  });
  if(!response.ok) throw new Error("Shopify catalogue could not be loaded.");
  const data = await response.json();
  if(data.errors) throw new Error(data.errors[0]?.message || "Shopify error");
  return data.data.products.edges.map(({node})=>({
    id:node.id,title:node.title,vendor:node.vendor,
    category:categoryFromProduct(node),
    price:Number(node.priceRange.minVariantPrice.amount),
    currency:node.priceRange.minVariantPrice.currencyCode,
    image:node.featuredImage?.url || "",
    onlineStoreUrl:node.onlineStoreUrl || `https://${shop.domain}/products/${node.handle}`
  }));
}

function categoryFromProduct(node){
  const text = `${node.productType} ${(node.tags || []).join(" ")} ${node.title}`.toLowerCase();
  for(const category of ["marine","industrial","interior","exterior","wood","metal","floor","specialist","tools"]){
    if(text.includes(category)) return category;
  }
  if(/masonry|roof/.test(text)) return "exterior";
  if(/varnish|stain|preserver/.test(text)) return "wood";
  if(/roller|brush|tape|abrasive|tool/.test(text)) return "tools";
  return "specialist";
}

function setCatalogStatus(live){
  document.querySelectorAll("#catalog-status").forEach(el=>{
    el.textContent = live ? "Live Shopify catalogue" : "Demo catalogue";
  });
}

function renderFeatured(){
  const target=document.querySelector("#featured-products");
  if(target) target.innerHTML=products.slice(0,4).map(productCard).join("");
}

function renderShop(){
  const target=document.querySelector("#all-products");
  if(!target) return;
  const search=(document.querySelector("#product-search")?.value || "").trim().toLowerCase();
  const sort=document.querySelector("#product-sort")?.value || "featured";
  let filtered=products.filter(p=>(activeCategory==="all" || p.category===activeCategory) && `${p.title} ${p.vendor}`.toLowerCase().includes(search));
  filtered=[...filtered].sort((a,b)=>{
    if(sort==="price-low") return a.price-b.price;
    if(sort==="price-high") return b.price-a.price;
    if(sort==="title") return a.title.localeCompare(b.title);
    return 0;
  });
  target.innerHTML=filtered.map(productCard).join("");
  const count=document.querySelector("#product-count"); if(count) count.textContent=filtered.length;
  const empty=document.querySelector("#empty-state"); if(empty) empty.hidden=filtered.length>0;
}

function initShopFilters(){
  const params=new URLSearchParams(location.search);
  const requested=params.get("category");
  if(requested) activeCategory=requested;
  document.querySelectorAll(".filter-btn").forEach(btn=>{
    btn.classList.toggle("active",btn.dataset.category===activeCategory);
    btn.addEventListener("click",()=>{
      activeCategory=btn.dataset.category;
      document.querySelectorAll(".filter-btn").forEach(b=>b.classList.toggle("active",b===btn));
      renderShop();
    });
  });
  document.querySelector("#product-search")?.addEventListener("input",renderShop);
  document.querySelector("#product-sort")?.addEventListener("change",renderShop);
}

async function submitSupabaseForm(form){
  const supa=config.supabase || {};
  const status=form.querySelector(".form-status");
  if(!supa.url || !supa.anonKey){
    status.textContent="Demo mode: add your Supabase URL and anon key in config.js before publishing the form.";
    status.className="form-status error";
    return;
  }
  const payload=Object.fromEntries(new FormData(form).entries());
  payload.created_at=new Date().toISOString();
  const response=await fetch(`${supa.url}/rest/v1/${form.dataset.table}`,{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "apikey":supa.anonKey,
      "Authorization":`Bearer ${supa.anonKey}`,
      "Prefer":"return=minimal"
    },
    body:JSON.stringify(payload)
  });
  if(!response.ok) throw new Error("The form could not be sent.");
  form.reset();
  status.textContent="Thank you — your enquiry has been received.";
  status.className="form-status success";
}

function initForms(){
  document.querySelectorAll(".supabase-form").forEach(form=>{
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      const button=form.querySelector("button[type=submit]");
      button.disabled=true; button.textContent="Sending…";
      try{await submitSupabaseForm(form)}
      catch(error){
        const status=form.querySelector(".form-status");
        status.textContent=error.message;
        status.className="form-status error";
      } finally {button.disabled=false;button.textContent=button.dataset.original || (form.dataset.table==="trade_applications"?"Submit trade enquiry":form.dataset.table==="colour_match_requests"?"Send enquiry":"Send message")}
    });
  });
}

document.addEventListener("DOMContentLoaded",async()=>{
  document.querySelectorAll("#year").forEach(el=>el.textContent=new Date().getFullYear());
  const menu=document.querySelector(".menu-btn"), nav=document.querySelector(".main-nav");
  menu?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});
  initShopFilters();
  initForms();
  try{
    products=await loadShopifyProducts();
    setCatalogStatus(products!==fallbackProducts);
  }catch(error){
    console.warn(error);
    products=fallbackProducts;
    setCatalogStatus(false);
  }
  renderFeatured();
  renderShop();
});
