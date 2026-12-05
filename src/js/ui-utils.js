const subtabScrollPositions = {};
const tabActivationHandlers = {};
const subtabActivationHandlers = {};

function registerTabActivationHandler(tabId, handler) {
  if (!tabId || typeof handler !== 'function') return;
  tabActivationHandlers[tabId] = handler;
}

function notifyTabActivated(tabId) {
  if (!tabId) return;
  const handler = tabActivationHandlers[tabId];
  if (typeof handler === 'function') {
    handler(tabId);
  }
}

function registerSubtabActivationHandler(subtabClass, handler) {
  if (!subtabClass || typeof handler !== 'function') return;
  subtabActivationHandlers[subtabClass] = handler;
}

function notifySubtabActivated(subtabClass, subtabId) {
  if (!subtabClass || !subtabId) return;
  const handler = subtabActivationHandlers[subtabClass];
  if (typeof handler === 'function') {
    handler(subtabId, subtabClass);
  }
}

function activateSubtab(subtabClass, contentClass, subtabId, unhide = false) {
  const activeContent = document.querySelector(`.${contentClass}.active`);
  if (activeContent) {
    const id = activeContent.getAttribute && activeContent.getAttribute('id');
    const container = activeContent.closest('.tab-content');
    if (typeof id === 'string' && container) {
      subtabScrollPositions[id] = container.scrollTop;
    }
  }

  document.querySelectorAll(`.${subtabClass}`).forEach(t => t.classList.remove('active'));
  document.querySelectorAll(`.${contentClass}`).forEach(c => c.classList.remove('active'));

  const subtab = document.querySelector(`.${subtabClass}[data-subtab="${subtabId}"]`);
  const content = document.getElementById(subtabId);

  if (subtab && content) {
    if (unhide) {
      subtab.classList.remove('hidden');
      content.classList.remove('hidden');
    }
    subtab.classList.add('active');
    content.classList.add('active');
    const container = content.closest('.tab-content');
    if (container) container.scrollTop = subtabScrollPositions[subtabId] || 0;
    notifySubtabActivated(subtabClass, subtabId);
  }
}

const dynamicTooltipAnchors = new Set();

