import { CopyOutlined, CheckOutlined } from '@ant-design/icons';
import { useState } from 'react';

interface KeyDisplayProps {
  fullKey: string;
  preview?: string;
}

export default function KeyDisplay({ fullKey, preview }: KeyDisplayProps) {
  const [copied, setCopied] = useState(false);
  const displayText = preview || `${fullKey.slice(0, 14)}...${fullKey.slice(-4)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // fallback
    }
  };

  return (
    <span className="key-display">
      <span className="key-value">{displayText}</span>
      <span
        onClick={handleCopy}
        style={{ cursor: 'pointer', color: copied ? '#0D9F6E' : '#6B7280', flexShrink: 0, display: 'flex', alignItems: 'center' }}
        title="复制"
      >
        {copied ? <CheckOutlined style={{ fontSize: 14 }} /> : <CopyOutlined style={{ fontSize: 14 }} />}
      </span>
    </span>
  );
}
