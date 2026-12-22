import { Capacitor } from '@capacitor/core';

/** true внутри Android-приложения, false на сайте. */
export const native = Capacitor.isNativePlatform();