function addTooltipHover(anchor, tooltip, options = {}) {
  if (!anchor) return;
  if (anchor._cleanupTooltipHover) {
    anchor._cleanupTooltipHover();
  }
  const tooltipEl = tooltip || anchor.querySelector && anchor.querySelector('.resource-tooltip');
  if (!tooltipEl) return;
  const dynamicPlacement = options.dynamicPlacement || tooltipEl.classList.contains('dynamic-tooltip');
  const clickToPin = options.clickToPin === undefined ? false : !!options.clickToPin;

  let pointerActive = false;
  let clickPinned = false;
  let documentListenerActive = false;

  const handleDocumentPointerDown = (event) => {
    if (!anchor.isConnected || !tooltipEl.isConnected) {
      cleanup();
      return;
    }
    if (!pointerActive && !clickPinned) return;
    if (anchor.contains(event.target) || tooltipEl.contains(event.target)) return;
    if (pointerActive) setPointerActive(false);
    if (clickPinned) setClickPinned(false);
    hideTooltip();
  };

  const syncTooltipActiveState = () => {
    const active = pointerActive || clickPinned;
    if (active) {
      anchor.classList.add('tooltip-active');
      if (!documentListenerActive) {
        documentListenerActive = true;
        document.addEventListener('pointerdown', handleDocumentPointerDown, true);
      }
    } else {
      anchor.classList.remove('tooltip-active');
      if (documentListenerActive) {
        documentListenerActive = false;
        document.removeEventListener('pointerdown', handleDocumentPointerDown, true);
      }
    }
  };

  const setPointerActive = (active) => {
    pointerActive = active;
    syncTooltipActiveState();
  };

  const setClickPinned = (active) => {
    clickPinned = active;
    syncTooltipActiveState();
  };

  const showTooltip = () => {
    if (tooltipEl._dynamicTooltipEnabled === false) {
      tooltipEl.style.display = 'none';
      return;
    }
    tooltipEl._isActive = true;
    const isResourceTooltip = !!tooltipEl.closest('.resource-item');
    const isResource = dynamicPlacement || !!tooltipEl._columnsInfo || isResourceTooltip;
    const hasColumns = typeof setResourceTooltipColumns === 'function' && (!!tooltipEl._columnsInfo || isResourceTooltip);
    tooltipEl.classList.remove('above', 'right', 'two-column', 'three-column');
    if (dynamicPlacement) tooltipEl.style.zIndex = '4000';
    if (tooltipEl._prepareTooltipContent) tooltipEl._prepareTooltipContent();

    if (isResource) {
      if (hasColumns) setResourceTooltipColumns(tooltipEl, 1);

      // Show invisibly to measure
      const prevDisplay = tooltipEl.style.display;
      if (dynamicPlacement) {
        tooltipEl.style.display = 'block';
      } else {
        tooltipEl.style.display = 'block';
      }
      tooltipEl.style.visibility = 'hidden';
      if (dynamicPlacement) tooltipEl.style.position = 'fixed';

      const aRect = anchor.getBoundingClientRect();
      const centerHorizontally = () => {
        tooltipEl.style.left = `${aRect.left + aRect.width / 2}px`;
        tooltipEl.style.transform = 'translateX(-50%)';
      };
      const clampHorizontally = () => {
        const rect = tooltipEl.getBoundingClientRect();
        const margin = 4;
        if (rect.left < margin) {
          tooltipEl.style.left = `${margin}px`;
          tooltipEl.style.transform = 'none';
        } else if (rect.right > window.innerWidth - margin) {
          tooltipEl.style.left = `${Math.max(window.innerWidth - margin - rect.width, margin)}px`;
          tooltipEl.style.transform = 'none';
        }
      };
      const clampVertically = () => {
        if (!dynamicPlacement) return;
        const margin = 4;
        const rect = tooltipEl.getBoundingClientRect();
        const available = Math.max(window.innerHeight - margin * 2, 0);
        if (rect.height > available) {
          tooltipEl.style.maxHeight = `${available}px`;
          tooltipEl.style.overflowY = 'auto';
        }
        const clampedTop = Math.max(margin, Math.min(rect.top, window.innerHeight - margin - rect.height));
        tooltipEl.style.top = `${clampedTop}px`;
      };
      const place = (mode) => {
        centerHorizontally();
        if (mode === 'below') {
          tooltipEl.classList.remove('above');
          tooltipEl.style.top = `${aRect.bottom + 4}px`;
        } else {
          const tRect = tooltipEl.getBoundingClientRect();
          tooltipEl.classList.add('above');
          tooltipEl.style.top = `${aRect.top - tRect.height - 4}px`;
        }
        clampHorizontally();
        clampVertically();
      };
      const fitsViewport = () => {
        const margin = 4;
        const rect = tooltipEl.getBoundingClientRect();
        return rect.left >= margin
          && rect.right <= window.innerWidth - margin
          && rect.top >= margin
          && rect.bottom <= window.innerHeight - margin;
      };
      const placeRight = () => {
        const margin = 4;
        tooltipEl.style.transform = 'none';
        tooltipEl.style.left = `${aRect.right + margin}px`;
        tooltipEl.style.top = `${aRect.top}px`;
        const rect = tooltipEl.getBoundingClientRect();
        const maxTop = window.innerHeight - margin - rect.height;
        if (maxTop < margin) return false;
        tooltipEl.style.top = `${Math.max(margin, Math.min(aRect.top, maxTop))}px`;
        return fitsViewport();
      };
      // below -> above
      place('below');
      let rect = tooltipEl.getBoundingClientRect();
      let placed = rect.bottom <= window.innerHeight;
      if (!placed) {
        place('above');
        rect = tooltipEl.getBoundingClientRect();
        placed = rect.top >= 0;
      }
      // three-column fallback
      if (!placed) {
        if (hasColumns && typeof setResourceTooltipColumns === 'function') setResourceTooltipColumns(tooltipEl, 3);
        tooltipEl.classList.add('three-column');
        tooltipEl.style.display = 'flex';
        place('below');
        rect = tooltipEl.getBoundingClientRect();
        placed = rect.bottom <= window.innerHeight;
        if (!placed) {
          place('above');
          rect = tooltipEl.getBoundingClientRect();
          placed = rect.top >= 0;
        }
      }
      // If neither vertical layout fits, a scrolled resource near the top of the
      // resource bar can still fit beside its row. Only use this as a last resort.
      if (!placed && isResourceTooltip) {
        if (hasColumns) setResourceTooltipColumns(tooltipEl, 2);
        tooltipEl.classList.remove('above', 'three-column');
        tooltipEl.style.display = hasColumns ? 'flex' : 'block';
        tooltipEl.style.maxHeight = `${window.innerHeight - 8}px`;
        tooltipEl.style.overflowY = 'auto';
        tooltipEl.classList.add('right', 'two-column');
        placed = placeRight();

        if (!placed) {
          tooltipEl.classList.remove('right', 'two-column');
          tooltipEl.style.maxHeight = '';
          tooltipEl.style.overflowY = '';
          if (hasColumns) setResourceTooltipColumns(tooltipEl, 3);
          tooltipEl.classList.add('three-column');
          tooltipEl.style.display = 'flex';
          place('above');
        }
      }
      tooltipEl.style.visibility = 'visible';
      tooltipEl.style.display = dynamicPlacement ? 'block' : (prevDisplay || '');
    } else {
      // Use CSS positioning; just choose above if no space below
      const prevDisplay = tooltipEl.style.display;
      tooltipEl.style.display = 'block';
      tooltipEl.style.visibility = 'hidden';
      const rect = tooltipEl.getBoundingClientRect();
      if (rect.bottom > window.innerHeight) tooltipEl.classList.add('above');
      else tooltipEl.classList.remove('above');
      tooltipEl.style.visibility = 'visible';
      tooltipEl.style.display = prevDisplay || '';
    }
  };

  const hideTooltip = () => {
    tooltipEl._isActive = false;
    tooltipEl.classList.remove('above', 'right', 'two-column', 'three-column');
    if (typeof setResourceTooltipColumns === 'function') setResourceTooltipColumns(tooltipEl, 1);
    tooltipEl.style.top = '';
    tooltipEl.style.left = '';
    tooltipEl.style.transform = '';
    tooltipEl.style.position = '';
    tooltipEl.style.maxHeight = '';
    tooltipEl.style.overflowY = '';
    tooltipEl.style.display = dynamicPlacement ? 'none' : '';
    tooltipEl.style.visibility = '';
  };

  const handleMouseEnter = () => {
    showTooltip();
  };
  const handleMouseLeave = () => {
    if (pointerActive || clickPinned) return;
    hideTooltip();
  };
  const handleFocusIn = () => {
    showTooltip();
  };
  const handleFocusOut = () => {
    if (pointerActive || clickPinned) return;
    hideTooltip();
  };
  const handlePointerDown = (event) => {
    const type = event.pointerType;
    if (type && type === 'mouse') {
      if (!clickToPin) return;
      if (!clickPinned) {
        setClickPinned(true);
        showTooltip();
      } else {
        setClickPinned(false);
        hideTooltip();
      }
      return;
    }
    if (!pointerActive) {
      setPointerActive(true);
      showTooltip();
    } else {
      setPointerActive(false);
      hideTooltip();
    }
  };

  const cleanup = () => {
    setPointerActive(false);
    setClickPinned(false);
    hideTooltip();
    anchor.removeEventListener('mouseenter', handleMouseEnter);
    anchor.removeEventListener('mouseleave', handleMouseLeave);
    anchor.removeEventListener('focusin', handleFocusIn);
    anchor.removeEventListener('focusout', handleFocusOut);
    anchor.removeEventListener('pointerdown', handlePointerDown);
    dynamicTooltipAnchors.delete(anchor);
    if (anchor._cleanupTooltipHover === cleanup) {
      anchor._cleanupTooltipHover = null;
    }
  };

  anchor.addEventListener('mouseenter', handleMouseEnter);
  anchor.addEventListener('mouseleave', handleMouseLeave);
  anchor.addEventListener('focusin', handleFocusIn);
  anchor.addEventListener('focusout', handleFocusOut);
  anchor.addEventListener('pointerdown', handlePointerDown);
  anchor._cleanupTooltipHover = cleanup;
  dynamicTooltipAnchors.add(anchor);
}

