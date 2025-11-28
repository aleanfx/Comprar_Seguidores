// Lógica simple para interacción: calculadora, modal y FAQ
const prices = {
  "Seguidores para Instagram": 0.009, // € por unidad aproximado
  "Likes para Instagram": 0.02,
  "Visualizaciones para TikTok": 0.0015
};

const orderBtn = document.getElementById('orderBtn');
const orderModal = document.getElementById('orderModal');
const modalClose = document.getElementById('modalClose');
const orderService = document.getElementById('orderService');
const serviceSelect = document.getElementById('serviceSelect');
const qty = document.getElementById('qty');
const totalPriceEl = document.getElementById('totalPrice');
const modalTotal = document.getElementById('modalTotal');
const quickForm = document.getElementById('quickForm');
const orderForm = document.getElementById('orderForm');
const linkInput = document.getElementById('linkInput');

// Inicializar servicios en selects
function initServices(){
  const keys = Object.keys(prices);
  orderService.innerHTML = keys.map(k=>`<option>${k}</option>`).join('');
  serviceSelect.innerHTML = keys.map(k=>`<option>${k}</option>`).join('');
}
initServices();

function formatEUR(v){ return '$' + v.toFixed(2); }

function updateTotals(){
  const svc = serviceSelect.value;
  const q = Math.max(1, Number(qty.value)||0);
  const price = (prices[svc]||0) * q;
  totalPriceEl.textContent = formatEUR(price);
  modalTotal.textContent = formatEUR(price);
  // keep modal service in sync
  orderService.value = svc;
  orderForm.quantity.value = q;
  // sync quick link into modal target so the modal always shows latest link
  if (linkInput && orderForm.target) {
    orderForm.target.value = linkInput.value;
  }
}

// Eventos interactivos
qty.addEventListener('input', updateTotals);
serviceSelect.addEventListener('change', updateTotals);

// abrir modal
// Removed modal opening from the main "Iniciar sesión" button. Replaced with Google sign-in launcher.
// orderBtn.addEventListener('click', ()=>{
//   orderModal.setAttribute('aria-hidden','false');
//   document.body.style.overflow = 'hidden';
//   updateTotals();
//   setTimeout(()=> orderForm.email.focus(), 200);
// });
//
// modalClose.addEventListener('click', closeModal);
// orderModal.addEventListener('click', (e)=>{ if(e.target === orderModal) closeModal(); });
// function closeModal(){ orderModal.setAttribute('aria-hidden','true'); document.body.style.overflow = ''; }

// NEW: Simulated Google Sign-In popup flow (uses postMessage from popup to parent).
function openFakeGooglePopup() {
  // size & center the popup
  const w = 620, h = 760;
  const left = window.screenX + Math.max(0, (window.outerWidth - w) / 2);
  const top = window.screenY + Math.max(0, (window.outerHeight - h) / 2);
  const popup = window.open('', 'google_signin', `width=${w},height=${h},left=${left},top=${top},resizable=no,scrollbars=no`);

  if (!popup) {
    alert('No se pudo abrir la ventana de inicio de sesión. Permite ventanas emergentes e inténtalo de nuevo.');
    return;
  }

  // Simple HTML UI inside the popup that mimics account selection and posts back to opener.
  const popupHtml = `
    <meta charset="utf-8">
    <style>
      body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;background:#f5f5f7;margin:0;display:flex;align-items:center;justify-content:center;height:100vh}
      /* Zoom the card to appear much closer in the popup */
      .card{width:680px;max-width:98vw;transform:scale(1.12);transform-origin:center center;background:#fff;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,0.14);padding:24px;box-sizing:border-box;text-align:left}
      h1{font-size:20px;margin:0 0 10px}
      p{margin:0 0 16px;color:#444;font-size:15px}
      .account{display:flex;align-items:center;gap:14px;padding:14px;border-radius:12px;border:1px solid #eee;cursor:pointer}
      .avatar{width:56px;height:56px;border-radius:50%;background:#dfe6f3;display:flex;align-items:center;justify-content:center;color:#335;font-weight:800}
      .email{font-weight:600}
      .secondary{font-size:13px;color:#666}
      .foot{margin-top:14px;font-size:12px;color:#888}
      .btn{display:inline-block;margin-top:14px;padding:12px 14px;border-radius:12px;background:#1a73e8;color:#fff;text-decoration:none;font-weight:700}
    </style>
    <div class="card" role="dialog" aria-modal="true">
      <h1>Iniciar sesión</h1>
      <p>Inicia sesión con tu cuenta de Google para continuar</p>

      <div class="account" id="chooseAccount" tabindex="0">
        <div class="avatar">G</div>
        <div>
          <div class="email">usuario.demo@gmail.com</div>
          <div class="secondary">Cuenta de prueba</div>
        </div>
      </div>

      <a class="btn" id="useAnother" href="#" role="button">Usar otra cuenta</a>

      <div class="foot">Esta ventana es una simulación para la demo; no se comparte información.</div>
    </div>

    <script>
      const openerRef = window.opener;
      function sendSuccess() {
        if (!openerRef) return;
        const payload = {
          type: 'google-signin-success',
          profile: {
            name: 'Usuario Demo',
            email: 'usuario.demo@gmail.com',
            picture: ''
          }
        };
        openerRef.postMessage(payload, '*');
        window.close();
      }
      document.getElementById('chooseAccount').addEventListener('click', sendSuccess);
      document.getElementById('chooseAccount').addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' ') sendSuccess(); });
      document.getElementById('useAnother').addEventListener('click', (e)=>{ e.preventDefault(); alert('En una implementación real aquí abrirías la pantalla oficial de Google. (Demo)'); });
    </script>
  `;

  // Load the popup HTML via a blob URL to avoid cross-origin access errors when writing into popup.document
  try {
    const blob = new Blob([popupHtml], { type: 'text/html' });
    const blobUrl = URL.createObjectURL(blob);
    // setting location to blob URL avoids directly touching popup.document (which may be cross-origin in some hosts)
    popup.location.href = blobUrl;
    popup.focus();
    // revoke after a short delay to free memory (popup has already loaded it)
    setTimeout(() => { try { URL.revokeObjectURL(blobUrl); } catch (e) {} }, 2000);
  } catch (err) {
    // fallback: best-effort document.write (wrapped so errors don't break the main page)
    try {
      popup.document.open();
      popup.document.write(popupHtml);
      popup.document.close();
      popup.focus();
    } catch (e) {
      // if even fallback fails, close popup and show message
      try { popup.close(); } catch (ee) {}
      alert('No se pudo cargar la ventana de inicio de sesión en este entorno. Permite ventanas emergentes e inténtalo de nuevo.');
    }
  }
}

