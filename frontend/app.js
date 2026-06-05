// Daikibo Telemetry Dashboard Application Logic

document.addEventListener('DOMContentLoaded', () => {
  // Elements Selection
  const loginView = document.getElementById('login-view');
  const signupView = document.getElementById('signup-view');
  const forgotView = document.getElementById('forgot-view');
  const dashboardView = document.getElementById('dashboard-view');
  
  // Forms & Alerts
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const loginSubmitBtn = document.getElementById('login-submit-btn');
  
  const signupForm = document.getElementById('signup-form');
  const signupError = document.getElementById('signup-error');
  const signupSuccess = document.getElementById('signup-success');
  const signupSubmitBtn = document.getElementById('signup-submit-btn');
  
  const forgotForm = document.getElementById('forgot-form');
  const forgotError = document.getElementById('forgot-error');
  const forgotSuccess = document.getElementById('forgot-success');
  
  // View Switchers
  const goToSignupBtn = document.getElementById('go-to-signup');
  const goToLoginBtn = document.getElementById('go-to-login');
  const goToForgotBtn = document.getElementById('go-to-forgot');
  const forgotBackBtn = document.getElementById('forgot-back-btn');
  
  // Nav Profile & Controls
  const logoutBtn = document.getElementById('logout-btn');
  const settingsBtn = document.getElementById('settings-btn');
  const clockElement = document.getElementById('sync-clock');
  const userAvatar = document.getElementById('user-avatar-initials');
  const userNameDisplay = document.getElementById('user-name-display');
  const userRoleDisplay = document.getElementById('user-role-display');
  
  // Modals & Sub-forms
  const settingsModal = document.getElementById('settings-modal');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const cancelSettingsBtn = document.getElementById('cancel-settings-btn');
  const settingsForm = document.getElementById('settings-form');
  
  const dispatchModal = document.getElementById('dispatch-modal');
  const closeDispatchBtn = document.getElementById('close-dispatch-btn');
  const cancelDispatchBtn = document.getElementById('cancel-dispatch-btn');
  const dispatchForm = document.getElementById('dispatch-form');
  
  const factoriesContainer = document.getElementById('factories-container');
  const eventsLogList = document.getElementById('events-log-list');
  const filterChips = document.querySelectorAll('.filter-chip');
  
  // App State
  let currentUser = null;
  let telemetryPollInterval = null;
  let expandedFactories = new Set(['tokyo']); // Keep Tokyo expanded by default
  let expandedMachines = new Set();
  let activeFilter = 'all';
  let currentThresholds = null;
  let renderedEventIds = new Set();

  // API Base Path
  const API_BASE = '';

  // Initial Session Check
  checkSession();

  // ==========================================
  // VIEW ROUTING
  // ==========================================
  function showView(viewId) {
    [loginView, signupView, forgotView, dashboardView].forEach(view => {
      view.classList.remove('active');
    });
    
    const target = document.getElementById(viewId);
    target.classList.add('active');
  }

  function checkSession() {
    const savedUser = localStorage.getItem('daikibo_session') || sessionStorage.getItem('daikibo_session');
    if (savedUser) {
      currentUser = JSON.parse(savedUser);
      initializeDashboard(currentUser);
    } else {
      showView('login-view');
    }
  }

  // ==========================================
  // AUTHENTICATION FLOW
  // ==========================================
  
  // Routing buttons
  goToSignupBtn.addEventListener('click', () => {
    signupError.classList.add('hidden');
    signupSuccess.classList.add('hidden');
    signupForm.reset();
    showView('signup-view');
  });

  goToLoginBtn.addEventListener('click', () => {
    loginError.classList.add('hidden');
    loginForm.reset();
    showView('login-view');
  });

  goToForgotBtn.addEventListener('click', () => {
    forgotError.classList.add('hidden');
    forgotSuccess.classList.add('hidden');
    forgotForm.reset();
    showView('forgot-view');
  });

  forgotBackBtn.addEventListener('click', () => {
    showView('login-view');
  });

  // Login Submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');
    loginSubmitBtn.disabled = true;
    loginSubmitBtn.querySelector('span').innerText = 'Syncing...';

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;

    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        currentUser = data.user;
        const sessionData = JSON.stringify(currentUser);
        
        if (rememberMe) {
          localStorage.setItem('daikibo_session', sessionData);
        } else {
          sessionStorage.setItem('daikibo_session', sessionData);
        }

        initializeDashboard(currentUser);
      } else {
        showLoginError(data.message || 'Authentication failed. Please verify credentials.');
      }
    } catch (err) {
      showLoginError('Intranet connection failed. The authentication server may be offline.');
      console.error(err);
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.querySelector('span').innerText = 'Authenticate Securely';
    }
  });

  function showLoginError(msg) {
    loginError.innerText = msg;
    loginError.classList.remove('hidden');
  }

  // Signup Submit (Register corporate user)
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    signupError.classList.add('hidden');
    signupSuccess.classList.add('hidden');

    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const role = document.getElementById('signup-role').value;
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;

    if (password.length < 8) {
      signupError.innerText = 'Security constraint: Password must be at least 8 characters long.';
      signupError.classList.remove('hidden');
      return;
    }

    if (password !== confirm) {
      signupError.innerText = 'Password mismatch. Confirm password field must match.';
      signupError.classList.remove('hidden');
      return;
    }

    signupSubmitBtn.disabled = true;
    signupSubmitBtn.querySelector('span').innerText = 'Enrolling...';

    try {
      const response = await fetch(`${API_BASE}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username: name, role })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        signupSuccess.innerText = data.message;
        signupSuccess.classList.remove('hidden');
        signupForm.reset();
      } else {
        signupError.innerText = data.message || 'Signup failed.';
        signupError.classList.remove('hidden');
      }
    } catch (err) {
      signupError.innerText = 'Active Directory synchronization failed. Intranet connection error.';
      signupError.classList.remove('hidden');
    } finally {
      signupSubmitBtn.disabled = false;
      signupSubmitBtn.querySelector('span').innerText = 'Register Credentials';
    }
  });

  // Forgot Password Submit
  forgotForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    forgotError.classList.add('hidden');
    forgotSuccess.classList.add('hidden');

    const email = document.getElementById('forgot-email').value;

    try {
      const response = await fetch(`${API_BASE}/api/auth/forgot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        forgotSuccess.innerText = data.message;
        forgotSuccess.classList.remove('hidden');
        forgotForm.reset();
      } else {
        forgotError.innerText = data.message || 'Lookup failed.';
        forgotError.classList.remove('hidden');
      }
    } catch (err) {
      forgotError.innerText = 'Intranet server connection failed. Please contact your IT helpdesk.';
      forgotError.classList.remove('hidden');
    }
  });

  // Log out Flow
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('daikibo_session');
    sessionStorage.removeItem('daikibo_session');
    
    // Stop Polling
    if (telemetryPollInterval) {
      clearInterval(telemetryPollInterval);
      telemetryPollInterval = null;
    }
    
    currentUser = null;
    loginForm.reset();
    showView('login-view');
  });

  // ==========================================
  // DASHBOARD INITIALIZATION & RENDER
  // ==========================================
  function initializeDashboard(user) {
    userNameDisplay.innerText = user.username;
    userRoleDisplay.innerText = user.role;
    
    const names = user.username.split(' ');
    const initials = names.map(n => n[0]).join('').substring(0, 2).toUpperCase();
    userAvatar.innerText = initials;

    showView('dashboard-view');
    
    // Fetch initial thresholds and alerts
    fetchThresholds();
    fetchTelemetry();
    
    // Polling interval
    telemetryPollInterval = setInterval(fetchTelemetry, 3000);
  }

  async function fetchTelemetry() {
    try {
      // 1. Fetch live telemetry statuses
      const response = await fetch(`${API_BASE}/api/telemetry`);
      if (!response.ok) throw new Error('Telemetry fetch failure.');
      const data = await response.json();
      
      clockElement.innerText = data.timestamp;
      renderTelemetry(data.data);

      // 2. Fetch sidebar activity events log
      const evResponse = await fetch(`${API_BASE}/api/telemetry/events`);
      if (evResponse.ok) {
        const evData = await evResponse.json();
        renderLogFeed(evData.events);
      }

    } catch (err) {
      console.error(err);
      document.querySelector('.env-badge').innerText = 'OFFLINE';
      document.querySelector('.env-badge').style.background = '#EF4444';
    }
  }

  // Render log feed in sidebar
  function renderLogFeed(events) {
    eventsLogList.innerHTML = ''; // Re-render feed listing
    
    events.slice(0, 15).forEach(ev => {
      const itemHTML = `
        <div class="log-item ${ev.status}">
          <div class="log-meta">
            <span class="log-machine-name">${ev.machine}</span>
            <span class="log-time">${ev.time}</span>
          </div>
          <div class="log-text-content">
            <strong>${ev.factory}:</strong> ${ev.event}
          </div>
        </div>
      `;
      eventsLogList.insertAdjacentHTML('beforeend', itemHTML);
    });
  }

  // In-place DOM updates for machines to preserve toggle state
  function renderTelemetry(factoriesData) {
    let totalOp = 0;
    let totalWarn = 0;
    let totalDown = 0;
    let totalOff = 0;
    
    Object.values(factoriesData).forEach(factory => {
      factory.machines.forEach(machine => {
        if (machine.status === 'Operational') totalOp++;
        else if (machine.status === 'Warning') totalWarn++;
        else if (machine.status === 'Down') totalDown++;
        else if (machine.status === 'Offline') totalOff++;
      });
    });

    // Update Quick Meters
    document.getElementById('count-op').innerText = totalOp;
    document.getElementById('count-warn').innerText = totalWarn;
    document.getElementById('count-down').innerText = totalDown;
    document.getElementById('count-off').innerText = totalOff;
    
    document.getElementById('stat-warnings').innerText = totalWarn;
    document.getElementById('stat-failures').innerText = totalDown;
    document.getElementById('stat-offline').innerText = totalOff;
    
    document.getElementById('stat-down-trend').innerText = totalDown > 0 
      ? `${totalDown} pending response team` 
      : 'All clear';

    const efficiency = totalOp + totalWarn + totalOff > 0 
      ? (((totalOp + totalOff) / 36) * 100).toFixed(1)
      : '0.0';
    document.getElementById('stat-efficiency').innerText = `${efficiency}%`;

    // Loop through factories
    Object.entries(factoriesData).forEach(([factoryId, factory]) => {
      let fCard = document.getElementById(`f-card-${factoryId}`);
      
      let localOp = 0;
      let localWarn = 0;
      let localDown = 0;
      let localOff = 0;
      
      factory.machines.forEach(m => {
        if (m.status === 'Operational') localOp++;
        else if (m.status === 'Warning') localWarn++;
        else if (m.status === 'Down') localDown++;
        else if (m.status === 'Offline') localOff++;
      });

      let summaryText = '';
      if (localDown > 0) {
        summaryText = `<span class="status-badge-compact down">${localDown} Down</span>`;
      } else if (localWarn > 0) {
        summaryText = `<span class="status-badge-compact warning">${localWarn} Alert</span>`;
      } else {
        summaryText = `<span class="status-badge-compact operational">OK</span>`;
      }

      if (!fCard) {
        const isExpanded = expandedFactories.has(factoryId);
        
        const cardHTML = `
          <div class="glass-card factory-card ${isExpanded ? 'expanded' : ''}" id="f-card-${factoryId}">
            <div class="factory-header" data-factory="${factoryId}">
              <div class="factory-identity">
                <svg class="factory-map-marker" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <div class="factory-title-block">
                  <h2>${factory.info.name}</h2>
                  <span class="factory-location">${factory.info.location}</span>
                </div>
              </div>
              
              <div class="factory-status-summary">
                <div class="status-summary-pills" id="f-summary-${factoryId}">${summaryText}</div>
                <svg class="toggle-arrow" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.5" fill="none">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </div>
            </div>
            
            <div class="factory-content-wrapper" id="f-wrapper-${factoryId}" style="max-height: ${isExpanded ? '2500px' : '0'};">
              <div class="machines-grid" id="f-grid-${factoryId}"></div>
            </div>
          </div>
        `;
        factoriesContainer.insertAdjacentHTML('beforeend', cardHTML);
        
        const header = document.querySelector(`#f-card-${factoryId} .factory-header`);
        header.addEventListener('click', () => {
          toggleFactory(factoryId);
        });
        
        fCard = document.getElementById(`f-card-${factoryId}`);
      } else {
        document.getElementById(`f-summary-${factoryId}`).innerHTML = summaryText;
      }

      const grid = document.getElementById(`f-grid-${factoryId}`);
      
      factory.machines.forEach(machine => {
        let mItem = document.getElementById(`m-item-${machine.id}`);
        const isMExpanded = expandedMachines.has(machine.id);
        
        // Show History Timelines
        const historyHTML = machine.history.map(hist => `
          <div class="timeline-event">
            <span class="timeline-marker ${hist.status}"></span>
            <span class="event-time">${hist.time}</span>
            <span class="event-details">${hist.event}</span>
          </div>
        `).join('');

        // Action dispatch button template if Down/Warning
        const showDispatchBtn = machine.status === 'Down' || machine.status === 'Warning';
        const dispatchBtnHTML = showDispatchBtn 
          ? `<div class="dispatch-btn-container">
               <button type="button" class="dispatch-btn" data-macid="${machine.id}" data-macname="${machine.name}">
                 <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2.5" fill="none"><polyline points="22 2 15 22 11 13 2 9 22 2"/><line x1="22" y1="2" x2="11" y2="13"/></svg>
                 <span>Dispatch Technician</span>
               </button>
             </div>`
          : '';

        if (!mItem) {
          const mHTML = `
            <div class="machine-item ${isMExpanded ? 'expanded' : ''}" id="m-item-${machine.id}" data-status="${machine.status}">
              <div class="machine-header-clickable" data-machineid="${machine.id}">
                <div class="machine-meta">
                  <div class="status-dot-container">
                    <span class="status-dot ${machine.status}" id="m-dot-${machine.id}"></span>
                  </div>
                  <div class="machine-title">
                    <h4 id="m-title-${machine.id}">${machine.name}</h4>
                    <span id="m-code-${machine.id}">${machine.code}</span>
                  </div>
                </div>
                <div class="machine-current-badge ${machine.status}" id="m-badge-${machine.id}">
                  ${machine.status}
                </div>
              </div>
              
              <div class="machine-metrics-grid">
                <div class="metric-meter">
                  <span class="metric-label">Temp</span>
                  <span class="metric-value" id="m-temp-${machine.id}">${machine.telemetry.temperature}°C</span>
                </div>
                <div class="metric-meter">
                  <span class="metric-label">Vibration</span>
                  <span class="metric-value" id="m-vib-${machine.id}">${machine.telemetry.vibration} mm/s</span>
                </div>
                <div class="metric-meter">
                  <span class="metric-label">Pressure</span>
                  <span class="metric-value" id="m-pres-${machine.id}">${machine.telemetry.pressure} bar</span>
                </div>
                <div class="metric-meter">
                  <span class="metric-label">Load Power</span>
                  <span class="metric-value" id="m-pow-${machine.id}">${machine.telemetry.power} kW</span>
                </div>
              </div>
              
              <div class="machine-detail-panel">
                <div class="machine-timeline-container">
                  <h5>Status Change History Logs</h5>
                  <div class="status-timeline" id="m-timeline-${machine.id}">
                    ${historyHTML}
                  </div>
                  <div id="m-dispatch-area-${machine.id}">${dispatchBtnHTML}</div>
                </div>
              </div>
            </div>
          `;
          grid.insertAdjacentHTML('beforeend', mHTML);
          
          // Setup Machine Expand Toggle listener
          const mHeader = document.querySelector(`#m-item-${machine.id} .machine-header-clickable`);
          mHeader.addEventListener('click', () => {
            toggleMachine(machine.id);
          });
          
          mItem = document.getElementById(`m-item-${machine.id}`);
        } else {
          mItem.setAttribute('data-status', machine.status);
          
          const dot = document.getElementById(`m-dot-${machine.id}`);
          dot.className = `status-dot ${machine.status}`;
          
          const badge = document.getElementById(`m-badge-${machine.id}`);
          badge.className = `machine-current-badge ${machine.status}`;
          badge.innerText = machine.status;
          
          document.getElementById(`m-temp-${machine.id}`).innerText = `${machine.telemetry.temperature}°C`;
          document.getElementById(`m-vib-${machine.id}`).innerText = `${machine.telemetry.vibration} mm/s`;
          document.getElementById(`m-pres-${machine.id}`).innerText = `${machine.telemetry.pressure} bar`;
          document.getElementById(`m-pow-${machine.id}`).innerText = `${machine.telemetry.power} kW`;
          
          document.getElementById(`m-timeline-${machine.id}`).innerHTML = historyHTML;
          document.getElementById(`m-dispatch-area-${machine.id}`).innerHTML = dispatchBtnHTML;
        }

        // Setup dynamic Dispatch button listener
        const dispatchBtn = mItem.querySelector('.dispatch-btn');
        if (dispatchBtn) {
          dispatchBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card from toggling
            const macId = dispatchBtn.getAttribute('data-macid');
            const macName = dispatchBtn.getAttribute('data-macname');
            openDispatchModal(macId, macName);
          });
        }

        applyFilterToMachineCard(mItem, machine.status);
      });
    });
    
    const loader = factoriesContainer.querySelector('.loading-state');
    if (loader) loader.remove();
  }

  // ==========================================
  // DISPATCH MODAL MANAGEMENT
  // ==========================================
  function openDispatchModal(macId, macName) {
    document.getElementById('dispatch-machine-id').value = macId;
    document.getElementById('dispatch-machine-name').innerText = macName;
    dispatchForm.reset();
    dispatchModal.classList.remove('hidden');
  }

  function closeDispatchModal() {
    dispatchModal.classList.add('hidden');
  }

  [closeDispatchBtn, cancelDispatchBtn].forEach(btn => {
    btn.addEventListener('click', closeDispatchModal);
  });

  dispatchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const machineId = document.getElementById('dispatch-machine-id').value;
    const technician = document.getElementById('dispatch-technician').value;
    const note = document.getElementById('dispatch-note').value;

    try {
      const response = await fetch(`${API_BASE}/api/telemetry/dispatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ machineId, technician, note })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        closeDispatchModal();
        fetchTelemetry(); // Instant refresh
      } else {
        alert(data.message || 'Failed to dispatch technician.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error during dispatch command. Intranet disconnect.');
    }
  });

  // ==========================================
  // SETTINGS MODAL MANAGEMENT
  // ==========================================
  async function fetchThresholds() {
    try {
      const response = await fetch(`${API_BASE}/api/telemetry/thresholds`);
      if (response.ok) {
        const data = await response.json();
        currentThresholds = data.thresholds;
        populateSliders(currentThresholds);
      }
    } catch (err) {
      console.error('Failed to load alert settings.', err);
    }
  }

  function populateSliders(t) {
    // Set value and label ranges
    document.getElementById('threshold-temp-warn').value = t.temperature.warn;
    document.getElementById('threshold-temp-crit').value = t.temperature.critical;
    document.getElementById('label-temp-warn').innerText = `${t.temperature.warn}°C`;
    document.getElementById('label-temp-crit').innerText = `${t.temperature.critical}°C`;

    document.getElementById('threshold-vib-warn').value = t.vibration.warn;
    document.getElementById('threshold-vib-crit').value = t.vibration.critical;
    document.getElementById('label-vib-warn').innerText = `${t.vibration.warn} mm/s`;
    document.getElementById('label-vib-crit').innerText = `${t.vibration.critical} mm/s`;

    document.getElementById('threshold-pres-warn').value = t.pressure.warn;
    document.getElementById('threshold-pres-crit').value = t.pressure.critical;
    document.getElementById('label-pres-warn').innerText = `${t.pressure.warn} bar`;
    document.getElementById('label-pres-crit').innerText = `${t.pressure.critical} bar`;
  }

  // Update ranges sliders dynamically on move
  const sliders = [
    { id: 'threshold-temp-warn', lbl: 'label-temp-warn', suffix: '°C' },
    { id: 'threshold-temp-crit', lbl: 'label-temp-crit', suffix: '°C' },
    { id: 'threshold-vib-warn', lbl: 'label-vib-warn', suffix: ' mm/s' },
    { id: 'threshold-vib-crit', lbl: 'label-vib-crit', suffix: ' mm/s' },
    { id: 'threshold-pres-warn', lbl: 'label-pres-warn', suffix: ' bar' },
    { id: 'threshold-pres-crit', lbl: 'label-pres-crit', suffix: ' bar' }
  ];

  sliders.forEach(slider => {
    const el = document.getElementById(slider.id);
    const label = document.getElementById(slider.lbl);
    
    el.addEventListener('input', () => {
      label.innerText = el.value + slider.suffix;
    });
  });

  // Modal displays toggle
  settingsBtn.addEventListener('click', () => {
    if (currentThresholds) populateSliders(currentThresholds);
    settingsModal.classList.remove('hidden');
  });

  function closeSettingsModal() {
    settingsModal.classList.add('hidden');
  }

  [closeSettingsBtn, cancelSettingsBtn].forEach(btn => {
    btn.addEventListener('click', closeSettingsModal);
  });

  // Settings Save Submit
  settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const body = {
      temperature: {
        warn: document.getElementById('threshold-temp-warn').value,
        critical: document.getElementById('threshold-temp-crit').value
      },
      vibration: {
        warn: document.getElementById('threshold-vib-warn').value,
        critical: document.getElementById('threshold-vib-crit').value
      },
      pressure: {
        warn: document.getElementById('threshold-pres-warn').value,
        critical: document.getElementById('threshold-pres-crit').value
      }
    };

    try {
      const response = await fetch(`${API_BASE}/api/telemetry/thresholds`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (response.ok && data.success) {
        currentThresholds = data.thresholds;
        closeSettingsModal();
      } else {
        alert(data.message || 'Failed to modify alert thresholds.');
      }
    } catch (err) {
      console.error(err);
      alert('Threshold modifications failed. Intranet database disconnected.');
    }
  });

  // ==========================================
  // VIEW EXPAND / COLLAPSE CONTROLS
  // ==========================================
  function toggleFactory(factoryId) {
    const card = document.getElementById(`f-card-${factoryId}`);
    const wrapper = document.getElementById(`f-wrapper-${factoryId}`);
    
    if (card.classList.contains('expanded')) {
      card.classList.remove('expanded');
      expandedFactories.delete(factoryId);
      wrapper.style.maxHeight = '0';
    } else {
      card.classList.add('expanded');
      expandedFactories.add(factoryId);
      wrapper.style.maxHeight = '2500px';
    }
  }

  function toggleMachine(machineId) {
    const item = document.getElementById(`m-item-${machineId}`);
    if (item.classList.contains('expanded')) {
      item.classList.remove('expanded');
      expandedMachines.delete(machineId);
    } else {
      item.classList.add('expanded');
      expandedMachines.add(machineId);
    }
  }

  // ==========================================
  // CHIP FILTERING LOGIC
  // ==========================================
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      
      activeFilter = chip.getAttribute('data-filter');
      
      const machineItems = factoriesContainer.querySelectorAll('.machine-item');
      machineItems.forEach(item => {
        const status = item.getAttribute('data-status');
        applyFilterToMachineCard(item, status);
      });
    });
  });

  function applyFilterToMachineCard(card, status) {
    if (activeFilter === 'all' || status === activeFilter) {
      card.style.display = 'block';
      card.style.opacity = '1';
    } else {
      card.style.display = 'none';
      card.style.opacity = '0';
    }
  }
});
