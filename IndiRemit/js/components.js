/**
 * IndiRemit - Components JavaScript
 * Specialized UI Components and Interactions
 */

// OTP Input Component
class OTPInput {
  constructor(container, length = 6) {
    this.container = container;
    this.length = length;
    this.inputs = [];
    this.value = '';
    
    this.init();
  }
  
  init() {
    const fieldsContainer = this.container.querySelector('.otp-fields');
    if (!fieldsContainer) return;
    
    // Create input fields
    for (let i = 0; i < this.length; i++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.className = 'otp-field';
      input.setAttribute('data-index', i);
      
      input.addEventListener('input', (e) => this.handleInput(e));
      input.addEventListener('keydown', (e) => this.handleKeyDown(e));
      input.addEventListener('paste', (e) => this.handlePaste(e));
      
      this.inputs.push(input);
      fieldsContainer.appendChild(input);
    }
    
    // Focus first input
    if (this.inputs.length > 0) {
      this.inputs[0].focus();
    }
  }
  
  handleInput(e) {
    const input = e.target;
    const index = parseInt(input.getAttribute('data-index'));
    
    // Only allow numbers
    input.value = input.value.replace(/[^0-9]/g, '');
    
    if (input.value && index < this.inputs.length - 1) {
      this.inputs[index + 1].focus();
    }
    
    this.updateValue();
  }
  
  handleKeyDown(e) {
    const input = e.target;
    const index = parseInt(input.getAttribute('data-index'));
    
    if (e.key === 'Backspace' && !input.value && index > 0) {
      this.inputs[index - 1].focus();
    }
    
    if (e.key === 'Enter') {
      this.submit();
    }
  }
  
  handlePaste(e) {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text');
    const numbers = text.replace(/[^0-9]/g, '').substring(0, this.length);
    
    this.inputs.forEach((input, index) => {
      input.value = numbers[index] || '';
    });
    
    this.updateValue();
  }
  
  updateValue() {
    this.value = this.inputs.map(input => input.value).join('');
    this.container.setAttribute('data-value', this.value);
    
    // Dispatch custom event
    this.container.dispatchEvent(new CustomEvent('otp-change', {
      detail: { value: this.value, complete: this.value.length === this.length }
    }));
  }
  
  submit() {
    if (this.value.length === this.length) {
      this.container.dispatchEvent(new CustomEvent('otp-submit', {
        detail: { value: this.value }
      }));
    }
  }
  
  clear() {
    this.inputs.forEach(input => input.value = '');
    if (this.inputs.length > 0) {
      this.inputs[0].focus();
    }
    this.updateValue();
  }
}

// Transfer Wizard Component
class TransferWizard {
  constructor(modalId) {
    this.modal = document.getElementById(modalId);
    this.currentStep = 1;
    this.totalSteps = 4;
    this.transferData = {};
    
    this.init();
  }
  
  init() {
    if (!this.modal) return;
    
    // Initialize OTP input if present
    const otpInputContainer = this.modal.querySelector('.otp-input');
    if (otpInputContainer) {
      this.otpInput = new OTPInput(otpInputContainer);
      this.otpInput.container.addEventListener('otp-submit', (e) => {
        this.verifyOTP(e.detail.value);
      });
    }
    
    this.bindEvents();
  }
  
  bindEvents() {
    // Next/Previous step buttons
    const nextButtons = this.modal.querySelectorAll('[onclick="nextTransferStep()"]');
    nextButtons.forEach(btn => {
      btn.removeAttribute('onclick');
      btn.addEventListener('click', () => this.nextStep());
    });
    
    // Back buttons
    const backButtons = this.modal.querySelectorAll('[onclick="previousTransferStep()"]');
    backButtons.forEach(btn => {
      btn.removeAttribute('onclick');
      btn.addEventListener('click', () => this.previousStep());
    });
    
    // Amount input
    const amountInput = this.modal.querySelector('#send-amount');
    if (amountInput) {
      amountInput.addEventListener('input', () => this.updateTransferDetails());
    }
    
    // Wallet selection
    const fromWallet = this.modal.querySelector('#from-wallet');
    if (fromWallet) {
      fromWallet.addEventListener('change', () => this.onWalletChange());
    }
    
    // Recipient selection
    const savedRecipients = this.modal.querySelector('#saved-recipients');
    if (savedRecipients) {
      savedRecipients.addEventListener('change', () => this.onRecipientChange());
    }
  }
  