// Message listener to receive result from popup and update UI (logged-in state)
window.addEventListener('message', (ev) => {
  try {
    const data = ev.data || {};
    if (data && data.type === 'google-signin-success' && data.profile) {
      const profile = data.profile;
      // Hide the original login button now that the user is signed in
      orderBtn.style.display = 'none';

      // show quick form note when signed in
      const quickNote = document.getElementById('quickFormNote');
      if (quickNote) {
        quickNote.classList.add('show');
        quickNote.setAttribute('aria-hidden','false');
      }

      // add balance display and options button (if not present)
      let balanceWrap = document.getElementById('accountBalanceWrap');
      if (!balanceWrap) {
        balanceWrap = document.createElement('div');
        balanceWrap.id = 'accountBalanceWrap';
        balanceWrap.style.display = 'flex';
        balanceWrap.style.alignItems = 'center';
        balanceWrap.style.gap = '6px'; // tighter gap so balance sits near logo
        balanceWrap.style.minWidth = '0';
        balanceWrap.style.marginLeft = '6px';
        // place the balance where the site title used to be (replace .title)
        const siteTitle = document.querySelector('.title');
        if (siteTitle && siteTitle.parentNode) {
          siteTitle.parentNode.replaceChild(balanceWrap, siteTitle);
        } else {
          // fallback: insert in brand next to logo
          const brandEl = document.querySelector('.brand');
          if (brandEl) brandEl.appendChild(balanceWrap);
        }
      }
      // balance box
      let balanceBox = document.getElementById('accountBalance');
      if (!balanceBox) {
        balanceBox = document.createElement('div');
        balanceBox.id = 'accountBalance';
        balanceBox.className = 'account-balance';
        // add colon after "Saldo" and keep amount compact
        balanceBox.innerHTML = `<div style="font-size:0.86rem;color:var(--muted)">Saldo:</div><div class="amount" id="accountBalanceAmount">$0.00</div>`;
        balanceWrap.appendChild(balanceBox);
      }
      // create a right-aligned wrapper for options + avatar so they stay at the far right
      let rightWrap = document.getElementById('accountRightWrap');
      if (!rightWrap) {
        rightWrap = document.createElement('div');
        rightWrap.id = 'accountRightWrap';
        rightWrap.style.display = 'flex';
        rightWrap.style.alignItems = 'center';
        rightWrap.style.gap = '6px';
        rightWrap.style.marginLeft = 'auto'; // push this group to the far right
        const topbar = document.querySelector('.topbar');
        if (topbar) topbar.appendChild(rightWrap);
      }

      // create a single combined button that contains both avatar and the hamburger lines
      let optionsBtn = document.getElementById('accountOptionsBtn');
      if (!optionsBtn) {
        optionsBtn = document.createElement('button');
        optionsBtn.id = 'accountOptionsBtn';
        optionsBtn.className = 'account-options-btn';
        optionsBtn.type = 'button';
        optionsBtn.setAttribute('aria-label', 'Cuenta');
        // Compact reset
        optionsBtn.style.padding = '4px 6px';
        optionsBtn.style.display = 'inline-flex';
        optionsBtn.style.alignItems = 'center';
        optionsBtn.style.justifyContent = 'center';
        optionsBtn.style.gap = '8px';
        optionsBtn.style.height = '36px';
        optionsBtn.style.borderRadius = '10px';
        optionsBtn.style.background = 'transparent';
        optionsBtn.style.border = '0';
        optionsBtn.style.cursor = 'pointer';
        // inner content: avatar (left) + hamburger (right)
        const avatarEl = document.createElement('div');
        avatarEl.id = 'userAvatar';
        avatarEl.setAttribute('aria-hidden', 'true');
        avatarEl.style.width = '36px';
        avatarEl.style.height = '36px';
        avatarEl.style.borderRadius = '50%';
        avatarEl.style.objectFit = 'cover';
        avatarEl.style.flex = '0 0 36px';
        avatarEl.style.background = profile.picture ? `url(${profile.picture}) center/cover no-repeat` : 'linear-gradient(135deg,#1a73e8,#6ba5ff)';
        avatarEl.style.boxShadow = '0 4px 14px rgba(0,0,0,0.35)';
        avatarEl.style.display = 'inline-block';
        avatarEl.style.minWidth = '36px';
        avatarEl.style.minHeight = '36px';
        avatarEl.style.overflow = 'hidden';
        avatarEl.style.border = '1px solid rgba(255,255,255,0.03)';
        // hamburger
        const ham = document.createElement('span');
        ham.className = 'hamburger';
        ham.style.display = 'inline-block';
        ham.style.width = '20px';
        ham.style.height = '16px';
        ham.style.position = 'relative';
        for (let i = 0; i < 3; i++) {
          const line = document.createElement('i');
          line.style.display = 'block';
          line.style.position = 'absolute';
          line.style.left = '0';
          line.style.right = '0';
          line.style.height = '2px';
          line.style.background = 'linear-gradient(90deg,var(--accent),var(--accent-2))';
          line.style.borderRadius = '2px';
          line.style.opacity = '0.95';
          if (i === 0) line.style.top = '0';
          if (i === 1) line.style.top = '7px';
          if (i === 2) line.style.top = '14px';
          ham.appendChild(line);
        }
        optionsBtn.appendChild(avatarEl);
        optionsBtn.appendChild(ham);
        rightWrap.appendChild(optionsBtn);

        // remove any previously added standalone img element if present
        const oldAvatarImg = document.querySelector('#userAvatar.img-element');
        if (oldAvatarImg) oldAvatarImg.remove();
      }

      // expose local references to avatar for later usage
      const avatar = optionsBtn.querySelector('#userAvatar');

      // Ensure audio elements are reloaded/unlocked after sign-in so sounds keep working
      try {
        // if tick/tiny audio elements exist, attempt a brief unlock/play so future plays are allowed
        if (typeof tickAudio !== 'undefined' && tickAudio) {
          tickAudio.muted = true;
          tickAudio.currentTime = 0;
          tickAudio.play().then(()=> {
            try { tickAudio.pause(); } catch(e){}
            tickAudio.muted = false;
            // mark unlocked flag used by carousel logic
            if (typeof audioUnlocked !== 'undefined') audioUnlocked = true;
          }).catch(()=> {
            // even if play rejected, mark unlocked so calls won't be blocked
            if (typeof audioUnlocked !== 'undefined') audioUnlocked = true;
            tickAudio.muted = false;
          });
        }
        if (typeof tinyAudio !== 'undefined' && tinyAudio) {
          tinyAudio.currentTime = 0;
          tinyAudio.play().then(()=> { tinyAudio.pause(); }).catch(()=>{});
        }
      } catch (e) { /* no-op */ }

      // shared function to close any other account menus
      function closeAccountMenu() {
        const m1 = document.getElementById('avatarAccountMenu');
        if (m1) m1.remove();
        const m2 = document.getElementById('accountMenuDemo');
        if (m2) m2.remove();
        document.removeEventListener('click', outsideAccountClick);
      }
      function outsideAccountClick(e){
        const m = document.getElementById('avatarAccountMenu') || document.getElementById('accountMenuDemo');
        if (!m) return;
        if (!m.contains(e.target) && e.target !== optionsBtn) closeAccountMenu();
      }

      // clicking the combined button toggles the full account menu (profile + actions)
      optionsBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        // if menu exists, remove it
        const existingMenu = document.getElementById('avatarAccountMenu');
        if (existingMenu) { existingMenu.remove(); return; }

        // Close any other menus first
        closeAccountMenu();

        const rect = optionsBtn.getBoundingClientRect();
        const menu = document.createElement('div');
        menu.id = 'avatarAccountMenu';
        menu.className = 'account-menu';
        // position using inline coords so it sits to the right edge and below the button
        menu.style.right = (window.innerWidth - rect.right) + 'px';
        menu.style.top = (rect.bottom + 10) + 'px';
        menu.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 10px 6px 10px;border-bottom:1px solid rgba(255,255,255,0.02);margin-bottom:8px">
            <div class="menu-avatar" aria-hidden="true">${(profile && profile.name ? profile.name.charAt(0) : 'U')}</div>
            <div style="display:flex;flex-direction:column;min-width:0">
              <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${profile.name || 'Cuenta'}</div>
              <div style="font-size:0.86rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${profile.email || ''}</div>
            </div>
          </div>
          <button id="menuDeposit">Depositar fondos <span class="muted">$</span></button>
          <button id="menuOrders">Pedidos</button>
          <button id="menuSignOut" class="danger">Cerrar sesión</button>
        `;
        document.body.appendChild(menu);
        // allow CSS animation to play by adding class after append
        requestAnimationFrame(()=> menu.classList.add('show'));
        document.addEventListener('click', outsideAccountClick);

        document.getElementById('menuDeposit').addEventListener('click', ()=>{
          // Open deposit modal instead of alert
          const depositModal = document.getElementById('depositModal');
          if (depositModal) {
            depositModal.setAttribute('aria-hidden','false');
            document.body.style.overflow = 'hidden';
          }
          closeAccountMenu();
        });
        document.getElementById('menuOrders').addEventListener('click', ()=>{
          // Open the Orders modal (rendered later in the file) and close the account menu
          try {
            // If the global helper exists, use it; otherwise trigger the same behavior as openOrdersModal
            if (typeof openOrdersModal === 'function') {
              openOrdersModal();
            } else {
              // fallback: dispatch a custom event that the orders logic listens for, or directly open modal
              const ev = new Event('openOrdersDemo');
              window.dispatchEvent(ev);
            }
          } catch (e) {
            // last-resort fallback: silently fail (no alert)
            console.error('No se pudo abrir el modal de pedidos.', e);
          }
          closeAccountMenu();
        });
        document.getElementById('menuSignOut').addEventListener('click', ()=>{
          // immediate sign-out (no confirmation)
          try {
            // 1) Show original login button
            orderBtn.style.display = '';
            orderBtn.classList.remove('cta-logged');
            orderBtn.onclick = openFakeGooglePopup;

            // hide quick form note on sign out
            const quickNote = document.getElementById('quickFormNote');
            if (quickNote) {
              quickNote.classList.remove('show');
              quickNote.setAttribute('aria-hidden','true');
            }

            // 2) Remove account UI elements added on sign-in
            if (optionsBtn) optionsBtn.remove();
            const wrap = document.getElementById('accountBalanceWrap');
            if (wrap) wrap.remove();
            const rightWrap = document.getElementById('accountRightWrap');
            if (rightWrap) rightWrap.remove();

            // 3) Restore site title in header where it was replaced
            const brandEl = document.querySelector('.brand');
            // if a .title is missing, recreate it
            if (!document.querySelector('.title') && brandEl) {
              const titleEl = document.createElement('div');
              titleEl.className = 'title';
              titleEl.textContent = 'BoostSocial';
              // insert after logo (logo is the first child)
              if (brandEl.children.length > 0) {
                // attempt to place title in a container similar to original structure
                brandEl.appendChild(titleEl);
              } else {
                brandEl.appendChild(titleEl);
              }
            }

            // 4) Reset quick-form and modal to initial state
            if (serviceSelect) serviceSelect.selectedIndex = 0;
            if (qty) { qty.value = 50; qty.dispatchEvent(new Event('input')); }
            if (linkInput) linkInput.value = '';
            updateTotals();

            // 5) Close any open account menu and ensure body scrolling restored
            closeAccountMenu();
            if (orderModal) {
              orderModal.setAttribute('aria-hidden','true');
              document.body.style.overflow = '';
            }
          } catch (e) {}
        });
      });

      // simulate fetching user wallet balance (demo value). In real app fetch server-side.
      const balAmountEl = document.getElementById('accountBalanceAmount');
      if (balAmountEl) {
        balAmountEl.textContent = '$0.00';
      }

      // ensure clicking the username button toggles an account menu also (existing behavior)
      // The original login button is hidden while signed in, no click handler needed.

      // ensure any existing modal is closed and won't be opened by this button
      if (orderModal) {
        orderModal.setAttribute('aria-hidden','true');
        document.body.style.overflow = '';
      }
    }
  } catch (e) {
    // ignore malformed messages
  }
}, false);

// wire the original login button to the simulated Google flow
orderBtn.addEventListener('click', openFakeGooglePopup);

// Keep modal close handlers functional for other flows (but orderBtn no longer opens modal)
modalClose.addEventListener('click', closeModal);
orderModal.addEventListener('click', (e)=>{ if(e.target === orderModal) closeModal(); });
function closeModal(){ orderModal.setAttribute('aria-hidden','true'); document.body.style.overflow = ''; }

// Seleccionar desde tarjetas
document.querySelectorAll('.pc-cta').forEach(btn=>{
  btn.addEventListener('click', (e)=>{
    const svc = btn.dataset.service || btn.textContent.trim();
    const min = Number(btn.dataset.min) || 50;
    serviceSelect.value = svc;
    qty.value = min;
    updateTotals();
    orderModal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  });
});

// Helper: show/clear inline field errors
function showFieldError(inputEl, msg) {
  if (!inputEl) return;
  clearFieldError(inputEl);
  inputEl.classList.add('input-error');
  const err = document.createElement('div');
  err.className = 'field-error-msg';
  err.setAttribute('role','alert');
  err.textContent = msg;
  // place after the input/select node in the form flow
  if (inputEl.parentNode) {
    // if label wraps input (as in markup), insert after label's last child
    const parent = inputEl.parentNode;
    parent.appendChild(err);
  } else {
    inputEl.insertAdjacentElement('afterend', err);
  }
}
function clearFieldError(inputEl) {
  if (!inputEl) return;
  inputEl.classList.remove('input-error');
  const parent = inputEl.parentNode;
  if (!parent) return;
  const existing = parent.querySelector('.field-error-msg');
  if (existing) existing.remove();
}

// clear errors when user types/changes field
document.addEventListener('input', (e) => {
  const t = e.target;
  if (!t) return;
  if (t.matches('input, select, textarea')) {
    clearFieldError(t);
  }
}, {passive:true});

// Quick form submit (simulado)
quickForm.addEventListener('submit', (e)=>{
  e.preventDefault();

  // Determine signed-in state: we consider the user signed in if accountBalanceWrap exists or the login button is hidden
  const signedIn = !!document.getElementById('accountBalanceWrap') || (orderBtn && orderBtn.style.display === 'none');

  // Validation: when signed in, require Enlace (linkInput) and Cantidad (qty)
  if (signedIn) {
    const linkVal = linkInput ? linkInput.value.trim() : '';
    const qVal = qty ? Number(qty.value) : 0;
    let firstInvalid = null;

    if (!linkVal) {
      showFieldError(linkInput, 'Rellenar URL es obligatorio.');
      firstInvalid = linkInput;
    }
    if (!qVal || qVal <= 0) {
      showFieldError(qty, 'Rellenar Cantidad es obligatorio.');
      if (!firstInvalid) firstInvalid = qty;
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
  }

  if (!signedIn) {
    // show the must-login modal
    const mustModal = document.getElementById('mustLoginModal');
    if (mustModal) {
      mustModal.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
      // focus the sign-in button for accessibility
      setTimeout(()=> {
        const btn = document.getElementById('mustLoginSignIn');
        if (btn) btn.focus();
      }, 160);
    }
    return;
  }

  // include link input in simulated message for clarity
  const linkVal = linkInput ? linkInput.value.trim() : '';
  alert('¡Perfecto! Te llevamos al pago seguro: ' + totalPriceEl.textContent + (linkVal ? '\nEnlace: ' + linkVal : '') + ' — en unos minutos empezarás a ver resultados.');
});

// Order form submit (simulado)
orderForm.addEventListener('submit', (e)=>{
  e.preventDefault();

  // Determine signed-in state: if not signed-in, disallow (shouldn't happen because modal opens for signed users)
  const signedIn = !!document.getElementById('accountBalanceWrap') || (orderBtn && orderBtn.style.display === 'none');
  if (!signedIn) {
    alert('Debes iniciar sesión para completar el pedido.');
    return;
  }

  // Validate required fields: target (usuario/url) and quantity must be present and valid
  const formData = new FormData(orderForm);
  const targetVal = (formData.get('target') || '').toString().trim();
  const qtyVal = Number(formData.get('quantity') || 0);

  // clear any previous inline errors first
  const targetInput = orderForm.querySelector('[name="target"]');
  const qtyInput = orderForm.querySelector('[name="quantity"]');
  clearFieldError(targetInput);
  clearFieldError(qtyInput);

  if (!targetVal || !qtyVal || qtyVal <= 0) {
    // show inline messages instead of alerts
    if (!targetVal) showFieldError(targetInput, 'Rellenar URL / usuario es obligatorio.');
    if (!qtyVal || qtyVal <= 0) showFieldError(qtyInput, 'Rellenar Cantidad válida es obligatorio.');
    // focus the first missing field
    if (!targetVal && targetInput) targetInput.focus();
    else if ((!qtyVal || qtyVal <= 0) && qtyInput) qtyInput.focus();
    return;
  }

  // Simular petición y respuesta
  const payload = Object.fromEntries(formData.entries());
  console.log('Pedido simulado:', payload);
  alert('Pedido recibido: ' + payload.service + ' — ' + payload.quantity + ' unidades. Nuestro equipo procesará el envío en breve.\n(Esto es una demo)');
  closeModal();
});

// iOS-style carousel logic
const carousel = document.querySelector('.ios-carousel');
const tickAudio = document.getElementById('tickSound');
const tinyAudio = document.getElementById('tinySound');
const swipeHint = document.getElementById('swipeHint');

// --- New: global playTiny so feature handlers can call it ---
function playTiny() {
  if (!tinyAudio) return;
  try {
    // very low volume subtle click
    tinyAudio.volume = 0.06;
    tinyAudio.currentTime = 0;
    tinyAudio.play().catch(()=>{});
  } catch(e){}
}

// --- NEW: services mapping per social network ---
const servicesByNetwork = {
  Instagram: [
    "Seguidores para Instagram",
    "Likes para Instagram",
    "Comentarios para Instagram"
  ],
  Facebook: [
    "Me gusta para Facebook",
    "Seguidores para Facebook",
    "Compartidos para Facebook"
  ],
  Telegram: [
    "Miembros para Telegram",
    "Vistas para Telegram",
    "Reacciones para Telegram"
  ],
  TikTok: [
    "Visualizaciones para TikTok",
    "Likes para TikTok",
    "Seguidores para TikTok"
  ],
  YouTube: [
    "Visualizaciones para YouTube",
    "Suscriptores para YouTube",
    "Likes para YouTube"
  ]
};

// helper: update the serviceSelect options based on current network
function updateServicesForNetwork(networkName) {
  const list = servicesByNetwork[networkName] || [];
  // if no list, fallback to generic keys
  const options = list.length ? list : Object.keys(prices);
  serviceSelect.innerHTML = options.map(o => `<option>${o}</option>`).join('');
  // try to preserve a sensible default selection (first item)
  serviceSelect.selectedIndex = 0;
  // sync modal/service state and totals
  updateTotals();
}

if (tickAudio) {
  // ensure browser will try to fetch the audio early so it can be unlocked/played quickly
  tickAudio.preload = 'auto';
  try { tickAudio.load(); } catch(e){}
}
if (carousel) {
  const items = Array.from(carousel.querySelectorAll('.item'));
  let currentIndex = 0;
  let scrollTimeout;
  let hasPlayedOnFirstScroll = false;
  let audioUnlocked = false;
  let hintHidden = false;
  let hintHideTimeout;
  // New flag to prevent double-playing the tick on the first interaction
  let firstInteractionHandled = false;
  
  function hideHintSoon() {
    if (!swipeHint || hintHidden) return;
    // hide after a short delay to allow user to notice then dismiss
    clearTimeout(hintHideTimeout);
    hintHideTimeout = setTimeout(() => {
      swipeHint.classList.add('hidden');
      swipeHint.setAttribute('aria-hidden','true');
      hintHidden = true;
    }, 600); // small delay so immediate interactions still feel responsive
  }
  
  function setActiveItem(index) {
    if (!items.length) return;
    items.forEach((item, i) => {
      item.classList.toggle('item-active', i === index);
      // accessibility role
      item.setAttribute('aria-current', i === index ? 'true' : 'false');
      item.setAttribute('tabindex', '0');
    });
    // update services when active network changes
    const label = items[index] && items[index].querySelector('img') ? items[index].querySelector('img').alt : null;
    // alt values are "Instagram", "Facebook", "Telegram", "TikTok", "YouTube"
    if (label) updateServicesForNetwork(label);
  }
  
  // Scroll smoothly to center given index
  function scrollToIndex(index, behavior = 'smooth') {
    if (!items[index]) return;
    const item = items[index];
    // calculate center position relative to carousel
    const target = item.offsetLeft + item.offsetWidth / 2 - carousel.offsetWidth / 2;
    carousel.scrollTo({ left: Math.max(0, target), behavior });
  }
  
  // Add click / keyboard activation to items so user can jump to any icon
  items.forEach((item, index) => {
    item.addEventListener('click', (e) => {
      // unlock audio on explicit click
      unlockAudio();
      if (index !== currentIndex) {
        currentIndex = index;
        setActiveItem(currentIndex);
        vibrateTick();
        playTick();
      }
      scrollToIndex(index);
      hideHintSoon();
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.click();
      }
    });
  });
  
  // Activar el primer ítem por defecto y asegurarse de centrarlo al inicio
  setActiveItem(currentIndex);
  // center initial item without animation
  scrollToIndex(currentIndex, 'auto');
  // ensure initial services list matches first item
  const initialLabel = items[currentIndex] && items[currentIndex].querySelector('img') ? items[currentIndex].querySelector('img').alt : null;
  if (initialLabel) updateServicesForNetwork(initialLabel);
  
  function getNearestIndex() {
    if (!items.length) return 0;
    // Use offsets relative to the carousel to avoid viewport/window calculations
    const viewportCenter = carousel.scrollLeft + carousel.offsetWidth / 2;
  
    let nearestIndex = 0;
    let nearestDistance = Infinity;
  
    items.forEach((item, index) => {
      const itemCenter = item.offsetLeft + item.offsetWidth / 2;
      const distance = Math.abs(itemCenter - viewportCenter);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
  
    return nearestIndex;
  }
  
  function vibrateTick() {
    if (navigator.vibrate) {
      navigator.vibrate(15);
    }
  }
  
  function playTick() {
    if (!tickAudio) return;
    if (!audioUnlocked) return; // only play if unlocked by user interaction
    try {
      // reset and play; some browsers require a short delay or unlocked audio
      tickAudio.currentTime = 0;
      tickAudio.play().catch(() => {});
    } catch (e) {}
  }
  
  // Try to unlock audio on first touch/pointer interaction so the first swipe can play sound
  function unlockAudio() {
    if (audioUnlocked || !tickAudio) return;
    // play muted briefly to satisfy autoplay policies, then pause and mark unlocked
    tickAudio.muted = true;
    tickAudio.currentTime = 0;
    tickAudio.play().then(() => {
      tickAudio.pause();
      tickAudio.muted = false;
      audioUnlocked = true;
    }).catch(() => {
      // even if play fails, still mark unlocked to avoid blocking interaction
      audioUnlocked = true;
    });
  }
  
  // Ensure first touch/pointer unlocks audio and also trigger immediate feedback for first swipe tap
  const oneTimeUnlock = (e) => {
    unlockAudio();
    // provide immediate small feedback: set active to nearest item and play tick once
    if (!firstInteractionHandled) {
      const nearest = getNearestIndex();
      if (nearest !== currentIndex) {
        currentIndex = nearest;
        setActiveItem(currentIndex);
        vibrateTick();
        playTick();
      } else {
        // still vibrate for feedback
        vibrateTick();
      }
      // ensure we only attempt to play the tick a single time for this initial interaction
      setTimeout(() => {
        if (!firstInteractionHandled) {
          playTick();
        }
      }, 30);
      firstInteractionHandled = true;
    }
    hideHintSoon();
    // remove listeners after first use
    carousel.removeEventListener('touchstart', oneTimeUnlock, {passive:true});
    carousel.removeEventListener('pointerdown', oneTimeUnlock);
  };
  
  // hide hint on explicit interactions (touch, pointer, wheel, click)
  const dismissHintImmediate = () => {
    if (!swipeHint || hintHidden) return;
    swipeHint.classList.add('hidden');
    swipeHint.setAttribute('aria-hidden','true');
    hintHidden = true;
  };
  
  carousel.addEventListener('touchstart', oneTimeUnlock, {passive:true});
  carousel.addEventListener('pointerdown', oneTimeUnlock);
  carousel.addEventListener('wheel', hideHintSoon, {passive:true});
  carousel.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    // If user scrolls and we haven't yet handled first-scroll sound, do immediate check
    // Guard against duplicating the initial interaction tick (oneTimeUnlock handles it)
    if (!hasPlayedOnFirstScroll && !firstInteractionHandled) {
      const nearest = getNearestIndex();
      if (nearest !== currentIndex) {
        currentIndex = nearest;
        setActiveItem(currentIndex);
        vibrateTick();
        playTick();
      } else {
        // still mark as handled to avoid triggering later duplicate
        playTick();
      }
      hasPlayedOnFirstScroll = true;
    } else if (!hasPlayedOnFirstScroll && firstInteractionHandled) {
      // if first interaction already handled the tick, just set the flag so scroll won't trigger again
      hasPlayedOnFirstScroll = true;
    }
    // Debounce snapping updates for smoother UX
    scrollTimeout = setTimeout(() => {
      const nearest = getNearestIndex();
      if (nearest !== currentIndex) {
        currentIndex = nearest;
        setActiveItem(currentIndex);
        vibrateTick();
        playTick();
      }
    }, 80);
    // hide hint shortly after user scroll interaction
    hideHintSoon();
  });

  // Also hide hint if user clicks elsewhere inside the carousel
  carousel.addEventListener('click', dismissHintImmediate);

  // For accessibility, if user focuses any item via keyboard, hide hint
  items.forEach(item => item.addEventListener('focus', hideHintSoon));

  // auto-hide hint after a few seconds if no interaction, so it doesn't block view
  setTimeout(hideHintSoon, 3600);
}

// --- New: improved tap animation for feature cards (ripple + lift) ---
const featureEls = document.querySelectorAll('.feature');
featureEls.forEach(feature => {
  // ensure there's a ripple element
  let ripple = feature.querySelector('.ripple');
  if (!ripple) {
    ripple = document.createElement('span');
    ripple.className = 'ripple';
    feature.appendChild(ripple);
  }

  let activeTimeout;

  function triggerRipple(clientX, clientY) {
    const rect = feature.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    // force reflow for reliable animation
    ripple.classList.remove('show');
    // small delay to ensure the class toggle is registered
    requestAnimationFrame(() => {
      ripple.classList.add('show');
    });
    // remove ripple after animation
    clearTimeout(activeTimeout);
    activeTimeout = setTimeout(() => {
      ripple.classList.remove('show');
    }, 520);
  }

  function pressStart(e) {
    // prefer touch/pointer coords; fallback to center
    const point = (e.touches && e.touches[0]) || e;
    const cx = point.clientX || (feature.getBoundingClientRect().left + feature.offsetWidth/2);
    const cy = point.clientY || (feature.getBoundingClientRect().top + feature.offsetHeight/2);

    // add active class
    feature.classList.add('feature-active');
    // create ripple
    triggerRipple(cx, cy);

    // remove active after short delay to simulate tap feedback
    clearTimeout(activeTimeout);
    activeTimeout = setTimeout(() => {
      feature.classList.remove('feature-active');
    }, 420);

    // unlock audio/vibration feedback consistency (optional)
    if (navigator.vibrate) navigator.vibrate(10);

    // play very subtle short sound for extra tactile detail
    playTiny();
  }

  function pressEnd() {
    // ensure active state is removed soon after interaction ends
    clearTimeout(activeTimeout);
    activeTimeout = setTimeout(() => {
      feature.classList.remove('feature-active');
    }, 120);
  }

  feature.addEventListener('pointerdown', pressStart, {passive:true});
  feature.addEventListener('touchstart', pressStart, {passive:true});
  feature.addEventListener('pointerup', pressEnd);
  feature.addEventListener('pointercancel', pressEnd);
  feature.addEventListener('mouseleave', pressEnd);
  // keyboard accessibility: space/enter trigger
  feature.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      // simulate center press for keyboard
      const rect = feature.getBoundingClientRect();
      pressStart({ clientX: rect.left + rect.width/2, clientY: rect.top + rect.height/2, touches: null });
      // trigger click behavior if any
      setTimeout(() => pressEnd(), 380);
    }
  });
});

// Inicializar valores
qty.dispatchEvent(new Event('input'));
if (linkInput) linkInput.addEventListener('input', updateTotals);

// After existing code near the end of file, add deposit modal handlers:
(function(){
  const depositModal = document.getElementById('depositModal');
  const depositClose = document.getElementById('depositClose');
  const reportWhatsapp = document.getElementById('reportWhatsapp');

  // New: elements for method selection
  const methodSelect = document.getElementById('depositMethodSelect');
  const panes = Array.from(document.querySelectorAll('.deposit-pane'));

  function showPane(name) {
    panes.forEach(p => {
      if (p.getAttribute('data-pane') === name) {
        p.style.display = '';
      } else {
        p.style.display = 'none';
      }
    });
  }

  // initialize default pane
  if (methodSelect) {
    showPane(methodSelect.value || methodSelect.options[0].value);
    methodSelect.addEventListener('change', (e) => {
      showPane(e.target.value);
    });
  }

  function closeDeposit() {
    if (!depositModal) return;
    depositModal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }

  if (depositClose) depositClose.addEventListener('click', closeDeposit);
  if (depositModal) depositModal.addEventListener('click', (e)=>{ if (e.target === depositModal) closeDeposit(); });

  // copy buttons (delegation)
  document.addEventListener('click', (e)=>{
    const btn = e.target.closest && e.target.closest('.copy-btn');
    if (!btn) return;
    const value = btn.getAttribute('data-copy') || '';
    if (!value) return;
    // copy to clipboard
    navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(value).then(()=> {
          btn.textContent = 'Copiado';
          setTimeout(()=> btn.textContent = 'Copiar', 1200);
        }).catch(()=> {
          // fallback
          const ta = document.createElement('textarea');
          ta.value = value; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); btn.textContent = 'Copiado'; setTimeout(()=> btn.textContent = 'Copiar',1200); } catch(e){ alert('Copia manual: ' + value); }
          ta.remove();
        })
      : (function(){ alert('Copia manual: ' + value); })();
  });

  // "He pagado" button opens WhatsApp compose with a templated message and closes modal
  if (reportWhatsapp) {
    // keep behavior: clicking the WhatsApp button will close the modal so the user goes to the chat
    reportWhatsapp.addEventListener('click', (e)=> {
      e.preventDefault();
      // determine selected method and a prominent value to include
      const method = (methodSelect && methodSelect.value) ? methodSelect.value : 'Pago';
      const pane = panes.find(p => p.getAttribute('data-pane') === method);
      // pick first .pg-value in pane as representative detail (if any)
      let detail = '';
      if (pane) {
        const val = pane.querySelector('.pg-value');
        detail = val ? val.textContent.trim() : '';
      }
      // friendly message with greeting emoji asking for confirmation
      const message = `👋 Hola, ya realicé el pago. Por favor confirma cuando lo recibas.`;
      const phone = '584126660925';
      const url = `https://wa.me/${phone}?text=` + encodeURIComponent(message);
      // open WhatsApp chat in a new tab/window and close the modal
      window.open(url, '_blank', 'noopener');
      closeDeposit();
    });
  }
})();

