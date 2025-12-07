'use client';

import { Log, fetchLogs, LogFilters as LogFiltersType } from '@/lib/api';
import { LogTable } from './LogTable';
import { LogFilters } from './LogFilters';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface LogViewerProps {
  initialLogs: Log[];
  categories: string[];
  devices: string[];
}

export function LogViewer({ initialLogs, categories, devices }: LogViewerProps) {
  const searchParams = useSearchParams();
  const [logs, setLogs] = useState<Log[]>(initialLogs);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const refreshLogs = useCallback(async () => {
    setLoading(true);
    try {
      const filters: LogFiltersType = {
        level: searchParams.get('level') || undefined,
        category: searchParams.get('category') || undefined,
        device_id: searchParams.get('device_id') || undefined,
        limit: 200,
      };
      const newLogs = await fetchLogs(filters);
      setLogs(newLogs);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to refresh logs:', error);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  // Refresh when filters change
  useEffect(() => {
    refreshLogs();
  }, [refreshLogs]);

  // Auto-refresh every 5 seconds if enabled
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(refreshLogs, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshLogs]);

  return (
    <div className="space-y-4">
      <LogFilters categories={categories} devices={devices} />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            onClick={refreshLogs}
            disabled={loading}
            variant="default"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </Button>

          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-input"
            />
            Auto-refresh (5s)
          </label>
        </div>

        <div className="text-sm text-muted-foreground">
          {logs.length} logs | Last updated: {lastUpdated.toLocaleTimeString()}
        </div>
      </div>

      <Card className="overflow-hidden">
        <LogTable logs={logs} />
      </Card>
    </div>
  );
}