function setTooltipText(node, text, cache, key) {
  if (!node) return;
  const currentCache = cache || null;
  if (currentCache && currentCache[key] === text) return;
  node.textContent = text;
  if (node.style && node.style.whiteSpace !== 'pre-line') node.style.whiteSpace = 'pre-line';
  if (currentCache) currentCache[key] = text;
}

function attachDynamicInfoTooltip(iconElement, text, clickToPin = true) {
  if (!iconElement) return null;
  if (!iconElement.innerHTML) iconElement.innerHTML = '&#9432;';
  let tooltip = iconElement.querySelector('.resource-tooltip.dynamic-tooltip');
  if (!tooltip) {
    tooltip = document.createElement('span');
    tooltip.classList.add('resource-tooltip', 'dynamic-tooltip');
    iconElement.appendChild(tooltip);
  }
  setTooltipText(tooltip, text);
  iconElement.removeAttribute('title');
  if (!tooltip._dynamicHoverAttached) {
    addTooltipHover(iconElement, tooltip, { dynamicPlacement: true, clickToPin });
    tooltip._dynamicHoverAttached = true;
  }
  return tooltip;
}

function syncCostExplanationTooltip(anchor, text, enabled) {
  if (!anchor._costExplanationTooltip) {
    anchor._costExplanationTooltip = attachDynamicInfoTooltip(anchor, text, false);
    anchor._costExplanationTooltipCache = {};
  }
  anchor._costExplanationTooltip._dynamicTooltipEnabled = enabled;
  if (!enabled) {
    anchor._costExplanationTooltip.style.display = 'none';
    anchor.classList.remove('tooltip-active');
  }
  setTooltipText(
    anchor._costExplanationTooltip,
    text,
    anchor._costExplanationTooltipCache,
    'text'
  );
  return anchor._costExplanationTooltip;
}

