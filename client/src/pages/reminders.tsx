import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BackButton } from "@/components/back-button";
import { SihatButton } from "@/components/sihat-button";
import { Plus, Clock, Trash2, Bell, BellOff, Heart, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { calculatePrayerTimes, getNextPrayer, getIslamicTimeGuidance, getIslamicMotivation, PRAYER_NAMES } from "@/lib/islamic-utils";

interface Reminder {
  id: string;
  title: string;
  time: string;
  regimen_reference?: string;
  is_active: boolean;
}

export default function Reminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [newReminder, setNewReminder] = useState({ title: "", time: "" });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [showIslamicGuidance, setShowIslamicGuidance] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();
  
  const prayerTimes = calculatePrayerTimes(currentTime);
  const nextPrayer = getNextPrayer(prayerTimes, currentTime);
  const timeGuidance = getIslamicTimeGuidance(currentTime);

  // Load reminders from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("medication-reminders");
    if (saved) {
      setReminders(JSON.parse(saved));
    }

    // Check notification permission
    if ("Notification" in window) {
      setNotificationsEnabled(Notification.permission === "granted");
    }
  }, []);

  // Save reminders to localStorage
  const saveReminders = (newReminders: Reminder[]) => {
    setReminders(newReminders);
    localStorage.setItem("medication-reminders", JSON.stringify(newReminders));
  };

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      setNotificationsEnabled(permission === "granted");
      
      if (permission === "granted") {
        toast({
          title: "Notifikasi diaktifkan",
          description: "Anda akan menerima pengingat minum obat",
        });
      } else {
        toast({
          title: "Notifikasi ditolak",
          description: "Silakan aktifkan notifikasi di pengaturan browser",
          variant: "destructive",
        });
      }
    }
  };

  const addReminder = () => {
    if (!newReminder.title || !newReminder.time) {
      toast({
        title: "Data tidak lengkap",
        description: "Harap isi nama obat dan waktu pengingat",
        variant: "destructive",
      });
      return;
    }

    const reminder: Reminder = {
      id: Date.now().toString(),
      title: newReminder.title,
      time: newReminder.time,
      regimen_reference: "Manual",
      is_active: true,
    };

    const updatedReminders = [...reminders, reminder];
    saveReminders(updatedReminders);
    
    setNewReminder({ title: "", time: "" });
    setIsDialogOpen(false);
    
    toast({
      title: "Pengingat ditambahkan",
      description: `Pengingat untuk ${reminder.title} berhasil dibuat`,
    });

    // Schedule notification
    if (notificationsEnabled) {
      scheduleNotification(reminder);
    }
  };

  const toggleReminder = (id: string) => {
    const updatedReminders = reminders.map(reminder =>
      reminder.id === id 
        ? { ...reminder, is_active: !reminder.is_active }
        : reminder
    );
    saveReminders(updatedReminders);
  };

  const deleteReminder = (id: string) => {
    const updatedReminders = reminders.filter(reminder => reminder.id !== id);
    saveReminders(updatedReminders);
    
    toast({
      title: "Pengingat dihapus",
      description: "Pengingat berhasil dihapus",
    });
  };

  const scheduleNotification = (reminder: Reminder) => {
    if (!notificationsEnabled) return;

    const now = new Date();
    const [hours, minutes] = reminder.time.split(':');
    const reminderTime = new Date();
    reminderTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    // If time has passed today, schedule for tomorrow
    if (reminderTime <= now) {
      reminderTime.setDate(reminderTime.getDate() + 1);
    }

    const timeUntilReminder = reminderTime.getTime() - now.getTime();

    setTimeout(() => {
      if (reminder.is_active && "serviceWorker" in navigator) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification("Waktunya Minum Obat! 💊", {
            body: `Saatnya minum ${reminder.title}`,
            icon: "/icon-192x192.png",
            badge: "/icon-192x192.png",
            tag: `medication-${reminder.id}`,
            actions: [
              { action: 'taken', title: 'Sudah Minum' },
              { action: 'snooze', title: 'Ingatkan 5 Menit Lagi' }
            ]
          });
        });
      }
    }, timeUntilReminder);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${period}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sihat-blue to-sihat-teal p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <BackButton fallbackPath="/patient" />
            <div>
              <h1 className="text-2xl font-bold text-white">Pengingat Obat</h1>
              <p className="text-white/80">Atur jadwal minum obat Anda</p>
            </div>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-reminder" className="bg-white text-sihat-blue hover:bg-gray-50">
                <Plus className="h-4 w-4 mr-2" />
                Tambah
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Pengingat Baru</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Nama Obat</Label>
                  <Input
                    id="title"
                    data-testid="input-reminder-title"
                    placeholder="Contoh: Rifampin + Isoniazid"
                    value={newReminder.title}
                    onChange={(e) => setNewReminder(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="time">Waktu</Label>
                  <Input
                    id="time"
                    type="time"
                    data-testid="input-reminder-time"
                    value={newReminder.time}
                    onChange={(e) => setNewReminder(prev => ({ ...prev, time: e.target.value }))}
                  />
                </div>
                <Button data-testid="button-save-reminder" onClick={addReminder} className="w-full">
                  Simpan Pengingat
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Notification Permission */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {notificationsEnabled ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
              Notifikasi Push
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!notificationsEnabled ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  Aktifkan notifikasi untuk mendapatkan pengingat otomatis saat waktunya minum obat.
                </p>
                <Button 
                  data-testid="button-enable-notifications"
                  onClick={requestNotificationPermission}
                  variant="outline"
                >
                  Aktifkan Notifikasi
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-green-600">Notifikasi sudah aktif</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reminders List */}
        <div className="space-y-4">
          {reminders.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Belum ada pengingat</h3>
                <p className="text-gray-600 mb-4">
                  Tambahkan pengingat untuk membantu Anda mengingat waktu minum obat
                </p>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Pengingat Pertama
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </CardContent>
            </Card>
          ) : (
            reminders.map((reminder) => (
              <Card key={reminder.id} data-testid={`card-reminder-${reminder.id}`}>
                <CardContent className="flex items-center justify-between p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                      <h3 className="font-semibold">{reminder.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="h-3 w-3" />
                        {formatTime(reminder.time)}
                        {reminder.regimen_reference && (
                          <Badge variant="secondary" className="text-xs">
                            {reminder.regimen_reference}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Switch
                      data-testid={`switch-reminder-${reminder.id}`}
                      checked={reminder.is_active}
                      onCheckedChange={() => toggleReminder(reminder.id)}
                    />
                    <Button
                      data-testid={`button-delete-${reminder.id}`}
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteReminder(reminder.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Tips */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-800">💡 Tips Pengingat</CardTitle>
          </CardHeader>
          <CardContent className="text-blue-700 space-y-2">
            <p>• Minum obat pada waktu yang sama setiap hari</p>
            <p>• Jangan melewati dosis walaupun merasa lebih baik</p>
            <p>• Konsultasi dengan dokter jika mengalami efek samping</p>
            <p>• Tetap minum obat sampai habis sesuai anjuran dokter</p>
          </CardContent>
        </Card>
        
        {/* Floating Sihat Button */}
        <SihatButton />
      </div>
    </div>
  );
}