  nextStep() {
    if (this.validateCurrentStep()) {
      if (this.currentStep < this.totalSteps) {
        this.currentStep++;
        this.updateStepDisplay();
      }
    }
  }
  
  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.updateStepDisplay();
    }
  }
  
  validateCurrentStep() {
    switch (this.currentStep) {
      case 1:
        return this.validateAmountStep();
      case 2:
        return this.validateRecipientStep();
      case 3:
        return this.validatePaymentStep();
      case 4:
        return this.validateConfirmationStep();
      default:
        return true;
    }
  }
  
  validateAmountStep() {
    const amount = document.getElementById('send-amount').value;
    const fromWallet = document.getElementById('from-wallet').value;
    
    if (!amount || parseFloat(amount) <= 0) {
      showAlert('Please enter a valid amount', 'error');
      return false;
    }
    
    if (!fromWallet) {
      selectRecipientType('saved'); // Default selection
      showAlert('Please select a source wallet', 'error');
      return false;
    }
    
    this.transferData.amount = parseFloat(amount);
    this.transferData.fromWallet = fromWallet;
    return true;
  }
  
  validateRecipientStep() {
    const recipient = document.getElementById('saved-recipients').value;
    
    if (!recipient) {
      showAlert('Please select a recipient', 'error');
      return false;
    }
    
    this.transferData.recipient = recipient;
    return true;
  }
  
  validatePaymentStep() {
    // Payment validation (PIN, biometric, etc.)
    this.transferData.paymentMethod = 'wallet';
    return true;
  }
  
  validateConfirmationStep() {
    // Final validation before submission
    return true;
  }
  
  updateStepDisplay() {
    const steps = this.modal.querySelectorAll('.step');
    steps.forEach((step, index) => {
      if (index + 1 <= this.currentStep) {
        step.classList.add('active');
      } else {
        step.classList.remove('active');
      }
    });
    
    // Show/hide step content
    const stepContents = this.modal.querySelectorAll('.transfer-step-content');
    stepContents.forEach((content, index) => {
      if (index + 1 === this.currentStep) {
        content.style.display = 'block';
      } else {
        content.style.display = 'none';
      }
    });
  }
  
  updateTransferDetails() {
    const amount = document.getElementById('send-amount').value;
    const fee = this.calculateFee(amount);
    const total = amount ? parseFloat(amount) + fee : 0;
    
    const totalAmountEl = document.getElementById('total-amount');
    if (totalAmountEl) {
      totalAmountEl.textContent = `₹${total.toFixed(2)}`;
    }
    
    // Update fee breakdown
    this.updateFeeBreakdown(fee, amount);
  }
  
  calculateFee(amount) {
    if (!amount) return 0;
    const transferAmount = parseFloat(amount);
    
    // Fee calculation logic
    if (transferAmount <= 1000) return 10;
    if (transferAmount <= 5000) return 25;
    if (transferAmount <= 10000) return 50;
    return Math.min(transferAmount * 0.005, 100); // 0.5% or max ₹100
  }
  
  updateFeeBreakdown(fee, amount) {
    const feeItems = this.modal.querySelectorAll('.fee-item');
    feeItems.forEach(item => {
      const label = item.querySelector('span').textContent;
      if (label.includes('Transfer Fee')) {
        item.querySelector('span:last-child').textContent = `₹${fee.toFixed(2)}`;
      } else if (label.includes('Total Amount')) {
        const total = (parseFloat(amount) || 0) + fee;
        item.querySelector('span:last-child').textContent = `₹${total.toFixed(2)}`;
      }
    });
  }
  
  onWalletChange() {
    const selectedWallet = document.getElementById('from-wallet').value;
    const amountInput = document.getElementById('send-amount');
    
    if (amountInput && AppState.wallets[selectedWallet]) {
      const maxAmount = AppState.wallets[selectedWallet].available || '0';
      amountInput.max = maxAmount.replace(/,/g, '');
    }
  }
  
  onRecipientChange() {
    const recipient = document.getElementById('saved-recipients').value;
    if (recipient) {
      this.transferData.recipientDetails = mockBeneficiaries.find(b => b.id == recipient);
    }
  }
  
  verifyOTP(otp) {
    showAlert('Verifying OTP...', 'info');
    
    setTimeout(() => {
      if (otp === '123456') { // Mock OTP for demo
        this.submitTransfer();
      } else {
        showAlert('Invalid OTP. Please try again.', 'error');
        this.otpInput.clear();
      }
    }, 2000);
  }
  
  submitTransfer() {
    showAlert('Processing transfer...', 'info');
    
    setTimeout(() => {
      this.showSuccessMessage();
      closeModal('send-money-modal');
      
      // Add to transaction history
      const newTransaction = {
        id: Date.now(),
        type: 'sent',
        to: this.transferData.recipientDetails?.name || 'Recipient',
        amount: this.transferData.amount.toString(),
        currency: 'INR',
        date: 'Just now',
        status: 'completed',
        icon: 'fa-paper-plane',
        iconColor: 'primary'
      };
      
      AppState.transactions.unshift(newTransaction);
      renderRecentActivity();
      
      showAlert('Transfer completed successfully!', 'success');
    }, 3000);
  }
  
  showSuccessMessage() {
    const successModal = document.createElement('div');
    successModal.className = 'modal active';
    successModal.innerHTML = `
      <div class="modal-content" style="max-width: 400px; text-align: center;">
        <div style="font-size: 4rem; color: var(--success-500); margin-bottom: 1rem;">
          <i class="fas fa-check-circle"></i>
        </div>
        <h2 style="color: var(--success-500); margin-bottom: 1rem;">Transfer Successful!</h2>
        <p style="color: var(--neutral-600); margin-bottom: 1.5rem;">
          ₹${this.transferData.amount} has been sent to ${this.transferData.recipientDetails?.name || 'recipient'}
        </p>
        <button class="btn btn-primary" onclick="this.closest('.modal').remove()">
          Done
        </button>
      </div>
    `;
    
    document.body.appendChild(successModal);
  }
}

