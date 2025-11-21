// Background Service Worker for IndiCoin Browser Mining
class MiningBackgroundService {
  constructor() {
    this.miningEngines = new Map();
    this.isInitialized = false;
    this.init();
  }

  async init() {
    console.log('🚀 IndiCoin Browser Mining Service Started');
    
    // Load user preferences
    await this.loadPreferences();
    
    // Set up message handling
    chrome.runtime.onMessage.addListener(this.handleMessage.bind(this));
    
    // Set up periodic tasks
    this.startPeriodicTasks();
    
    this.isInitialized = true;
  }

  async handleMessage(message, sender, sendResponse) {
    console.log('📨 Message received:', message);
    
    try {
      switch (message.type) {
        case 'START_MINING':
          const result = await this.startMining(message.data);
          sendResponse({ success: true, data: result });
          break;
          
        case 'STOP_MINING':
          await this.stopMining(message.data.tabId);
          sendResponse({ success: true });
          break;
          
        case 'GET_MINING_STATS':
          const stats = await this.getMiningStats(message.data.tabId);
          sendResponse({ success: true, data: stats });
          break;
          
        case 'UPDATE_PREFERENCES':
          await this.updatePreferences(message.data);
          sendResponse({ success: true });
          break;
          
        case 'GET_POOLS':
          const pools = await this.getMiningPools();
          sendResponse({ success: true, data: pools });
          break;
          
        default:
          console.warn('Unknown message type:', message.type);
          sendResponse({ success: false, error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('Background service error:', error);
      sendResponse({ success: false, error: error.message });
    }
    
    return true; // Keep message channel open for async responses
  }

  async startMining({ tabId, config }) {
    console.log('🎯 Starting mining for tab:', tabId);
    
    // Get tab information
    const tab = await chrome.tabs.get(tabId);
    if (!tab) {
      throw new Error('Tab not found');
    }

    // Create mining engine for this tab
    const miningEngine = new BrowserMiningEngine(tabId, tab.url, config);
    
    // Inject mining script into tab
    await this.injectMiningScript(tabId, miningEngine);
    
    // Store mining engine reference
    this.miningEngines.set(tabId, miningEngine);
    
    // Start mining
    await miningEngine.start();
    
    return { message: 'Mining started successfully' };
  }

  async stopMining(tabId) {
    console.log('🛑 Stopping mining for tab:', tabId);
    
    const miningEngine = this.miningEngines.get(tabId);
    if (miningEngine) {
      await miningEngine.stop();
      this.miningEngines.delete(tabId);
    }
    
    // Remove mining script from tab
    await this.removeMiningScript(tabId);
  }

  async injectMiningScript(tabId, miningEngine) {
    // Create mining script
    const miningScript = this.createMiningScript(miningEngine);
    
    // Execute script in tab
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (script) => {
        // Remove existing mining scripts
        const existingScripts = document.querySelectorAll('script[data-indicoin-mining]');
        existingScripts.forEach(script => script.remove());
        
        // Inject new mining script
        const miningScript = document.createElement('script');
        miningScript.setAttribute('data-indicoin-mining', 'true');
        miningScript.textContent = script;
        document.head.appendChild(miningScript);
      },
      args: [miningScript]
    });
  }

  createMiningScript(miningEngine) {
    return `
      (() => {
        console.log('💎 IndiCoin Browser Mining Script Loaded');
        
        class BrowserMiningClient {
          constructor() {
            this.isRunning = false;
            this.hashCount = 0;
            this.validHashes = 0;
            this.coinsEarned = 0;
            this.startTime = null;
            this.currentHashrate = 0;
            this.maxCpuUsage = ${miningEngine.config?.maxCpuUsage || 5};
            this.miningInterval = ${miningEngine.config?.miningInterval || 2000};
            
            this.init();
          }
          
          async init() {
            console.log('Initializing mining client...');
            
            // Create mining UI overlay
            this.createMiningUI();
            
            // Set up mining loop
            this.startMiningLoop();
            
            // Set up performance monitoring
            this.setupPerformanceMonitoring();
          }
          
          createMiningUI() {
            // Remove existing UI
            const existing = document.getElementById('indicoin-mining-ui');
            if (existing) existing.remove();
            
            // Create UI overlay
            const ui = document.createElement('div');
            ui.id = 'indicoin-mining-ui';
            ui.innerHTML = \`
              <div class="mining-ui-container">
                <div class="mining-header">
                  <span class="mining-title">💎 IndiCoin Mining</span>
                  <button class="mining-toggle" onclick="window.stopIndiCoinMining()">⏸</button>
                </div>
                <div class="mining-stats">
                  <div class="stat-item">
                    <span class="stat-label">Hashes:</span>
                    <span class="stat-value" id="mining-hash-count">0</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">Valid:</span>
                    <span class="stat-value" id="mining-valid-hashes">0</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">Rate:</span>
                    <span class="stat-value" id="mining-hashrate">0 H/s</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">Coins:</span>
                    <span class="stat-value" id="mining-coins">0</span>
                  </div>
                </div>
                <div class="mining-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" id="mining-progress"></div>
                  </div>
                  <div class="progress-text" id="mining-progress-text">Ready to mine</div>
                </div>
              </div>
            \`;
            
            // Add styles
            const style = document.createElement('style');
            style.textContent = \`
              .mining-ui-container {
                position: fixed;
                top: 20px;
                right: 20px;
                width: 300px;
                background: linear-gradient(135deg, #1976D2, #1565C0);
                color: white;
                border-radius: 12px;
                padding: 16px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                z-index: 10000;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                backdrop-filter: blur(10px);
              }
              
              .mining-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;
                padding-bottom: 8px;
                border-bottom: 1px solid rgba(255,255,255,0.2);
              }
              
              .mining-title {
                font-weight: bold;
                font-size: 14px;
              }
              
              .mining-toggle {
                background: rgba(255,255,255,0.2);
                border: none;
                color: white;
                padding: 4px 8px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
              }
              
              .mining-stats {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 8px;
                margin-bottom: 12px;
              }
              
              .stat-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
              }
              
              .stat-label {
                font-size: 11px;
                opacity: 0.8;
              }
              
              .stat-value {
                font-weight: bold;
                font-size: 11px;
              }
              
              .mining-progress {
                margin-top: 8px;
              }
              
              .progress-bar {
                width: 100%;
                height: 4px;
                background: rgba(255,255,255,0.2);
                border-radius: 2px;
                overflow: hidden;
                margin-bottom: 4px;
              }
              
              .progress-fill {
                height: 100%;
                background: #4CAF50;
                width: 0%;
                transition: width 0.3s ease;
              }
              
              .progress-text {
                font-size: 10px;
                text-align: center;
                opacity: 0.8;
              }
              
              @media (max-width: 600px) {
                .mining-ui-container {
                  width: calc(100vw - 40px);
                  top: auto;
                  bottom: 20px;
                  right: 20px;
                }
              }
            \`;
            
            document.head.appendChild(style);
            document.body.appendChild(ui);
            
            // Make stop function globally available
            window.stopIndiCoinMining = () => {
              window.indicoinMiningClient?.stop();
            };
          }
          
          async start() {
            if (this.isRunning) return;
            
            console.log('🚀 Starting browser mining...');
            this.isRunning = true;
            this.startTime = Date.now();
            
            this.updateUI({ status: 'Mining...' });
            await this.mine();
          }
          
          async stop() {
            if (!this.isRunning) return;
            
            console.log('⏹️ Stopping browser mining...');
            this.isRunning = false;
            this.updateUI({ status: 'Stopped' });
            
            // Remove UI after a delay
            setTimeout(() => {
              const ui = document.getElementById('indicoin-mining-ui');
              if (ui) ui.remove();
            }, 2000);
          }
          
          async mine() {
            while (this.isRunning) {
              try {
                const startTime = performance.now();
                
                // Perform mining task
                const result = await this.performMiningTask();
                
                if (result.valid) {
                  this.validHashes++;
                  this.coinsEarned += result.reward || 0;
                }
                
                this.hashCount++;
                
                // Update stats
                const elapsed = (Date.now() - this.startTime) / 1000;
                this.currentHashrate = this.hashCount / elapsed;
                
                // Update UI
                this.updateUI({
                  hashCount: this.hashCount,
                  validHashes: this.validHashes,
                  hashrate: this.currentHashrate,
                  coins: this.coinsEarned,
                  progress: (this.validHashes / this.hashCount) * 100
                });
                
                // Rate limiting
                const processingTime = performance.now() - startTime;
                const waitTime = Math.max(0, this.miningInterval - processingTime);
                
                if (waitTime > 0) {
                  await new Promise(resolve => setTimeout(resolve, waitTime));
                }
                
              } catch (error) {
                console.error('Mining error:', error);
                this.updateUI({ status: 'Error: ' + error.message });
                
                // Wait before retrying
                await new Promise(resolve => setTimeout(resolve, 5000));
              }
            }
          }
          
          async performMiningTask() {
            // Generate mining data
            const nonce = Math.floor(Math.random() * 1000000);
            const timestamp = Date.now();
            const data = \`IndiCoin-Browser-\${timestamp}-\${nonce}\`;
            
            // Perform hash calculation (simplified SHA-256 simulation)
            const hash = await this.calculateHash(data);
            
            // Check difficulty
            const difficulty = 1000; // Simplified difficulty
            const targetHashes = Math.floor(Math.log(difficulty) / Math.log(16));
            const isValid = hash.startsWith('0'.repeat(Math.floor(targetHashes / 4)));
            
            return {
              hash,
              valid: isValid,
              reward: isValid ? (Math.random() * 0.001) : 0
            };
          }
          
          async calculateHash(data) {
            // Simplified hash calculation for browser performance
            let hash = 0;
            for (let i = 0; i < data.length; i++) {
              const char = data.charCodeAt(i);
              hash = ((hash << 5) - hash) + char;
              hash = hash & hash; // Convert to 32bit integer
            }
            return Math.abs(hash).toString(16).padStart(8, '0');
          }
          
          updateUI(stats) {
            if (stats.status !== undefined) {
              document.getElementById('mining-progress-text').textContent = stats.status;
            }
            if (stats.hashCount !== undefined) {
              document.getElementById('mining-hash-count').textContent = stats.hashCount.toLocaleString();
            }
            if (stats.validHashes !== undefined) {
              document.getElementById('mining-valid-hashes').textContent = stats.validHashes.toLocaleString();
            }
            if (stats.hashrate !== undefined) {
              document.getElementById('mining-hashrate').textContent = \`\${stats.hashrate.toFixed(2)} H/s\`;
            }
            if (stats.coins !== undefined) {
              document.getElementById('mining-coins').textContent = stats.coins.toFixed(6);
            }
            if (stats.progress !== undefined) {
              document.getElementById('mining-progress').style.width = \`\${Math.min(stats.progress, 100)}%\`;
            }
          }
          
          setupPerformanceMonitoring() {
            // Monitor CPU usage and adjust mining intensity
            setInterval(() => {
              if (this.isRunning && typeof performance !== 'undefined') {
                const load = performance.now();
                
                // Simple CPU load monitoring
                if (load > 50) { // If processing takes too long
                  console.log('High CPU load detected, reducing mining intensity');
                  this.miningInterval += 500; // Slow down mining
                } else if (this.miningInterval > 1000 && load < 20) {
                  console.log('Low CPU load detected, increasing mining intensity');
                  this.miningInterval = Math.max(1000, this.miningInterval - 100); // Speed up mining
                }
              }
            }, 10000); // Check every 10 seconds
          }
        }
        
        // Initialize mining client
        window.indicoinMiningClient = new BrowserMiningClient();
        window.indicoinMiningClient.start();
        
        // Cleanup on page unload
        window.addEventListener('beforeunload', () => {
          if (window.indicoinMiningClient) {
            window.indicoinMiningClient.stop();
          }
        });
        
      })();
    `;
  }

  async removeMiningScript(tabId) {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        // Remove mining UI
        const ui = document.getElementById('indicoin-mining-ui');
        if (ui) ui.remove();
        
        // Remove mining scripts
        const scripts = document.querySelectorAll('script[data-indicoin-mining]');
        scripts.forEach(script => script.remove());
        
        // Clear global functions
        if (window.stopIndiCoinMining) {
          delete window.stopIndiCoinMining;
        }
        if (window.indicoinMiningClient) {
          delete window.indicoinMiningClient;
        }
      }
    });
  }

  async getMiningStats(tabId) {
    const miningEngine = this.miningEngines.get(tabId);
    if (miningEngine) {
      return miningEngine.getStats();
    }
    return null;
  }

  async loadPreferences() {
    try {
      const result = await chrome.storage.sync.get(['miningPreferences']);
      this.preferences = result.miningPreferences || this.getDefaultPreferences();
    } catch (error) {
      console.error('Failed to load preferences:', error);
      this.preferences = this.getDefaultPreferences();
    }
  }

  async updatePreferences(newPreferences) {
    this.preferences = { ...this.preferences, ...newPreferences };
    await chrome.storage.sync.set({ miningPreferences: this.preferences });
  }

  getDefaultPreferences() {
    return {
      maxCpuUsage: 5,
      miningInterval: 2000,
      autoStart: false,
      notifications: true,
      miningPools: []
    };
  }

  startPeriodicTasks() {
    // Check mining status every minute
    setInterval(async () => {
      for (const [tabId, engine] of this.miningEngines) {
        try {
          const stats = engine.getStats();
          if (stats && this.preferences.notifications) {
            // Send mining update notification
            this.sendMiningNotification(tabId, stats);
          }
        } catch (error) {
          console.error('Error checking mining status for tab', tabId, error);
        }
      }
    }, 60000);
  }

  sendMiningNotification(tabId, stats) {
    chrome.tabs.get(tabId, (tab) => {
      if (chrome.runtime.lastError) return;
      
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'IndiCoin Mining Update',
        message: `Hashes: ${stats.hashCount}, Valid: ${stats.validHashes}, Coins: ${stats.coinsEarned.toFixed(6)}`
      });
    });
  }
}

// Initialize background service
new MiningBackgroundService();