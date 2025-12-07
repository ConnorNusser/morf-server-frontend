'use client';

import { Log } from '@/lib/api';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface LogTableProps {
  logs: Log[];
}

const levelVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  debug: 'secondary',
  info: 'default',
  warn: 'outline',
  error: 'destructive',
};

export function LogTable({ logs }: LogTableProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No logs found
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[180px]">Time</TableHead>
          <TableHead className="w-[80px]">Level</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Event</TableHead>
          <TableHead>User</TableHead>
          <TableHead className="max-w-[300px]">Message</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <React.Fragment key={log.id}>
            <TableRow
              className="cursor-pointer"
              onClick={() => toggleExpand(log.id)}
            >
              <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                {formatDate(log.created_at)}
              </TableCell>
              <TableCell>
                <Badge variant={levelVariants[log.level] || 'secondary'}>
                  {log.level}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">{log.category}</TableCell>
              <TableCell className="font-medium">{log.event}</TableCell>
              <TableCell className="text-muted-foreground">{log.username || '-'}</TableCell>
              <TableCell className="max-w-[300px] truncate text-muted-foreground">
                {log.message || '-'}
              </TableCell>
            </TableRow>
            {expandedId === log.id && (
              <TableRow className="bg-muted/50">
                <TableCell colSpan={6} className="p-4">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Device ID:</span>
                        <span className="ml-2 font-mono text-xs">{log.device_id}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Log ID:</span>
                        <span className="ml-2 font-mono text-xs">{log.id}</span>
                      </div>
                    </div>
                    {log.message && (
                      <div>
                        <span className="text-muted-foreground text-sm">Full Message:</span>
                        <p className="mt-1 bg-background p-3 rounded-md border font-mono text-xs whitespace-pre-wrap">
                          {log.message}
                        </p>
                      </div>
                    )}
                    {log.context && (
                      <div>
                        <span className="text-muted-foreground text-sm">Context:</span>
                        <pre className="mt-1 bg-background p-3 rounded-md border font-mono text-xs overflow-x-auto">
                          {JSON.stringify(log.context, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </React.Fragment>
        ))}
      </TableBody>
    </Table>
  );
}