// After existing deposit modal handlers, add Orders modal logic
(function(){
  const ordersModal = document.getElementById('ordersModal');
  const ordersClose = document.getElementById('ordersClose');
  const ordersCloseBottom = document.getElementById('ordersCloseBottom');
  const ordersTbody = document.getElementById('ordersTbody');
  const ordersCount = document.getElementById('ordersCount');

  // Generate simulated orders: consecutive IDs per-client starting at 1
  function generateSimulatedOrders(n = 12) {
    const rows = [];
    const now = Date.now();
    // flatten available services from servicesByNetwork for variety
    const svcList = Object.values(servicesByNetwork).flat();
    const statuses = ['Completado','Pendiente','Cancelado'];
    for (let i = 0; i < n; i++) {
      const id = i + 1;
      const date = new Date(now - i * 1000 * 60 * 60 * 24).toLocaleDateString(); // recent days
      const url = (i % 3 === 0) ? `https://instagram.com/usuario${id}` : (i % 3 === 1) ? `@usuario${id}` : `https://tiktok.com/@usuario${id}`;
      const svc = svcList[i % svcList.length] || 'Servicio general';
      const qty = [100,250,500,750,1000][i % 5];
      const price = (Math.round((qty * 0.009 + (i % 4) * 0.5) * 100) / 100).toFixed(2);
      // pick status with more Pendiente for realism
      const status = (i % 6 === 0) ? 'Cancelado' : (i % 3 === 0) ? 'Pendiente' : 'Completado';
      rows.push({ date, id, url, svc, qty, price, status });
    }
    return rows;
  }

  function renderOrders(rows) {
    if (!ordersTbody) return;
    ordersTbody.innerHTML = '';
    rows.forEach(r => {
      const tr = document.createElement('tr');
      // apply status class for color styling
      const statusClass = `status-${r.status.toLowerCase()}`; // e.g., status-completado
      tr.innerHTML = `
        <td class="date-cell">${r.date}</td>
        <td class="id-cell">${r.id}</td>
        <td class="url-cell">${r.url}</td>
        <td class="service-cell">${r.svc}</td>
        <td class="qty-cell">${r.qty}</td>
        <td class="price-cell">$${r.price}</td>
        <td class="status-cell ${statusClass}">${r.status}</td>
      `;
      ordersTbody.appendChild(tr);
    });
    if (ordersCount) ordersCount.textContent = String(rows.length);
  }

  function openOrdersModal() {
    const rows = generateSimulatedOrders(18); // default number shown; user can scroll
    renderOrders(rows);
    if (!ordersModal) return;
    ordersModal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    // focus for accessibility
    setTimeout(()=> {
      const closeBtn = document.getElementById('ordersClose');
      if (closeBtn) closeBtn.focus();
    }, 220);
  }
  function closeOrdersModal() {
    if (!ordersModal) return;
    ordersModal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }

  if (ordersClose) ordersClose.addEventListener('click', closeOrdersModal);
  if (ordersCloseBottom) ordersCloseBottom.addEventListener('click', closeOrdersModal);
  if (ordersModal) ordersModal.addEventListener('click', (e)=>{ if (e.target === ordersModal) closeOrdersModal(); });

  // Open orders modal when the menuOrders button is clicked (menu creates it dynamically)
  document.addEventListener('click', (e)=>{
    const btn = e.target.closest && e.target.closest('#menuOrders');
    if (!btn) return;
    e.preventDefault();
    openOrdersModal();
    // close account menu if any
    const accMenu = document.getElementById('avatarAccountMenu');
    if (accMenu) accMenu.remove();
  });

})();

