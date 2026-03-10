import React, { useState } from 'react';
import { 
  Settings, 
  Bell, 
  Shield, 
  Globe, 
  CreditCard, 
  Mail, 
  Smartphone, 
  Database,
  Key,
  Upload,
  Download,
  RefreshCw,
  Save,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';

const SystemSettings = ({ userData }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    // General Settings
    platformName: 'Umrah Chalo',
    platformDescription: 'Comprehensive Hajj & Umrah Service Platform',
    supportEmail: 'support@umrahchalo.com',
    supportPhone: '+91-9876543210',
    
    // Notification Settings
    emailNotifications: true,
    smsNotifications: true,
    appNotifications: true,
    leadNotifications: true,
    subscriptionAlerts: true,
    
    // Security Settings
    passwordRequirements: {
      minLength: 8,
      requireNumbers: true,
      requireSpecialChars: true,
      requireUppercase: true
    },
    sessionTimeout: 30,
    twoFactorAuth: false,
    
    // Payment Settings
    razorpayEnabled: true,
    razorpayKey: 'rzp_test_*********',
    stripeEnabled: false,
    stripeKey: '',
    
    // Business Settings
    commission: 5,
    subscriptionPlans: {
      basic: { price: 999, duration: 30 },
      premium: { price: 2999, duration: 30 }
    },
    
    // System Settings
    maintenanceMode: false,
    backupFrequency: 'daily',
    cacheEnabled: true,
    
    // Media Settings
    maxImageSize: 5,
    allowedImageTypes: ['jpg', 'jpeg', 'png', 'webp'],
    maxFileSize: 10
  });

  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleDirectChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'system', label: 'System', icon: Database },
    { id: 'media', label: 'Media', icon: Upload }
  ];

  const SettingCard = ({ children, title, description }) => (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 mb-6 text-black">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
      </div>
      {children}
    </div>
  );

  const ToggleSwitch = ({ enabled, onChange, label, description }) => (
    <div className="flex items-center justify-between py-3 text-black">
      <div>
        <p className="font-medium text-gray-900">{label}</p>
        {description && <p className="text-sm text-gray-600">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-green-600' : 'bg-gray-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  const renderGeneralSettings = () => (
    <div className="space-y-6 text-black">
      <SettingCard title="Platform Information" description="Basic platform configuration">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
            <input
              type="text"
              value={settings.platformName}
              onChange={(e) => handleDirectChange('platformName', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Support Email</label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => handleDirectChange('supportEmail', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Support Phone</label>
            <input
              type="tel"
              value={settings.supportPhone}
              onChange={(e) => handleDirectChange('supportPhone', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Platform Description</label>
          <textarea
            value={settings.platformDescription}
            onChange={(e) => handleDirectChange('platformDescription', e.target.value)}
            rows="3"
            className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </SettingCard>

      <SettingCard title="Business Settings" description="Configure business rules and commission">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Commission (%)</label>
            <input
              type="number"
              value={settings.commission}
              onChange={(e) => handleDirectChange('commission', parseFloat(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Basic Plan Price (₹)</label>
            <input
              type="number"
              value={settings.subscriptionPlans.basic.price}
              onChange={(e) => handleInputChange('subscriptionPlans', 'basic', {
                ...settings.subscriptionPlans.basic,
                price: parseFloat(e.target.value)
              })}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Premium Plan Price (₹)</label>
            <input
              type="number"
              value={settings.subscriptionPlans.premium.price}
              onChange={(e) => handleInputChange('subscriptionPlans', 'premium', {
                ...settings.subscriptionPlans.premium,
                price: parseFloat(e.target.value)
              })}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>
      </SettingCard>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <SettingCard title="Notification Channels" description="Configure how notifications are sent">
        <div className="space-y-4 text-black">
          <ToggleSwitch
            enabled={settings.emailNotifications}
            onChange={(value) => handleDirectChange('emailNotifications', value)}
            label="Email Notifications"
            description="Send notifications via email"
          />
          <ToggleSwitch
            enabled={settings.smsNotifications}
            onChange={(value) => handleDirectChange('smsNotifications', value)}
            label="SMS Notifications"
            description="Send notifications via SMS"
          />
          <ToggleSwitch
            enabled={settings.appNotifications}
            onChange={(value) => handleDirectChange('appNotifications', value)}
            label="App Notifications"
            description="Send push notifications"
          />
        </div>
      </SettingCard>

      <SettingCard title="Notification Types" description="Configure what notifications to send">
        <div className="space-y-4 text-black">
          <ToggleSwitch
            enabled={settings.leadNotifications}
            onChange={(value) => handleDirectChange('leadNotifications', value)}
            label="Lead Notifications"
            description="Notify providers about new leads"
          />
          <ToggleSwitch
            enabled={settings.subscriptionAlerts}
            onChange={(value) => handleDirectChange('subscriptionAlerts', value)}
            label="Subscription Alerts"
            description="Send subscription expiry alerts"
          />
        </div>
      </SettingCard>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6 text-black">
      <SettingCard title="Password Requirements" description="Set password security requirements">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Length</label>
            <input
              type="number"
              value={settings.passwordRequirements.minLength}
              onChange={(e) => handleInputChange('passwordRequirements', 'minLength', parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (minutes)</label>
            <input
              type="number"
              value={settings.sessionTimeout}
              onChange={(e) => handleDirectChange('sessionTimeout', parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="mt-4 space-y-3 text-black">
          <ToggleSwitch
            enabled={settings.passwordRequirements.requireNumbers}
            onChange={(value) => handleInputChange('passwordRequirements', 'requireNumbers', value)}
            label="Require Numbers"
            description="Password must contain at least one number"
          />
          <ToggleSwitch
            enabled={settings.passwordRequirements.requireSpecialChars}
            onChange={(value) => handleInputChange('passwordRequirements', 'requireSpecialChars', value)}
            label="Require Special Characters"
            description="Password must contain special characters"
          />
          <ToggleSwitch
            enabled={settings.passwordRequirements.requireUppercase}
            onChange={(value) => handleInputChange('passwordRequirements', 'requireUppercase', value)}
            label="Require Uppercase"
            description="Password must contain uppercase letters"
          />
        </div>
      </SettingCard>

      <SettingCard title="Authentication" description="Configure authentication settings">
        <ToggleSwitch
          enabled={settings.twoFactorAuth}
          onChange={(value) => handleDirectChange('twoFactorAuth', value)}
          label="Two-Factor Authentication"
          description="Enable 2FA for admin accounts"
        />
      </SettingCard>
    </div>
  );

  const renderPaymentSettings = () => (
    <div className="space-y-6 text-black">
      <SettingCard title="Razorpay Configuration" description="Configure Razorpay payment gateway">
        <div className="space-y-4">
          <ToggleSwitch
            enabled={settings.razorpayEnabled}
            onChange={(value) => handleDirectChange('razorpayEnabled', value)}
            label="Enable Razorpay"
            description="Accept payments via Razorpay"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Razorpay Key</label>
            <input
              type="text"
              value={settings.razorpayKey}
              onChange={(e) => handleDirectChange('razorpayKey', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter Razorpay API Key"
            />
          </div>
        </div>
      </SettingCard>

      <SettingCard title="Stripe Configuration" description="Configure Stripe payment gateway">
        <div className="space-y-4" text-black>
          <ToggleSwitch
            enabled={settings.stripeEnabled}
            onChange={(value) => handleDirectChange('stripeEnabled', value)}
            label="Enable Stripe"
            description="Accept payments via Stripe"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Stripe Key</label>
            <input
              type="text"
              value={settings.stripeKey}
              onChange={(e) => handleDirectChange('stripeKey', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter Stripe API Key"
            />
          </div>
        </div>
      </SettingCard>
    </div>
  );

  const renderSystemSettings = () => (
    <div className="space-y-6 text-black">
      <SettingCard title="System Status" description="Manage system-wide settings">
        <div className="space-y-4">
          <ToggleSwitch
            enabled={settings.maintenanceMode}
            onChange={(value) => handleDirectChange('maintenanceMode', value)}
            label="Maintenance Mode"
            description="Put the platform in maintenance mode"
          />
          <ToggleSwitch
            enabled={settings.cacheEnabled}
            onChange={(value) => handleDirectChange('cacheEnabled', value)}
            label="Enable Caching"
            description="Enable system caching for better performance"
          />
        </div>
      </SettingCard>

      <SettingCard title="Backup Settings" description="Configure automatic backups">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Backup Frequency</label>
          <select
            value={settings.backupFrequency}
            onChange={(e) => handleDirectChange('backupFrequency', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 text-black  rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        <div className="mt-4 flex space-x-4">
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4 mr-2" />
            Download Backup
          </button>
          <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            <RefreshCw className="w-4 h-4 mr-2" />
            Create Backup
          </button>
        </div>
      </SettingCard>
    </div>
  );

  const renderMediaSettings = () => (
    <div className="space-y-6">
      <SettingCard title="File Upload Settings" description="Configure file upload restrictions">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Max Image Size (MB)</label>
            <input
              type="number"
              value={settings.maxImageSize}
              onChange={(e) => handleDirectChange('maxImageSize', parseFloat(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Max File Size (MB)</label>
            <input
              type="number"
              value={settings.maxFileSize}
              onChange={(e) => handleDirectChange('maxFileSize', parseFloat(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Allowed Image Types</label>
          <div className="flex flex-wrap gap-2">
            {['jpg', 'jpeg', 'png', 'webp', 'gif'].map(type => (
              <label key={type} className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.allowedImageTypes.includes(type)}
                  onChange={(e) => {
                    const newTypes = e.target.checked
                      ? [...settings.allowedImageTypes, type]
                      : settings.allowedImageTypes.filter(t => t !== type);
                    handleDirectChange('allowedImageTypes', newTypes);
                  }}
                  className="mr-2"
                />
                <span className="text-sm">{type.toUpperCase()}</span>
              </label>
            ))}
          </div>
        </div>
      </SettingCard>

      <SettingCard title="Image Bank Management" description="Manage platform image library">
        <div className="flex space-x-4">
          <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            <Upload className="w-4 h-4 mr-2" />
            Upload Images
          </button>
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Database className="w-4 h-4 mr-2" />
            Manage Image Bank
          </button>
        </div>
      </SettingCard>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return renderGeneralSettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'security':
        return renderSecuritySettings();
      case 'payments':
        return renderPaymentSettings();
      case 'system':
        return renderSystemSettings();
      case 'media':
        return renderMediaSettings();
      default:
        return renderGeneralSettings();
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">System Settings</h1>
          <p className="text-gray-600">Configure your Umrah Chalo platform settings</p>
        </div>

        {/* Save Status */}
        {saveStatus && (
          <div className={`mb-6 p-4 rounded-lg flex items-center ${
            saveStatus === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {saveStatus === 'success' ? (
              <CheckCircle className="w-5 h-5 mr-2" />
            ) : (
              <AlertTriangle className="w-5 h-5 mr-2" />
            )}
            <span>
              {saveStatus === 'success' ? 'Settings saved successfully!' : 'Error saving settings. Please try again.'}
            </span>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-md border border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">Settings</h3>
              </div>
              <nav className="p-2">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                        activeTab === tab.id
                          ? 'bg-green-50 text-green-700 border-l-4 border-green-600'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {renderTabContent()}
            
            {/* Save Button */}
            <div className="mt-8 flex justify-end">
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <Save className="w-5 h-5 mr-2" />
                )}
                {isLoading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;