function cleanupDynamicTooltipsIn(root) {
  if (!root || !root.querySelectorAll) return;
  dynamicTooltipAnchors.forEach(anchor => {
    if ((anchor === root || root.contains(anchor)) && anchor._cleanupTooltipHover) {
      anchor._cleanupTooltipHover();
    }
  });
  const anchors = [];
  if (root.matches && root.matches('.info-tooltip-icon, .inline-tooltip-anchor, .resource-item')) {
    anchors.push(root);
  }
  root.querySelectorAll('.info-tooltip-icon, .inline-tooltip-anchor, .resource-item').forEach(anchor => anchors.push(anchor));
  const dynamicTooltipListeners = [
    '_updateCostTooltip',
    '_updateWorkerTooltip',
    '_updateProductivityTooltip',
    '_updateMaintenanceTooltip',
    '_updateProductionTooltip',
    '_updateConsumptionTooltip'
  ];
  for (let i = 0; i < anchors.length; i += 1) {
    const anchor = anchors[i];
    if (anchor._cleanupTooltipHover) {
      anchor._cleanupTooltipHover();
    }
    for (let listenerIndex = 0; listenerIndex < dynamicTooltipListeners.length; listenerIndex += 1) {
      const key = dynamicTooltipListeners[listenerIndex];
      const listener = anchor[key];
      if (listener) {
        anchor.removeEventListener('mouseenter', listener);
        anchor.removeEventListener('focusin', listener);
        anchor.removeEventListener('pointerdown', listener);
        anchor[key] = null;
      }
    }
  }
}

function cleanupTrackedUIListeners(root) {
  if (!root) return;
  const cleanupNode = (node) => {
    if (!node._uiListenerCleanups) return;
    const cleanups = node._uiListenerCleanups;
    for (let i = 0; i < cleanups.length; i += 1) {
      cleanups[i]();
    }
    node._uiListenerCleanups = [];
  };
  cleanupNode(root);
  if (!root.querySelectorAll) return;
  const descendants = root.querySelectorAll('*');
  for (let i = 0; i < descendants.length; i += 1) {
    cleanupNode(descendants[i]);
  }
}

function addTrackedUIListener(root, target, type, listener, options) {
  target.addEventListener(type, listener, options);
  if (!root) return;
  const cleanups = root._uiListenerCleanups || [];
  cleanups.push(() => {
    target.removeEventListener(type, listener, options);
  });
  root._uiListenerCleanups = cleanups;
}

function runWithTrackedUIListeners(root, callback) {
  const originalAddEventListener = EventTarget.prototype.addEventListener;
  const cleanups = [];
  EventTarget.prototype.addEventListener = function addTrackedEventListener(type, listener, options) {
    cleanups.push(() => {
      this.removeEventListener(type, listener, options);
    });
    return originalAddEventListener.call(this, type, listener, options);
  };
  try {
    return callback();
  } finally {
    EventTarget.prototype.addEventListener = originalAddEventListener;
    const existingCleanups = root._uiListenerCleanups || [];
    root._uiListenerCleanups = existingCleanups.concat(cleanups);
  }
}

