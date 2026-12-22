import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.saidakbar007.newlife',
  appName: 'NewLife',
  webDir: 'dist',
  backgroundColor: '#090C11',
  plugins: { LocalNotifications: { smallIcon: 'ic_notification', iconColor: '#C8F31D' } },
};
export default config;