// Notification Component
class NotificationManager {
  constructor() {
    this.container = this.createContainer();
    this.notifications = new Map();
  }
  
  createContainer() {
    const container = document.createElement('div');
    container.id = 'notification-container';
    container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      max-width: 350px;
    `;
    document.body.appendChild(container);
    return container;
  }
  
  show(message, type = 'info', duration = 5000) {
    const id = Date.now() + Math.random();
    const notification = this.createNotification(id, message, type);
    
    this.container.appendChild(notification);
    this.notifications.set(id, notification);
    
    // Animate in
    setTimeout(() => {
      notification.classList.add('show');
    }, 100);
    
    // Auto remove
    if (duration > 0) {
      setTimeout(() => {
        this.remove(id);
      }, duration);
    }
    
    return id;
  }
  
  createNotification(id, message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
      background: white;
      border-left: 4px solid ${this.getTypeColor(type)};
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transform: translateX(100%);
      transition: all 0.3s ease;
      position: relative;
    `;
    
    notification.innerHTML = `
      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <i class="fas ${this.getTypeIcon(type)}" style="color: ${this.getTypeColor(type)}; font-size: 1.25rem; margin-top: 2px;"></i>
        <div style="flex: 1;">
          <p style="margin: 0; color: #1f2937; font-weight: 500;">${message}</p>
        </div>
        <button onclick="notificationManager.remove(${id})" style="
          background: none; 
          border: none; 
          color: #6b7280; 
          cursor: pointer; 
          padding: 0;
          font-size: 1rem;
        ">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;
    
    notification.id = `notification-${id}`;
    return notification;
  }
  
  remove(id) {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
        this.notifications.delete(id);
      }, 300);
    }
  }
  
  getTypeColor(type) {
    const colors = {
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6'
    };
    return colors[type] || colors.info;
  }
  
  getTypeIcon(type) {
    const icons = {
      success: 'fa-check-circle',
      warning: 'fa-exclamation-triangle',
      error: 'fa-times-circle',
      info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
  }
}

// Global notification manager
const notificationManager = new NotificationManager();

// Chart Component (Placeholder for future implementation)
class Chart {
  constructor(container, type, data) {
    this.container = container;
    this.type = type;
    this.data = data;
    this.init();
  }
  
  init() {
    // Placeholder for chart implementation
    // In a real app, you would use libraries like Chart.js, D3.js, etc.
    this.container.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #6b7280;">
        <div style="text-align: center;">
          <i class="fas fa-chart-bar" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
          <p>Chart visualization would appear here</p>
          <p style="font-size: 0.875rem; opacity: 0.7;">Type: ${this.type}</p>
        </div>
      </div>
    `;
  }
  
