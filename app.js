// RecycleAI Application Logic

document.addEventListener('DOMContentLoaded', () => {
  // Application State
  const state = {
    currentView: 'landing', // 'landing', 'auth', 'app'
    currentSubView: 'dashboard', // 'dashboard', 'new-project', 'predictions', 'analytics', 'reports', 'settings'
    theme: localStorage.getItem('recycleai-theme') || 'light',
    user: {
      name: 'Sarah Connor',
      email: 's.connor@skybuild.io',
      organization: 'SkyBuild Construction',
      role: 'Site Engineer'
    },
    wizard: {
      currentStep: 1,
      data: {
        projectName: '',
        location: '',
        buildingType: '',
        area: '',
        floors: '',
        age: '',
        materials: [],
        demoType: 'mechanical',
        notes: ''
      }
    },
    // Mock database of projects
    projects: [
      { id: '1', name: 'Downtown Plaza Demolition', location: 'Seattle, WA', status: 'Completed', score: 94, date: '2026-05-18', waste: 2450, recyclable: 85, savings: 32000, co2: 120 },
      { id: '2', name: 'Metro Hospital East Wing', location: 'Portland, OR', status: 'Completed', score: 88, date: '2026-05-12', waste: 5120, recyclable: 72, savings: 54000, co2: 215 },
      { id: '3', name: 'Oakwood Residential Estate', location: 'Bellevue, WA', status: 'Completed', score: 91, date: '2026-05-02', waste: 1890, recyclable: 92, savings: 29500, co2: 98 },
      { id: '4', name: 'Old Town Warehouse Terminal', location: 'Tacoma, WA', status: 'Completed', score: 79, date: '2026-04-28', waste: 3820, recyclable: 64, savings: 34200, co2: 145 },
      { id: '5', name: 'Harbor View Commercial Hub', location: 'Seattle, WA', status: 'Pending Review', score: 85, date: '2026-05-20', waste: 2900, recyclable: 82, savings: 38000, co2: 130 }
    ],
    charts: {} // Store chart instances
  };

  // --- Theme Manager ---
  function initTheme() {
    if (state.theme === 'dark' || (state.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.body.classList.add('dark-mode');
      const themeToggle = document.getElementById('theme-toggle');
      if (themeToggle) themeToggle.innerHTML = '☀️';
    } else {
      document.body.classList.remove('dark-mode');
      const themeToggle = document.getElementById('theme-toggle');
      if (themeToggle) themeToggle.innerHTML = '🌙';
    }
  }

  window.toggleTheme = function() {
    if (document.body.classList.contains('dark-mode')) {
      document.body.classList.remove('dark-mode');
      state.theme = 'light';
      document.getElementById('theme-toggle').innerHTML = '🌙';
      showToast('Theme Changed', 'Switched to Light mode.', 'info');
    } else {
      document.body.classList.add('dark-mode');
      state.theme = 'dark';
      document.getElementById('theme-toggle').innerHTML = '☀️';
      showToast('Theme Changed', 'Switched to Dark mode.', 'info');
    }
    localStorage.setItem('recycleai-theme', state.theme);
    // Redraw charts with new colors
    renderAllCharts();
  };

  // --- View Controller (Router) ---
  function navigateTo(view) {
    // Hide all top level views
    document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
    
    if (view === 'landing') {
      document.getElementById('landing-page').classList.add('active');
      state.currentView = 'landing';
    } else if (view === 'auth') {
      document.getElementById('auth-page').classList.add('active');
      state.currentView = 'auth';
      initAuthCards();
    } else if (view === 'app') {
      document.getElementById('app-layout').classList.add('active');
      state.currentView = 'app';
      navigateSubView(state.currentSubView);
      updateSidebarUserProfile();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function navigateSubView(subView) {
    if (state.currentView !== 'app') return;
    
    // Hide all sub-views
    document.querySelectorAll('.page-content').forEach(el => el.classList.remove('active'));
    
    // Deactivate all sidebar links
    document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
    
    const targetView = document.getElementById(`${subView}-view`);
    const targetLink = document.querySelector(`.sidebar-item[data-view="${subView}"]`);
    
    if (targetView) {
      targetView.classList.add('active');
      state.currentSubView = subView;
    }
    if (targetLink) {
      targetLink.classList.add('active');
    }

    // Trigger chart renders if needed
    if (subView === 'dashboard') {
      renderAllCharts();
      renderProjectsTable();
      updateDashboardStats();
    } else if (subView === 'analytics') {
      renderAnalyticsCharts();
    } else if (subView === 'reports') {
      renderReportPreview();
    } else if (subView === 'new-project') {
      resetWizard();
    } else if (subView === 'predictions') {
      renderPredictionsView();
    }
  }

  // Bind Sidebar events
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const target = item.getAttribute('data-view');
      if (target) {
        navigateSubView(target);
      }
    });
  });

  // Bind quick links & CTAs
  window.goToLanding = () => navigateTo('landing');
  window.goToAuth = () => navigateTo('auth');
  window.goToApp = () => navigateTo('app');
  window.goToNewProject = () => navigateSubView('new-project');
  window.logoutUser = () => {
    showToast('Logged Out', 'Successfully logged out of your session.', 'info');
    navigateTo('landing');
  };

  // Profile Dropdown Toggle
  const profileTrigger = document.getElementById('profile-dropdown-trigger');
  const profileMenu = document.getElementById('profile-dropdown-menu');
  if (profileTrigger && profileMenu) {
    profileTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      profileMenu.classList.toggle('active');
    });
    document.addEventListener('click', () => {
      profileMenu.classList.remove('active');
    });
  }

  // --- Auth View Specifics ---
  function initAuthCards() {
    const roleCards = document.querySelectorAll('.role-card');
    roleCards.forEach(card => {
      card.addEventListener('click', () => {
        roleCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        state.user.role = card.getAttribute('data-role');
      });
    });
  }

  window.switchAuthTab = (tab) => {
    const loginFields = document.getElementById('auth-login-fields');
    const registerFields = document.getElementById('auth-register-fields');
    const tabs = document.querySelectorAll('.auth-tab');
    
    tabs.forEach(t => t.classList.remove('active'));
    if (tab === 'login') {
      document.querySelector('.auth-tab:nth-child(1)').classList.add('active');
      loginFields.style.display = 'block';
      registerFields.style.display = 'none';
      document.getElementById('auth-submit-text').innerText = 'Sign In';
      document.getElementById('auth-title').innerText = 'Welcome Back';
      document.getElementById('auth-subtitle').innerText = 'Access predictions and report controls';
    } else {
      document.querySelector('.auth-tab:nth-child(2)').classList.add('active');
      loginFields.style.display = 'none';
      registerFields.style.display = 'block';
      document.getElementById('auth-submit-text').innerText = 'Create Account';
      document.getElementById('auth-title').innerText = 'Join RecycleAI';
      document.getElementById('auth-subtitle').innerText = 'Demolition metrics and optimization engine';
    }
  };

  window.handleAuthSubmit = (e) => {
    e.preventDefault();
    // Simple mock authentication
    const nameVal = document.getElementById('auth-name').value;
    const orgVal = document.getElementById('auth-org').value;
    if (nameVal) state.user.name = nameVal;
    if (orgVal) state.user.organization = orgVal;
    
    showToast('Success', `Welcome, ${state.user.name}! Access granted.`, 'success');
    navigateTo('app');
  };

  function updateSidebarUserProfile() {
    document.getElementById('sidebar-user-name').innerText = state.user.name;
    document.getElementById('sidebar-user-role').innerText = `${state.user.role} @ ${state.user.organization}`;
    document.getElementById('header-avatar-initials').innerText = state.user.name.split(' ').map(n => n[0]).join('');
  }

  // --- Toast Notification System ---
  window.showToast = function(title, desc, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : type === 'info' ? 'info' : ''}`;
    
    let icon = '⚡';
    if (type === 'success') icon = '✅';
    else if (type === 'error') icon = '❌';
    else if (type === 'info') icon = 'ℹ️';

    toast.innerHTML = `
      <div style="font-size: 1.2rem; flex-shrink: 0;">${icon}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-desc">${desc}</div>
      </div>
      <div class="toast-close">&times;</div>
    `;

    container.appendChild(toast);

    // Bind close button
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.remove();
    });

    // Auto-remove after 4 seconds
    setTimeout(() => {
      toast.style.animation = 'slideInLeft 0.35s ease reverse forwards';
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  };

  // --- Wizard & New Project Wizard Logic ---
  function resetWizard() {
    state.wizard.currentStep = 1;
    state.wizard.data = {
      projectName: '',
      location: '',
      buildingType: '',
      area: '',
      floors: '',
      age: '',
      materials: [],
      demoType: 'mechanical',
      notes: ''
    };
    
    // Clear inputs in HTML
    document.getElementById('wiz-project-name').value = '';
    document.getElementById('wiz-location').value = '';
    document.getElementById('wiz-building-type').value = '';
    document.getElementById('wiz-area').value = '';
    document.getElementById('wiz-floors').value = '';
    document.getElementById('wiz-age').value = '';
    document.getElementById('wiz-notes').value = '';
    
    document.querySelectorAll('.material-card-select').forEach(c => c.classList.remove('selected'));
    document.querySelectorAll('.demo-type-card').forEach(c => c.classList.remove('selected'));
    document.querySelector('.demo-type-card[data-type="mechanical"]').classList.add('selected');
    
    showStep(1);
    
    // Restore wizard normal view in case it was loading
    document.getElementById('wizard-normal-view').style.display = 'block';
    document.getElementById('wizard-loading-view').style.display = 'none';
  }

  function showStep(step) {
    state.wizard.currentStep = step;
    
    // Toggle active contents
    document.querySelectorAll('.wizard-step-content').forEach((el, idx) => {
      if (idx + 1 === step) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    // Update steps indicator in header
    document.querySelectorAll('.wizard-step-indicator').forEach((el, idx) => {
      el.classList.remove('active', 'completed');
      if (idx + 1 < step) {
        el.classList.add('completed');
      } else if (idx + 1 === step) {
        el.classList.add('active');
      }
    });

    // Handle button display
    const prevBtn = document.getElementById('wiz-prev-btn');
    const nextBtn = document.getElementById('wiz-next-btn');

    if (step === 1) {
      prevBtn.style.visibility = 'hidden';
    } else {
      prevBtn.style.visibility = 'visible';
    }

    if (step === 4) {
      nextBtn.innerHTML = 'Predict Waste <span style="margin-left:5px;">🤖</span>';
      nextBtn.classList.add('btn-primary');
      nextBtn.classList.remove('btn-secondary');
    } else {
      nextBtn.innerHTML = 'Next Step &rarr;';
      nextBtn.classList.remove('btn-primary');
      nextBtn.classList.add('btn-secondary');
    }
  }

  window.wizNextStep = () => {
    const step = state.wizard.currentStep;
    
    // Basic validation
    if (step === 1) {
      const name = document.getElementById('wiz-project-name').value;
      const loc = document.getElementById('wiz-location').value;
      const btype = document.getElementById('wiz-building-type').value;
      if (!name || !loc || !btype) {
        showToast('Validation Error', 'Please fill in all project information fields.', 'error');
        return;
      }
      state.wizard.data.projectName = name;
      state.wizard.data.location = loc;
      state.wizard.data.buildingType = btype;
    } else if (step === 2) {
      const area = document.getElementById('wiz-area').value;
      const floors = document.getElementById('wiz-floors').value;
      const age = document.getElementById('wiz-age').value;
      if (!area || !floors || !age) {
        showToast('Validation Error', 'Please fill in building detail fields.', 'error');
        return;
      }
      state.wizard.data.area = area;
      state.wizard.data.floors = floors;
      state.wizard.data.age = age;
    } else if (step === 3) {
      // Gather materials
      const selected = [];
      document.querySelectorAll('.material-card-select.selected').forEach(card => {
        selected.push(card.getAttribute('data-material'));
      });
      if (selected.length === 0) {
        showToast('Validation Error', 'Please select at least one core material.', 'error');
        return;
      }
      state.wizard.data.materials = selected;
    } else if (step === 4) {
      // Finish
      state.wizard.data.notes = document.getElementById('wiz-notes').value;
      runAIPredictionSimulation();
      return;
    }

    showStep(step + 1);
  };

  window.wizPrevStep = () => {
    if (state.wizard.currentStep > 1) {
      showStep(state.wizard.currentStep - 1);
    }
  };

  // Bind Materials selection cards
  document.querySelectorAll('.material-card-select').forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
    });
  });

  // Bind Demolition cards selector
  document.querySelectorAll('.demo-type-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.demo-type-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      state.wizard.data.demoType = card.getAttribute('data-type');
    });
  });

  // --- AI Simulation Prediction Engine ---
  function runAIPredictionSimulation() {
    // Hide inputs, show loading skeleton
    document.getElementById('wizard-normal-view').style.display = 'none';
    const loadingView = document.getElementById('wizard-loading-view');
    loadingView.style.display = 'block';
    
    // Simulate smart step notifications in loader
    const stepsText = [
      'Extracting building spatial dimensions...',
      'Mapping material compositions & densities...',
      'Comparing with historic demolition dataset (n=4,520)...',
      'Running carbon emission estimation model...',
      'Finalizing environmental impact analysis reports...'
    ];
    
    let subStepIdx = 0;
    const progressEl = document.getElementById('wizard-loading-subtext');
    progressEl.innerText = stepsText[0];
    
    const interval = setInterval(() => {
      subStepIdx++;
      if (subStepIdx < stepsText.length) {
        progressEl.innerText = stepsText[subStepIdx];
      }
    }, 500);

    setTimeout(() => {
      clearInterval(interval);
      
      // Perform Mock Math for Prediction values based on inputs
      const area = parseFloat(state.wizard.data.area) || 500;
      const floors = parseFloat(state.wizard.data.floors) || 2;
      const materialsCount = state.wizard.data.materials.length || 3;
      
      // Predict values
      const generatedWaste = Math.round(area * floors * 0.45 * (1 + materialsCount * 0.05));
      const recyclability = Math.round(75 + (state.wizard.data.materials.includes('concrete') ? 8 : 0) + (state.wizard.data.materials.includes('steel') ? 10 : 0) - (state.wizard.data.materials.includes('glass') ? 5 : 0));
      const finalRecyclability = Math.min(96, Math.max(50, recyclability));
      const costSavings = Math.round(generatedWaste * 18.5);
      const co2Reduction = Math.round(generatedWaste * 0.065);
      const confidence = Math.round(88 + Math.random() * 8);

      // Create new project object
      const newProj = {
        id: (state.projects.length + 1).toString(),
        name: state.wizard.data.projectName,
        location: state.wizard.data.location,
        status: 'Completed',
        score: confidence,
        date: new Date().toISOString().split('T')[0],
        waste: generatedWaste,
        recyclable: finalRecyclability,
        savings: costSavings,
        co2: co2Reduction
      };

      // Push to front of project list
      state.projects.unshift(newProj);
      
      showToast('AI Model Finished', 'C&D waste predictions calculated successfully!', 'success');
      
      // Navigate to Predictions screen
      navigateSubView('predictions');
    }, 2800);
  }

  // --- Predictions Screen Rendering ---
  function renderPredictionsView() {
    // If no projects exist (safety)
    if (state.projects.length === 0) return;
    
    // Get latest calculated project (first in array)
    const p = state.projects[0];
    
    document.getElementById('pred-proj-name').innerText = p.name;
    document.getElementById('pred-proj-location').innerText = p.location;
    
    // Update metric numbers
    document.getElementById('pred-waste-value').innerText = `${p.waste.toLocaleString()} tons`;
    document.getElementById('pred-recyclable-value').innerText = `${p.recyclable}%`;
    document.getElementById('pred-savings-value').innerText = `$${p.savings.toLocaleString()}`;
    document.getElementById('pred-co2-value').innerText = `${p.co2.toLocaleString()} tons`;
    
    // Trigger Circular Progress Bars
    animateCircularProgress('pred-confidence-circle', p.score);
    animateCircularProgress('pred-recycle-circle', p.recyclable, true);

    // Create Material breakdown checklist dynamically
    const breakdownContainer = document.getElementById('pred-materials-breakdown');
    breakdownContainer.innerHTML = ''; // reset
    
    const materials = state.wizard.data.materials.length > 0 ? state.wizard.data.materials : ['concrete', 'steel', 'brick'];
    
    materials.forEach(mat => {
      // allocate mock percentage
      let pct = 40;
      if (mat === 'concrete') pct = 55;
      else if (mat === 'steel') pct = 15;
      else if (mat === 'brick') pct = 20;
      else if (mat === 'wood') pct = 8;
      else if (mat === 'glass') pct = 2;
      
      const tons = Math.round(p.waste * (pct/100));

      const card = document.createElement('div');
      card.className = 'card-item';
      card.style = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background-color: var(--bg-tertiary);
        border-radius: var(--radius-md);
        font-size: 0.9rem;
      `;
      card.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px; text-transform:capitalize;">
          <strong>${mat}</strong>
        </div>
        <div style="display:flex; align-items:center; gap:15px;">
          <span style="color:var(--text-secondary);">${pct}%</span>
          <span style="font-weight:700;">${tons.toLocaleString()} t</span>
        </div>
      `;
      breakdownContainer.appendChild(card);
    });

    // Handle Recommendations Badge color based on recycling percentage
    const ratingLabel = document.getElementById('sustainability-rating-label');
    const ratingBadge = document.getElementById('sustainability-rating-badge');
    
    if (p.recyclable >= 85) {
      ratingLabel.innerText = 'Platinum Rank';
      ratingBadge.className = 'badge badge-success';
    } else if (p.recyclable >= 75) {
      ratingLabel.innerText = 'Gold Rank';
      ratingBadge.className = 'badge badge-info';
    } else {
      ratingLabel.innerText = 'Silver Rank';
      ratingBadge.className = 'badge badge-warning';
    }
  }

  function animateCircularProgress(id, targetValue, isSecondary = false) {
    const circle = document.getElementById(id);
    const textNum = circle.parentElement.querySelector('.progress-number');
    
    if (!circle || !textNum) return;

    // Reset circle
    circle.style.strokeDashoffset = 440;
    
    // Animate Text numbering
    let currentVal = 0;
    const duration = 1500;
    const intervalTime = 20;
    const step = targetValue / (duration / intervalTime);
    
    const textTimer = setInterval(() => {
      currentVal += step;
      if (currentVal >= targetValue) {
        textNum.innerText = `${targetValue}%`;
        clearInterval(textTimer);
      } else {
        textNum.innerText = `${Math.floor(currentVal)}%`;
      }
    }, intervalTime);

    // Animate stroke svg offset
    setTimeout(() => {
      const radius = circle.r.baseVal.value;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (targetValue / 100) * circumference;
      circle.style.strokeDashoffset = offset;
    }, 100);
  }

  // --- Dashboard Logic ---
  function updateDashboardStats() {
    let totalWaste = 0;
    let totalSavings = 0;
    let totalCo2 = 0;
    let recyclableSum = 0;
    
    state.projects.forEach(p => {
      totalWaste += p.waste;
      totalSavings += p.savings;
      totalCo2 += p.co2;
      recyclableSum += p.recyclable;
    });

    const avgRecyclable = Math.round(recyclableSum / state.projects.length);

    document.getElementById('dash-stat-waste').innerText = `${(totalWaste/1000).toFixed(1)}k tons`;
    document.getElementById('dash-stat-recyclable').innerText = `${avgRecyclable}%`;
    document.getElementById('dash-stat-savings').innerText = `$${(totalSavings/1000).toFixed(0)}k`;
    document.getElementById('dash-stat-co2').innerText = `${totalCo2.toLocaleString()} t`;
  }

  function renderProjectsTable() {
    const tbody = document.getElementById('dashboard-projects-tbody');
    if (!tbody) return;

    tbody.innerHTML = ''; // reset

    state.projects.forEach(p => {
      const tr = document.createElement('tr');
      
      let badgeClass = 'score-high';
      if (p.score < 80) badgeClass = 'score-low';
      else if (p.score < 90) badgeClass = 'score-medium';

      tr.innerHTML = `
        <td class="project-name-cell">${p.name}</td>
        <td>${p.location}</td>
        <td>
          <span class="badge ${p.status === 'Completed' ? 'badge-success' : 'badge-warning'}">${p.status}</span>
        </td>
        <td>
          <span class="score-badge ${badgeClass}">${p.score}%</span>
        </td>
        <td>${p.date}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  // --- ApexCharts Drawers ---
  function getThemeColors() {
    const isDark = document.body.classList.contains('dark-mode');
    return {
      primary: isDark ? '#10B981' : '#16A34A',
      secondary: isDark ? '#3B82F6' : '#2563EB',
      accent: isDark ? '#34D399' : '#10B981',
      warning: '#F59E0B',
      text: isDark ? '#94A3B8' : '#475569',
      grid: isDark ? '#1E293B' : '#E2E8F0',
      tooltipBg: isDark ? '#0F172A' : '#FFFFFF',
      tooltipBorder: isDark ? '#1E293B' : '#E2E8F0',
      tooltipText: isDark ? '#F8FAFC' : '#0F172A'
    };
  }

  function renderAllCharts() {
    const colors = getThemeColors();

    // Destroy existing charts if they exist
    if (state.charts.dashTrend) state.charts.dashTrend.destroy();
    if (state.charts.dashRatio) state.charts.dashRatio.destroy();

    // 1. Line Chart: Waste Trends Over Time
    const trendContainer = document.getElementById('chart-waste-trends');
    if (trendContainer) {
      trendContainer.innerHTML = '';
      const trendOptions = {
        series: [{
          name: 'Concrete Waste',
          data: [1200, 1600, 1100, 1900, 1500, 2400, 2900]
        }, {
          name: 'Steel Waste',
          data: [400, 300, 450, 600, 400, 700, 950]
        }],
        chart: {
          type: 'area',
          height: 280,
          toolbar: { show: false },
          background: 'transparent'
        },
        colors: [colors.primary, colors.secondary],
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 2 },
        grid: {
          borderColor: colors.grid,
          strokeDashArray: 4
        },
        xaxis: {
          categories: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
          labels: { style: { colors: colors.text } }
        },
        yaxis: {
          labels: { style: { colors: colors.text } }
        },
        tooltip: {
          theme: document.body.classList.contains('dark-mode') ? 'dark' : 'light',
          x: { show: true }
        },
        fill: {
          type: 'gradient',
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.25,
            opacityTo: 0.05,
            stops: [0, 90, 100]
          }
        },
        legend: {
          position: 'top',
          horizontalAlign: 'right',
          labels: { colors: colors.text }
        }
      };

      state.charts.dashTrend = new ApexCharts(trendContainer, trendOptions);
      state.charts.dashTrend.render();
    }

    // 2. Pie Chart: Recyclable vs Landfill
    const ratioContainer = document.getElementById('chart-recyclable-ratio');
    if (ratioContainer) {
      ratioContainer.innerHTML = '';
      const ratioOptions = {
        series: [82, 18],
        chart: {
          type: 'donut',
          height: 280,
          background: 'transparent'
        },
        labels: ['Recyclable Material', 'Landfill Disposed'],
        colors: [colors.accent, colors.warning],
        stroke: { show: false },
        plotOptions: {
          pie: {
            donut: {
              size: '72%',
              labels: {
                show: true,
                name: {
                  show: true,
                  fontSize: '14px',
                  color: colors.text,
                  offsetY: -5
                },
                value: {
                  show: true,
                  fontSize: '20px',
                  fontWeight: 700,
                  color: colors.colors === 'dark' ? '#F8FAFC' : '#0F172A',
                  offsetY: 5,
                  formatter: function(val) { return val + '%'; }
                },
                total: {
                  show: true,
                  label: 'Avg Efficiency',
                  color: colors.text,
                  formatter: function() { return '82%'; }
                }
              }
            }
          }
        },
        legend: {
          position: 'bottom',
          labels: { colors: colors.text }
        },
        tooltip: {
          theme: document.body.classList.contains('dark-mode') ? 'dark' : 'light'
        }
      };

      state.charts.dashRatio = new ApexCharts(ratioContainer, ratioOptions);
      state.charts.dashRatio.render();
    }
  }

  // Analytics tab specific charts
  function renderAnalyticsCharts() {
    const colors = getThemeColors();

    if (state.charts.analMaterial) state.charts.analMaterial.destroy();
    if (state.charts.analSavings) state.charts.analSavings.destroy();
    if (state.charts.analHeatmap) state.charts.analHeatmap.destroy();

    // 1. Horizontal Bar: Material-wise breakdown
    const matContainer = document.getElementById('chart-material-breakdown');
    if (matContainer) {
      matContainer.innerHTML = '';
      const matOptions = {
        series: [{
          name: 'Generated (tons)',
          data: [4200, 2100, 1800, 950, 420]
        }],
        chart: {
          type: 'bar',
          height: 280,
          toolbar: { show: false },
          background: 'transparent'
        },
        plotOptions: {
          bar: {
            borderRadius: 6,
            horizontal: true,
            barHeight: '60%'
          }
        },
        colors: [colors.primary],
        dataLabels: { enabled: false },
        xaxis: {
          categories: ['Concrete', 'Brick', 'Steel', 'Wood', 'Glass'],
          labels: { style: { colors: colors.text } }
        },
        yaxis: {
          labels: { style: { colors: colors.text } }
        },
        grid: {
          borderColor: colors.grid,
          strokeDashArray: 4
        },
        tooltip: {
          theme: document.body.classList.contains('dark-mode') ? 'dark' : 'light'
        }
      };

      state.charts.analMaterial = new ApexCharts(matContainer, matOptions);
      state.charts.analMaterial.render();
    }

    // 2. Bar Chart: Cost Savings
    const savingsContainer = document.getElementById('chart-cost-savings-trend');
    if (savingsContainer) {
      savingsContainer.innerHTML = '';
      const savingsOptions = {
        series: [{
          name: 'Cost Savings ($)',
          data: [15000, 24000, 18000, 32000, 29000, 41000]
        }],
        chart: {
          type: 'bar',
          height: 280,
          toolbar: { show: false },
          background: 'transparent'
        },
        plotOptions: {
          bar: {
            borderRadius: 6,
            columnWidth: '50%'
          }
        },
        colors: [colors.secondary],
        dataLabels: { enabled: false },
        xaxis: {
          categories: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
          labels: { style: { colors: colors.text } }
        },
        yaxis: {
          labels: {
            style: { colors: colors.text },
            formatter: function(val) { return '$' + val / 1000 + 'k'; }
          }
        },
        grid: {
          borderColor: colors.grid,
          strokeDashArray: 4
        },
        tooltip: {
          theme: document.body.classList.contains('dark-mode') ? 'dark' : 'light'
        }
      };

      state.charts.analSavings = new ApexCharts(savingsContainer, savingsOptions);
      state.charts.analSavings.render();
    }

    // 3. City-Wise Heatmap / Columns
    const heatContainer = document.getElementById('chart-city-heatmap');
    if (heatContainer) {
      heatContainer.innerHTML = '';
      const heatOptions = {
        series: [{
          name: 'Seattle',
          data: [5200, 4500, 6100, 4800]
        }, {
          name: 'Portland',
          data: [3200, 2900, 4100, 3900]
        }, {
          name: 'Tacoma',
          data: [2100, 1800, 2500, 2200]
        }, {
          name: 'Bellevue',
          data: [1800, 2200, 1900, 2400]
        }],
        chart: {
          type: 'bar',
          height: 280,
          stacked: true,
          toolbar: { show: false },
          background: 'transparent'
        },
        responsive: [{
          breakpoint: 480,
          options: {
            legend: { position: 'bottom', offsetX: -10, offsetY: 0 }
          }
        }],
        colors: [colors.primary, colors.secondary, colors.accent, colors.warning],
        plotOptions: {
          bar: { horizontal: false, borderRadius: 6 }
        },
        xaxis: {
          categories: ['Concrete', 'Steel', 'Brick', 'Others'],
          labels: { style: { colors: colors.text } }
        },
        yaxis: {
          labels: { style: { colors: colors.text } }
        },
        legend: {
          position: 'right',
          offsetY: 40,
          labels: { colors: colors.text }
        },
        grid: {
          borderColor: colors.grid,
          strokeDashArray: 4
        },
        tooltip: {
          theme: document.body.classList.contains('dark-mode') ? 'dark' : 'light'
        }
      };

      state.charts.analHeatmap = new ApexCharts(heatContainer, heatOptions);
      state.charts.analHeatmap.render();
    }
  }

  // --- Reports Logic ---
  function renderReportPreview() {
    if (state.projects.length === 0) return;
    
    // Choose latest project to display detailed report
    const p = state.projects[0];
    
    document.getElementById('report-doc-title').innerText = `RecycleAI Detailed Prediction Summary: ${p.name}`;
    document.getElementById('report-meta-name').innerText = p.name;
    document.getElementById('report-meta-loc').innerText = p.location;
    document.getElementById('report-meta-date').innerText = p.date;
    
    document.getElementById('report-waste-calc').innerText = `${p.waste.toLocaleString()} tons`;
    document.getElementById('report-recycle-pct').innerText = `${p.recyclable}%`;
    document.getElementById('report-savings-calc').innerText = `$${p.savings.toLocaleString()}`;
    document.getElementById('report-co2-calc').innerText = `${p.co2.toLocaleString()} tons`;

    // Dynamic AI textual summary description
    const summaryText = document.getElementById('report-ai-summary-text');
    summaryText.innerText = `Based on the project attributes for "${p.name}" (located in ${p.location}), RecycleAI models predict a total waste generation of ${p.waste.toLocaleString()} metric tons. Leveraging ${state.user.role === 'Site Engineer' ? 'advanced mechanical sorting' : 'selective manual separation'} techniques can recover approximately ${p.recyclable}% of this mass (specifically high-grade concrete aggregate and structural steel rebar). 

By executing the structured recycling checklist, your team is positioned to achieve a net cost savings of $${p.savings.toLocaleString()} in landfill tipping fee waivers and raw aggregate repurchases. Additionally, this diverted waste corresponds to a CO₂ reduction equivalent of ${p.co2.toLocaleString()} metric tons, assisting your organization in meeting LEED green building guidelines.`;
  }

  window.exportReport = (type) => {
    showToast('Export Triggered', `Preparing to export report data in ${type} format.`, 'info');
    setTimeout(() => {
      showToast('Export Success', `Downloaded RecycleAI_Report_${state.projects[0].name.replace(/\s+/g, '_')}.${type.toLowerCase()}`, 'success');
    }, 1500);
  };

  window.shareReport = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Link Copied', 'Project prediction report link copied to clipboard.', 'success');
  };

  // --- Initialization Calls ---
  initTheme();
  navigateTo('landing'); // Default view
});