// After Orders modal logic block (at end of file) add issue-report handlers
(function(){
  const orderIssueModal = document.getElementById('orderIssueModal');
  const orderIssueClose = document.getElementById('orderIssueClose');
  const orderIssueYes = document.getElementById('orderIssueYes');
  const orderIssueNo = document.getElementById('orderIssueNo');
  const orderIssueSummary = document.getElementById('orderIssueSummary');
  let currentOrderContext = null; // {id, url, svc}

  function openOrderIssueModal(context) {
    currentOrderContext = context || null;
    if (orderIssueSummary) {
      if (context) {
        orderIssueSummary.textContent = `Pedido #${context.id} · ${context.url || ''}`;
      } else {
        orderIssueSummary.textContent = 'Revisa el pedido seleccionado.';
      }
    }
    if (orderIssueModal) {
      orderIssueModal.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
      setTimeout(()=> orderIssueClose && orderIssueClose.focus(), 120);
    }
  }
  function closeOrderIssueModal() {
    if (!orderIssueModal) return;
    orderIssueModal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    currentOrderContext = null;
  }

  if (orderIssueClose) orderIssueClose.addEventListener('click', closeOrderIssueModal);
  if (orderIssueNo) orderIssueNo.addEventListener('click', closeOrderIssueModal);
  if (orderIssueModal) orderIssueModal.addEventListener('click', (e)=>{ if (e.target === orderIssueModal) closeOrderIssueModal(); });

  // Yes -> open WhatsApp with templated message including order id and url
  if (orderIssueYes) orderIssueYes.addEventListener('click', (e)=>{
    e.preventDefault();
    if (!currentOrderContext) { closeOrderIssueModal(); return; }
    const phone = '584126660925';
    // Only send the concise required format: "👋 Hola, tengo un problema con mi pedido #<ID>"
    const text = `👋 Hola, tengo un problema con mi pedido #${currentOrderContext.id}`;
    const full = `https://wa.me/${phone}?text=` + encodeURIComponent(text);
    window.open(full, '_blank', 'noopener');
    closeOrderIssueModal();
  });

  // Attach click handler to each generated order row (delegation already renders rows in renderOrders)
  // Ensure rows open the issue modal when clicked
  // We hook after renderOrders by observing mutations on the tbody or by re-attaching inside renderOrders.
  // Simpler: wrap renderOrders to add click binding to each tr after creation.
  (function(){
    const originalRender = window.renderOrders || null;
    // If renderOrders exists in global scope (declared earlier in file), monkeypatch it; otherwise directly override the function declared earlier.
    function bindRowClicks() {
      const tbody = document.getElementById('ordersTbody');
      if (!tbody) return;
      Array.from(tbody.querySelectorAll('tr')).forEach(tr => {
        // avoid attaching twice
        if (tr.dataset.issueBound) return;
        tr.dataset.issueBound = '1';
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', (e)=>{
          // extract data from cells
          const idCell = tr.querySelector('.id-cell');
          const urlCell = tr.querySelector('.url-cell');
          const svcCell = tr.querySelector('.service-cell');
          const ctx = {
            id: idCell ? idCell.textContent.trim() : '',
            url: urlCell ? urlCell.textContent.trim() : '',
            svc: svcCell ? svcCell.textContent.trim() : ''
          };
          openOrderIssueModal(ctx);
        });
      });
    }

    // If renderOrders is in global scope (declared earlier in file), wrap it
    if (typeof renderOrders === 'function') {
      const oldRender = renderOrders;
      renderOrders = function(rows){
        oldRender(rows);
        bindRowClicks();
      };
    } else {
      // fallback: attach a MutationObserver to tbody to bind clicks when rows appear
      const tbody = document.getElementById('ordersTbody');
      if (tbody) {
        const mo = new MutationObserver(()=> bindRowClicks());
        mo.observe(tbody, { childList: true, subtree: false });
      }
    }

    // Also bind immediately in case rows are already present
    setTimeout(bindRowClicks, 120);
  })();

})();