  update(data) {
    this.data = data;
    // Update chart with new data
  }
  
  destroy() {
    this.container.innerHTML = '';
  }
}

// Data Table Component
class DataTable {
  constructor(container, options = {}) {
    this.container = container;
    this.data = options.data || [];
    this.columns = options.columns || [];
    this.sortable = options.sortable !== false;
    this.searchable = options.searchable !== false;
    this.pagination = options.pagination !== false;
    
    this.currentPage = 1;
    this.pageSize = options.pageSize || 10;
    this.sortColumn = null;
    this.sortDirection = 'asc';
    this.searchTerm = '';
    
    this.init();
  }
  
  init() {
    this.render();
    this.bindEvents();
  }
  
  render() {
    const filteredData = this.getFilteredData();
    const paginatedData = this.getPaginatedData(filteredData);
    
    this.container.innerHTML = `
      ${this.renderSearchBox()}
      <div style="overflow-x: auto;">
        <table class="data-table">
          ${this.renderTableHeader()}
          ${this.renderTableBody(paginatedData)}
        </table>
      </div>
      ${this.renderPagination(filteredData.length)}
    `;
  }
  
  renderSearchBox() {
    if (!this.searchable) return '';
    
    return `
      <div class="search-filter" style="margin-bottom: 1rem;">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input type="text" placeholder="Search..." value="${this.searchTerm}" 
                 oninput="dataTable_${this.container.id}.search(this.value)">
        </div>
      </div>
    `;
  }
  
  renderTableHeader() {
    return `
      <thead>
        <tr>
          ${this.columns.map(col => `
            <th ${this.sortable ? `onclick="dataTable_${this.container.id}.sort('${col.key}')"` : ''}>
              ${col.label}
              ${this.sortable ? this.renderSortIcon(col.key) : ''}
            </th>
          `).join('')}
        </tr>
      </thead>
    `;
  }
  
  renderSortIcon(columnKey) {
    if (this.sortColumn !== columnKey) {
      return '<i class="fas fa-sort" style="opacity: 0.3;"></i>';
    }
    
    return `<i class="fas fa-sort-${this.sortDirection === 'asc' ? 'up' : 'down'}"></i>`;
  }
  
  renderTableBody(data) {
    if (data.length === 0) {
      return `
        <tbody>
          <tr>
            <td colspan="${this.columns.length}" style="text-align: center; padding: 2rem; color: #6b7280;">
              No data found
            </td>
          </tr>
        </tbody>
      `;
    }
    
    return `
      <tbody>
        ${data.map(row => `
          <tr>
            ${this.columns.map(col => `
              <td>${this.formatCell(row[col.key], col)}</td>
            `).join('')}
          </tr>
        `).join('')}
      </tbody>
    `;
  }
  
