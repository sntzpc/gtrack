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

// BAR STATUS PENGGUNAAN LOCAL STORAGE
        function getLocalStorageUsage() {
            let total = 0;
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                const val = localStorage.getItem(key);
                total += key.length + (val ? val.length : 0);
            }
            return total;
        }

        function updateStorageBar() {
            const usedBytes = getLocalStorageUsage();
            const maxBytes = 5 * 1024 * 1024;
            const freeBytes = Math.max(maxBytes - usedBytes, 0);
            const percent = Math.min(usedBytes / maxBytes * 100, 100);
            let color = "#3498db";
            if (percent > 80) color = "#e74c3c";
            else if (percent > 60) color = "#f1c40f";

            // Update bar
            const bar = document.getElementById("storage-bar");
            bar.style.width = percent + "%";
            bar.style.background = color;

            // Info teks
            const freeMB = (freeBytes / (1024 * 1024)).toFixed(2);
            const maxMB = (maxBytes / (1024 * 1024)).toFixed(0);
            let info = `${freeMB} MB free of ${maxMB} MB`;

            const infoText = document.getElementById("storage-info-text");
            infoText.textContent = info;
        }

        document.addEventListener("DOMContentLoaded", function () {
            updateStorageBar();
        });