// NEW: play subtle tap sound on interactive buttons to enhance feedback
(function(){
  const tiny = document.getElementById('tinySound');

  function playTinyImmediate() {
    if (!tiny) return;
    try {
      tiny.volume = 0.10;
      tiny.currentTime = 0;
      tiny.play().catch(()=>{});
    } catch (e){}
  }

  // Delegate pointerdown for tactile immediate feedback on common interactive controls
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest && e.target.closest('button, a, .copy-btn, .pc-cta, .account-options-btn, .btn-primary, .whatsapp-btn');
    if (!btn) return;
    // don't play sounds for modal close buttons (the "×")
    if (btn.classList && btn.classList.contains('modal-close')) return;
    // avoid playing on non-interactive anchor placeholders without href
    if (btn.tagName === 'A' && !btn.href) return;
    playTinyImmediate();
  }, {passive:true});

  // Also play on keyboard activation (Enter/Space) to keep parity with pointer feedback
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const active = document.activeElement;
    if (!active) return;
    // Don't trigger sound for modal close buttons focused via keyboard
    if (active.classList && active.classList.contains('modal-close')) return;
    const isInteractive = active.matches && active.matches('button, a, .copy-btn, .pc-cta, .account-options-btn, .btn-primary, .whatsapp-btn');
    if (isInteractive) playTinyImmediate();
  });
})();