  renderPagination(totalItems) {
    if (!this.pagination) return '';
    
    const totalPages = Math.ceil(totalItems / this.pageSize);
    if (totalPages <= 1) return '';
    
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    
    return `
      <div style="display: flex; justify-content: between; align-items: center; margin-top: 1rem; padding: 1rem; background: #f9fafb; border-radius: 8px;">
        <div style="font-size: 0.875rem; color: #6b7280;">
          Showing ${((this.currentPage - 1) * this.pageSize) + 1} to ${Math.min(this.currentPage * this.pageSize, totalItems)} of ${totalItems} results
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button onclick="dataTable_${this.container.id}.goToPage(${this.currentPage - 1})" 
                  ${this.currentPage === 1 ? 'disabled' : ''} style="
            padding: 0.5rem 0.75rem; border: 1px solid #d1d5db; background: white; 
            border-radius: 6px; cursor: pointer; ${this.currentPage === 1 ? 'opacity: 0.5; cursor: not-allowed;' : ''}
          ">
            <i class="fas fa-chevron-left"></i>
          </button>
          ${pages.map(page => `
            <button onclick="dataTable_${this.container.id}.goToPage(${page})" 
                    ${page === this.currentPage ? 'disabled' : ''} style="
              padding: 0.5rem 0.75rem; border: 1px solid #d1d5db; background: ${page === this.currentPage ? '#0057FF' : 'white'}; 
              color: ${page === this.currentPage ? 'white' : '#374151'};
              border-radius: 6px; cursor: pointer;
            ">
              ${page}
            </button>
          `).join('')}
          <button onclick="dataTable_${this.container.id}.goToPage(${this.currentPage + 1})" 
                  ${this.currentPage === totalPages ? 'disabled' : ''} style="
            padding: 0.5rem 0.75rem; border: 1px solid #d1d5db; background: white; 
            border-radius: 6px; cursor: pointer; ${this.currentPage === totalPages ? 'opacity: 0.5; cursor: not-allowed;' : ''}
          ">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    `;
  }
  
  formatCell(value, column) {
    if (column.format) {
      return column.format(value);
    }
    
    if (column.type === 'date') {
      return new Date(value).toLocaleDateString();
    }
    
    if (column.type === 'currency') {
      return `₹${parseFloat(value).toLocaleString('en-IN')}`;
    }
    
    return value || '-';
  }
  
  getFilteredData() {
    let filtered = [...this.data];
    
    if (this.searchTerm) {
      filtered = filtered.filter(row => {
        return this.columns.some(col => {
          const cellValue = row[col.key];
          return cellValue && cellValue.toString().toLowerCase().includes(this.searchTerm.toLowerCase());
        });
      });
    }
    
    return filtered;
  }
  
  getPaginatedData(data) {
    if (!this.pagination) return data;
    
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return data.slice(start, end);
  }
  
  search(term) {
    this.searchTerm = term;
    this.currentPage = 1;
    this.render();
  }
  
  sort(columnKey) {
    if (this.sortColumn === columnKey) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = columnKey;
      this.sortDirection = 'asc';
    }
    
    this.data.sort((a, b) => {
      let aVal = a[columnKey];
      let bVal = b[columnKey];
      
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      
      if (aVal < bVal) return this.sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    
    this.render();
  }
  
  goToPage(page) {
    const totalPages = Math.ceil(this.getFilteredData().length / this.pageSize);
    if (page >= 1 && page <= totalPages) {
      this.currentPage = page;
      this.render();
    }
  }
  
  updateData(newData) {
    this.data = newData;
    this.render();
  }
}

// Progress Bar Component
class ProgressBar {
  constructor(container, options = {}) {
    this.container = container;
    this.percentage = options.percentage || 0;
    this.color = options.color || '#10b981';
    this.height = options.height || '8px';
    this.showLabel = options.showLabel !== false;
    
    this.init();
  }
  
  init() {
    this.render();
  }
  
  render() {
    this.container.innerHTML = `
      <div style="
        width: 100%; 
        background-color: #e5e7eb; 
        border-radius: 4px; 
        height: ${this.height};
        overflow: hidden;
      ">
        <div style="
          width: ${this.percentage}%; 
          height: 100%; 
          background-color: ${this.color}; 
          border-radius: 4px; 
          transition: width 0.3s ease;
        "></div>
      </div>
      ${this.showLabel ? `<div style="margin-top: 0.5rem; font-size: 0.875rem; color: #6b7280;">${this.percentage}% complete</div>` : ''}
    `;
  }
  
  update(percentage) {
    this.percentage = Math.max(0, Math.min(100, percentage));
    this.render();
  }
}

// Initialize components when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  // Initialize OTP inputs
  const otpInputs = document.querySelectorAll('.otp-input');
  otpInputs.forEach(container => {
    new OTPInput(container);
  });
  
  // Initialize transfer wizard
  window.transferWizard = new TransferWizard('send-money-modal');
});

// Export components for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    OTPInput,
    TransferWizard,
    NotificationManager,
    Chart,
    DataTable,
    ProgressBar
  };
}