'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Terminal, Plus, Activity, Shield, AlertCircle, CheckCircle, QrCode, Download } from 'lucide-react';
import api from '@/lib/api/client';

interface Terminal {
  id: string;
  terminalId: string;
  name: string;
  status: 'active' | 'inactive' | 'error';
  lastSeen?: string;
  requestCount: number;
  location?: string;
  createdAt: string;
  updatedAt: string;
  secretKey: string;
}

interface TerminalStats {
  totalTerminals: number;
  activeTerminals: number;
  totalRequests: number;
  errorRate: number;
}

export default function TerminalsPage() {
  const [terminals, setTerminals] = useState<Terminal[]>([]);
  const [stats, setStats] = useState<TerminalStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddTerminal, setShowAddTerminal] = useState(false);
  const [newTerminal, setNewTerminal] = useState({
    name: '',
    location: ''
  });

  // Загружаем данные терминалов
  useEffect(() => {
    // Проверяем, что пользователь авторизован
    if (api.auth.isAuthenticated()) {
      loadTerminals();
    } else {
      setError('You need to log in to the system');
      setLoading(false);
    }
  }, []);

  // Обновляем статистику когда изменяются терминалы
  useEffect(() => {
    if (terminals.length > 0) {
      loadStats();
    }
  }, [terminals]);

  const loadTerminals = async () => {
    try {
      console.log('🔍 Loading terminals...');
      console.log('🔑 Auth token:', localStorage.getItem('auth_token') ? 'Present' : 'Missing');
      
      const data = await api.terminal.getAll();
      console.log('📊 Terminals data:', data);
      console.log('📊 Terminals array:', data.terminals);
      
      setTerminals(data.terminals || []);
    } catch (err) {
      console.error('❌ Error loading terminals:', err);
      setError('Error loading terminals');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      // Рассчитываем статистику из реальных данных терминалов
      const totalTerminals = terminals.length;
      const activeTerminals = terminals.filter(t => t.status === 'active').length;
      const totalRequests = terminals.reduce((sum, t) => sum + (t.requestCount || 0), 0);
      const errorRate = totalRequests > 0 ? 0 : 0; // Пока нет данных об ошибках
      
      setStats({
        totalTerminals,
        activeTerminals,
        totalRequests,
        errorRate
      });
    } catch (err) {
      console.error('Error loading statistics:', err);
    }
  };

  const handleAddTerminal = async () => {
    if (!newTerminal.name) {
      setError('Please fill in the terminal name');
      return;
    }

    try {
      const data = await api.terminal.create(
        `terminal_${Date.now()}`,
        newTerminal.name,
        newTerminal.location || undefined
      );

      console.log('🔍 Create terminal response:', data);
      const secretKey = data.createTerminal?.secretKey || data.secretKey;
      
      await loadTerminals();
      setNewTerminal({ name: '', location: '' });
      setShowAddTerminal(false);
      setError(null);
      
      alert(`Terminal created! Secret key: ${secretKey}`);
    } catch (err) {
      console.error('❌ Error creating terminal:', err);
      setError('Error adding terminal');
    }
  };

  const handleRegenerateSecret = async (terminal: Terminal) => {
    if (!confirm(`Update secret key for terminal "${terminal.name}"?`)) {
      return;
    }

    try {
      const data = await api.terminal.regenerateSecret(terminal.id);
      console.log('🔍 Regenerate response:', data);
      const secretKey = data.regenerateTerminalSecret?.secretKey || data.secretKey;
      alert(`New secret key: ${secretKey}`);
      await loadTerminals(); // Обновляем список
    } catch (err) {
      console.error('❌ Error regenerating secret:', err);
      setError('Error updating key');
    }
  };

  const handleTerminalManagement = (terminal: Terminal) => {
    // Show terminal information
    const info = `
Terminal: ${terminal.name}
ID: ${terminal.id}
Status: ${terminal.status}
Location: ${terminal.location || 'Not specified'}
Last activity: ${formatLastSeen(terminal.lastSeen)}
Requests: ${terminal.requestCount}

For integration use:
- Terminal ID: ${terminal.id}
- Secret Key: [get via "Update Key"]
- Gateway URL: http://localhost:8081/terminal/request
    `;
    
    alert(info);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'inactive':
        return <Badge variant="secondary"><AlertCircle className="w-3 h-3 mr-1" />Inactive</Badge>;
      case 'error':
        return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" />Error</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const formatLastSeen = (lastSeen?: string) => {
    if (!lastSeen) return 'Never';
    
    const date = new Date(lastSeen);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.floor(hours / 24);
    return `${days} days ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Activity className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Loading terminals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Terminals</h1>
          <p className="text-muted-foreground">Terminal management and monitoring</p>
        </div>
        <Button onClick={() => setShowAddTerminal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Terminal
        </Button>
      </div>

      {/* Форма добавления терминала */}
      {showAddTerminal && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Terminal</CardTitle>
            <CardDescription>Register a new terminal in the system. Secret key will be generated automatically.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Terminal Name *</Label>
              <Input
                id="name"
                value={newTerminal.name}
                onChange={(e) => setNewTerminal({...newTerminal, name: e.target.value})}
                placeholder="Cash Register #4"
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={newTerminal.location}
                onChange={(e) => setNewTerminal({...newTerminal, location: e.target.value})}
                placeholder="Third Floor"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddTerminal}>Add</Button>
              <Button variant="outline" onClick={() => setShowAddTerminal(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Статистика */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Terminals</CardTitle>
              <Terminal className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTerminals}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.activeTerminals}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Requests</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRequests}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Errors</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.errorRate}%</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Ошибки */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Список терминалов */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {terminals.map((terminal) => (
          <Card key={terminal.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{terminal.name}</CardTitle>
                {getStatusBadge(terminal.status)}
              </div>
              <CardDescription>
                ID: {terminal.id}
                {terminal.location && ` • ${terminal.location}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Last activity:</span>
                  <span>{formatLastSeen(terminal.lastSeen)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Requests:</span>
                  <span>{terminal.requestCount}</span>
                </div>
                <div className="pt-2 space-y-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleTerminalManagement(terminal)}
                  >
                    <Terminal className="w-4 h-4 mr-2" />
                    Management
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleRegenerateSecret(terminal)}
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Update Key
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
