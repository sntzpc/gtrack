import { state } from './state.js';
import { initStorage } from './storage.js';
import { toast, nanoid, fmt, fmtDate, qs, qsa, collapseNavbar } from './ui.js';
import { DashboardPage } from './pages/dashboard.js';
import { PurchasesPage } from './pages/purchases.js';
import { UsagesPage } from './pages/usages.js';
import { InventoryPage } from './pages/inventory.js';
import { ProductsPage } from './pages/products.js';
import { ReportsPage } from './pages/reports.js';
import { SyncPage, updateLastSyncLabel } from './pages/sync.js';
import { SettingsPage } from './pages/settings.js';
import { Scanner } from './scanner.js';

// ===== App Bootstrap =====
const routes = {
  '#dashboard': DashboardPage,
  '#purchases': PurchasesPage,
  '#usages': UsagesPage,
  '#inventory': InventoryPage,
  '#products': ProductsPage,
  '#reports': ReportsPage,
  '#sync': SyncPage,
  '#settings': SettingsPage,
};

function renderRoute(hash){
  const root = document.getElementById('appRoot');
  const Page = routes[hash] || routes['#dashboard'];
  root.innerHTML = '';
  const page = new Page();
  root.appendChild(page.el);
  page.onMount?.();
  // update active nav link
  document.querySelectorAll('.navbar .nav-link').forEach(a=>{
    if(a.getAttribute('href')===hash) a.classList.add('active'); else a.classList.remove('active');
  });
  collapseNavbar(); // auto-hide navbar on mobile after nav click
}

function onHashChange(){
  renderRoute(location.hash || '#dashboard');
}

async function main(){
  initStorage();
  // setup nav auto-hide on click
  document.querySelectorAll('.navbar .nav-link[data-route]').forEach(a=>{
    a.addEventListener('click', ()=>{
      // collapse handled in renderRoute; also scroll to top
      window.scrollTo({top:0, behavior:'smooth'});
    });
  });
  // scanner (singleton)
  Scanner.init();
  renderRoute(location.hash || '#dashboard');
  window.addEventListener('hashchange', onHashChange);
  updateLastSyncLabel();
}

document.addEventListener('DOMContentLoaded', main);