// Handlers for the must-login modal
(function(){
  const mustModal = document.getElementById('mustLoginModal');
  const mustClose = document.getElementById('mustLoginClose');
  const mustCancel = document.getElementById('mustLoginCancel');
  const mustSignIn = document.getElementById('mustLoginSignIn');

  function closeMustModal(){
    if (!mustModal) return;
    mustModal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }

  if (mustClose) mustClose.addEventListener('click', closeMustModal);
  if (mustCancel) mustCancel.addEventListener('click', closeMustModal);
  if (mustModal) mustModal.addEventListener('click', (e)=>{ if (e.target === mustModal) closeMustModal(); });

  if (mustSignIn) {
    mustSignIn.addEventListener('click', (e)=>{
      // close the notice and open the fake Google popup
      closeMustModal();
      openFakeGooglePopup();
    });
  }
})();

// After existing code near where reportWhatsapp and supportContact are handled, add dynamic support WhatsApp message builder
(function(){
  const supportBtn = document.getElementById('supportWhatsApp');
  if (!supportBtn) return;

  function buildSupportMessage() {
    // Return the exact fixed message requested
    return '👋 Saludos, tengo una pregunta...';
  }

  supportBtn.addEventListener('click', (e)=>{
    e.preventDefault();
    const phone = '584126660925';
    const msg = buildSupportMessage();
    const url = `https://wa.me/${phone}?text=` + encodeURIComponent(msg);
    // Open in new tab and also play subtle tap sound
    try { window.open(url, '_blank', 'noopener'); } catch (err) { window.location.href = url; }
  });
})();

