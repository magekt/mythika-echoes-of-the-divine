// Recovery - Auto-recovery patterns and manual override for scene errors
// Phase 169-04: Error Boundaries & Graceful Degradation

globalThis.Recovery = (function() {
  const attemptCounts = new Map(); // scene:errorPattern -> count
  const MAX_ATTEMPTS = 3;

  function handleSceneError(scene, error) {
    const key = `${scene}:${error.name}:${error.message.slice(0, 50)}`;
    const attempts = attemptCounts.get(key) || 0;
    
    if (attempts >= MAX_ATTEMPTS) {
      return { recovered: false, reason: 'max-attempts' };
    }
    
    attemptCounts.set(key, attempts + 1);
    
    // Pattern 1: Missing asset (failed import, missing image/audio)
    if (isMissingAssetError(error)) {
      return { recovered: true, action: 'fallback-asset', message: 'Using fallback asset' };
    }
    
    // Pattern 2: Corrupt save (hydration failure)
    if (isCorruptSaveError(error)) {
      if (typeof SaveSystem !== 'undefined' && SaveSystem.migrate) {
        SaveSystem.migrate(); // triggers migration chain
      }
      return { recovered: true, action: 'migrate-save', message: 'Save migrated' };
    }
    
    // Pattern 3: Network/error loading resources
    if (isNetworkError(error)) {
      if (typeof gScene !== 'undefined' && gScene.go) {
        setTimeout(() => gScene.go(scene), 1000 * (attempts + 1)); // retry with backoff
      }
      return { recovered: true, action: 'retry', message: 'Retrying...' };
    }
    
    // Pattern 4: TypeError/ReferenceError in scene code — likely coding error
    if (error instanceof TypeError || error instanceof ReferenceError) {
      return { recovered: false, reason: 'code-error' };
    }
    
    return { recovered: false, reason: 'unknown-pattern' };
  }

  function isMissingAssetError(error) {
    const msg = error.message || '';
    return msg.includes('Failed to fetch') || 
           msg.includes('404') ||
           (msg.includes('load') && msg.includes('asset'));
  }

  function isCorruptSaveError(error) {
    const msg = error.message || '';
    return msg.includes('hydrate') ||
           msg.includes('migrate') ||
           (msg.includes('save') && msg.includes('corrupt'));
  }

  function isNetworkError(error) {
    return (error instanceof TypeError && error.message.includes('network')) ||
           error.name === 'NetworkError';
  }

  function forceReset() {
    // Preserve meta state
    const meta = {
      settings: (typeof G !== 'undefined' && G.state && G.state.settings) || {},
      achievements: (typeof G !== 'undefined' && G.state && G.state.achievements) || [],
      statistics: (typeof G !== 'undefined' && G.state && G.state.statistics) || {},
      tutorialFlags: (typeof G !== 'undefined' && G.state && G.state.tutorialFlags) || {},
      saveVersion: (typeof G !== 'undefined' && G.state && G.state.saveVersion) || 1
    };
    
    // Create fresh default state
    let freshState = {};
    if (typeof G !== 'undefined' && G.createDefaultState) {
      freshState = G.createDefaultState();
    } else {
      freshState = {
        scene: 'title',
        player: null,
        party: [],
        inventory: [],
        gold: 9999,
        karma: 0,
        settings: {},
        achievements: [],
        statistics: {},
        tutorialFlags: {},
        saveVersion: 1
      };
    }
    
    // Restore meta
    Object.assign(freshState, meta);
    
    // Save and reload
    if (typeof G !== 'undefined') {
      G.state = freshState;
    }
    
    if (typeof SaveSystem !== 'undefined' && SaveSystem.save) {
      SaveSystem.save();
    }
    
    // Hard navigation to ashram
    if (typeof gScene !== 'undefined' && gScene.go) {
      gScene.go('ashram');
    }
    
    return { success: true };
  }

  function resetAttempts() {
    attemptCounts.clear();
  }

  // Public API
  return {
    handleSceneError,
    forceReset,
    resetAttempts,
    isMissingAssetError,
    isCorruptSaveError,
    isNetworkError,
    // Expose for testing
    get attemptCounts() { return attemptCounts; }
  };
})();

// Export for Node testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Recovery: globalThis.Recovery };
}