function wireStringNumberInput(input, options = {}) {
  if (!input) return null;
  const parseValue = options.parseValue || ((value) => Number(value));
  const formatValue = options.formatValue || ((value) => String(value));
  const onValue = options.onValue || (() => {});
  const datasetKey = options.datasetKey || 'numericValue';

  const syncParsedValue = () => {
    const parsed = parseValue(input.value);
    input.dataset[datasetKey] = String(parsed);
    onValue(parsed, input.value);
    return parsed;
  };

  input.addEventListener('input', () => {
    syncParsedValue();
  });

  input.addEventListener('blur', () => {
    const parsed = syncParsedValue();
    input.value = formatValue(parsed);
  });

  return { syncParsedValue };
}

function createToggleButton(options = {}) {
  const onLabel = options.onLabel || 'On';
  const offLabel = options.offLabel || 'Off';
  const isOn = options.isOn || false;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.classList.add('ui-toggle');
  toggle.dataset.onLabel = onLabel;
  toggle.dataset.offLabel = offLabel;
  const track = document.createElement('span');
  track.classList.add('ui-toggle__track');
  track.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('span');
  thumb.classList.add('ui-toggle__thumb');
  track.appendChild(thumb);
  const label = document.createElement('span');
  label.classList.add('ui-toggle__label');
  toggle.append(track, label);
  toggle._toggleLabel = label;
  setToggleButtonState(toggle, isOn);
  return toggle;
}

function setToggleButtonState(toggle, enabled) {
  const isEnabled = !!enabled;
  if (toggle.classList.contains('is-on') !== isEnabled) {
    toggle.classList.toggle('is-on', isEnabled);
  }
  const pressed = isEnabled ? 'true' : 'false';
  if (toggle.getAttribute('aria-pressed') !== pressed) {
    toggle.setAttribute('aria-pressed', pressed);
  }
  const label = isEnabled ? toggle.dataset.onLabel : toggle.dataset.offLabel;
  if (toggle._toggleLabel.textContent !== label) {
    toggle._toggleLabel.textContent = label;
  }
}

function makeCollapsibleCard(card, onExpand) {
  if (!card) return;
  const header = card.querySelector('.card-header');
  if (!header) return;
  const arrow = document.createElement('span');
  arrow.classList.add('collapse-arrow');
  arrow.innerHTML = '&#9660;';
  header.insertBefore(arrow, header.firstChild);

  const title = header.querySelector('.card-title');
  const toggleTarget = title || header;
  const toggle = () => {
    const collapsed = card.classList.toggle('collapsed');
    arrow.innerHTML = collapsed ? '&#9654;' : '&#9660;';
    if (!collapsed && onExpand) onExpand();
  };
  arrow.addEventListener('click', toggle);
  if (toggleTarget !== arrow) toggleTarget.addEventListener('click', toggle);
}

function copyTextToClipboard(text, options = {}) {
  const payload = String(text);
  const onSuccess = options.onSuccess;
  const onError = options.onError;
  const manualCopyTitle = options.manualCopyTitle || t('ui.common.copyToClipboard', null, 'Copy to clipboard:');
  const allowManualCopy = options.allowManualCopy === undefined ? true : !!options.allowManualCopy;
  const tryExecCommand = () => {
    const helper = document.createElement('textarea');
    helper.value = payload;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.left = '-9999px';
    helper.style.top = '0';
    document.body.appendChild(helper);
    helper.focus();
    helper.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (e) {
      copied = false;
    }
    helper.remove();
    if (!copied && allowManualCopy) {
      createSystemCopyPopup(manualCopyTitle, payload, {
        description: t(
          'ui.common.manualCopyInstructions',
          null,
          'Automatic copying was unavailable. Copy the selected text manually.'
        ),
        closeText: t('ui.common.close', null, 'Close')
      });
    }
    return copied;
  };

  let request;
  try {
    request = navigator.clipboard.writeText(payload);
  } catch (e) {
    const ok = tryExecCommand();
    if (ok && onSuccess) onSuccess();
    if (!ok && onError) onError(e);
    return;
  }
  request.then(
    () => {
      if (onSuccess) onSuccess();
    },
    (e) => {
      const ok = tryExecCommand();
      if (ok && onSuccess) onSuccess();
      if (!ok && onError) onError(e);
    }
  );
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    activateSubtab,
    registerTabActivationHandler,
    notifyTabActivated,
    registerSubtabActivationHandler,
    notifySubtabActivated,
    addTooltipHover,
    setTooltipText,
    attachDynamicInfoTooltip,
    syncCostExplanationTooltip,
    subtabScrollPositions,
    makeCollapsibleCard,
    wireStringNumberInput,
    createToggleButton,
    setToggleButtonState,
    copyTextToClipboard
  };
}