// NEW BLOCK: trigger sounds on pointer enter / mouse hover for interactive elements (debounced)
(function(){
  const tiny = document.getElementById('tinySound');
  const tick = document.getElementById('tickSound');
  // simple per-selector cooldown (ms) for tiny sounds only
  const cooldown = 450;
  const lastPlayed = new Map();

  // If the device supports touch (mobile), skip hover/pointerenter sound bindings entirely
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
  if (isTouchDevice) {
    return;
  }

  function now() { return Date.now(); }

  function canPlayTiny(key) {
    const t = lastPlayed.get(key) || 0;
    if (now() - t > cooldown) {
      lastPlayed.set(key, now());
      return true;
    }
    return false;
  }

  function playTiny() {
    if (!tiny) return;
    try { tiny.volume = 0.10; tiny.currentTime = 0; tiny.play().catch(()=>{}); } catch(e){}
  }

  // helper to play two rapid tiny taps for "double" hover feedback (used by .feature)
  function playTinyDouble() {
    playTiny();
    // short offset so two taps are perceptible
    setTimeout(() => playTiny(), 90);
  }

  // Play a fresh tick audio for overlapping playback so fast passes cause multiple audible ticks
  function playTickOverlap() {
    try {
      if (!tick) return;
      // create a new HTMLAudioElement so multiple ticks can overlap
      const src = tick.getAttribute('src') || tick.src || 'tick.mp3';
      const a = new Audio(src);
      a.preload = 'auto';
      a.volume = 0.18;
      // small playback tweak to reduce clipping when many sounds play
      a.play().catch(()=>{});
      // auto cleanup when finished
      a.addEventListener('ended', ()=> { try { a.remove(); } catch(e){} });
      // also stop after 1s just in case
      setTimeout(()=> { try { a.pause(); } catch(e){} }, 1200);
    } catch(e){}
  }

  // list of selectors to trigger tiny sound (light tap)
  const tinySelectors = [
    '.btn-primary',
    '.cta',
    '.whatsapp-btn',
    '.copy-btn',
    '.account-options-btn',
    '.pc-cta',
    // keep .feature in list but handle it specially to play double
    '.feature'
  ];
  // list of selectors to trigger tick (carousel items)
  const tickSelectors = [
    '.item'
  ];

  // Track which specific elements are currently hovered so each element only plays once per entry.
  const hoveredItems = new WeakSet();

  // attach pointerenter (or mouseenter) to current and future elements (event delegation)
  document.addEventListener('pointerenter', (e) => {
    const el = e.target;
    if (!el) return;

    // tiny triggers: if the pointer entered an element matching one of tinySelectors
    for (const sel of tinySelectors) {
      const match = el.closest && el.closest(sel);
      if (match) {
        // avoid anchors with no href
        if (match.tagName === 'A' && !match.href) return;
        const key = 'tiny:' + sel;
        if (!canPlayTiny(key)) return;

        // Special-case .feature to play a double tap (two quick tiny sounds)
        if (sel === '.feature' || match.classList.contains('feature')) {
          playTinyDouble();
        } else {
          playTiny();
        }
        return;
      }
    }

    // tick triggers for carousel items: play overlapping ticks without global cooldown,
    // but ensure each individual element only triggers once while hovered.
    for (const sel of tickSelectors) {
      const match = el.closest && el.closest(sel);
      if (match) {
        // if this element is already considered hovered, don't replay until pointer leaves
        if (hoveredItems.has(match)) return;
        // mark as hovered and play a tick — multiple different items may play concurrently
        hoveredItems.add(match);
        playTickOverlap();
        return;
      }
    }
  }, {passive:true, capture:true});

  // Remove hovered mark on pointerleave so the same element can play again on re-entry
  document.addEventListener('pointerleave', (e) => {
    const el = e.target;
    if (!el) return;
    for (const sel of tickSelectors) {
      const match = el.closest && el.closest(sel);
      if (match && hoveredItems.has(match)) {
        hoveredItems.delete(match);
        return;
      }
    }
  }, {passive:true, capture:true});

  // Also support legacy mouseover for environments where pointerenter isn't fired,
  // using the same per-element-once-per-hover logic.
  if (!window.PointerEvent) {
    document.addEventListener('mouseover', (e) => {
      const el = e.target;
      if (!el) return;
      for (const sel of tinySelectors) {
        const match = el.closest && el.closest(sel);
        if (match) {
          if (match.tagName === 'A' && !match.href) return;
          const key = 'tiny:ms:' + sel;
          if (!canPlayTiny(key)) return;
          if (sel === '.feature' || match.classList.contains('feature')) {
            playTinyDouble();
          } else {
            playTiny();
          }
          return;
        }
      }
      for (const sel of tickSelectors) {
        const match = el.closest && el.closest(sel);
        if (match) {
          if (hoveredItems.has(match)) return;
          hoveredItems.add(match);
          playTickOverlap();
          return;
        }
      }
    }, {passive:true, capture:true});

    // Also remove hovered mark on mouseout to mirror pointerleave behavior
    document.addEventListener('mouseout', (e) => {
      const el = e.target;
      if (!el) return;
      for (const sel of tickSelectors) {
        const match = el.closest && el.closest(sel);
        if (match && hoveredItems.has(match)) {
          hoveredItems.delete(match);
          return;
        }
      }
    }, {passive:true, capture:true});
  }
})();