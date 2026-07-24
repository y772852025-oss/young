import { SiteSettings, SecuritySettings, NotificationSettings } from '../pages/Settings'

const defaultSiteSettings: SiteSettings = {
  siteName: 'Young GYM',
  siteTitle: 'Young GYM 管理后台',
  siteDescription: '企业级后台管理系统',
  siteLogo: '',
  copyright: '© 2026 Young GYM. All rights reserved.'
}

const defaultSecuritySettings: SecuritySettings = {
  sessionTimeout: 30,
  passwordExpireDays: 90,
  maxLoginAttempts: 5,
  enableCaptcha: false,
  enableTwoFactor: false
}

const defaultNotificationSettings: NotificationSettings = {
  enableEmailNotify: false,
  enableSmsNotify: false,
  notifyOnLogin: false,
  notifyOnOperation: false
}

export function getSiteSettings(): SiteSettings {
  try {
    const saved = localStorage.getItem('siteSettings')
    if (saved) {
      return { ...defaultSiteSettings, ...JSON.parse(saved) }
    }
  } catch {
    console.warn('Failed to parse siteSettings')
  }
  return defaultSiteSettings
}

export function getSecuritySettings(): SecuritySettings {
  try {
    const saved = localStorage.getItem('securitySettings')
    if (saved) {
      return { ...defaultSecuritySettings, ...JSON.parse(saved) }
    }
  } catch {
    console.warn('Failed to parse securitySettings')
  }
  return defaultSecuritySettings
}

export function getNotificationSettings(): NotificationSettings {
  try {
    const saved = localStorage.getItem('notificationSettings')
    if (saved) {
      return { ...defaultNotificationSettings, ...JSON.parse(saved) }
    }
  } catch {
    console.warn('Failed to parse notificationSettings')
  }
  return defaultNotificationSettings
}
