import { ArrowLeft, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useNotificationSettings, useUpdateNotificationSettings } from '@/hooks/useNotificationSettings';

const NotificationSettings = () => {
  const { data: settings, isLoading } = useNotificationSettings();
  const updateSettings = useUpdateNotificationSettings();

  const handleToggle = async (key: keyof typeof settings, value: boolean) => {
    if (!settings) return;
    await updateSettings.mutateAsync({ [key]: value });
  };

  const notificationOptions = [
    {
      key: 'email_notifications' as const,
      label: 'Email Notifications',
      description: 'Receive updates about orders and promotions via email',
    },
    {
      key: 'sms_alerts' as const,
      label: 'SMS Alerts',
      description: 'Get shipping updates via text message',
    },
    {
      key: 'newsletter' as const,
      label: 'Newsletter',
      description: 'Weekly curated product recommendations',
    },
    {
      key: 'order_updates' as const,
      label: 'Order Updates',
      description: 'Get notified about order status changes',
    },
    {
      key: 'promotions' as const,
      label: 'Promotions & Deals',
      description: 'Receive special offers and discount notifications',
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-background">
      <div className="container mx-auto px-6 max-w-2xl">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/profile">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-semibold text-foreground">Notifications</h1>
        </div>

        <div className="glass-card rounded-xl p-6">
          <div className="space-y-2">
            {notificationOptions.map((option) => (
              <label
                key={option.key}
                className="flex items-center justify-between p-4 rounded-xl hover:bg-[hsl(0_0%_100%/0.04)] transition-colors cursor-pointer"
              >
                <div>
                  <p className="font-medium text-foreground">{option.label}</p>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={settings?.[option.key] ?? false}
                    onChange={(e) => handleToggle(option.key, e.target.checked)}
                    disabled={updateSettings.isPending}
                  />
                  <div className="w-11 h-6 glass rounded-full peer-checked:bg-foreground transition-colors"></div>
                  <div className="absolute left-1 top-1 w-4 h-4 bg-foreground rounded-full peer-checked:translate-x-5 peer-checked:bg-background transition-transform"></div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
