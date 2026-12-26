/** Clock and battery have to stay readable on our colors. The top is always blue or maroon, so they are always white. */
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

export function paintBars(night: boolean): void {
  document.documentElement.dataset.theme = night ? 'night' : 'day';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#1a2b63' : '#23408f');
  if (Capacitor.isNativePlatform()) void SystemBars.setStyle({ style: SystemBarsStyle.Dark }).catch(() => undefined);
}
